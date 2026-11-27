---
title: "flowscope: identity flows, step by step, for juniors"
order: 10.5
status: built
kind: tool
label: T2
domain: "Web app · Learning"
summary: "An interactive web tool that shows juniors what really happens in the backend during identity flows (logins, OAuth and OIDC, SAML, API authorization, SCIM provisioning): who talks to whom, what is sent, what each side checks, and a \"break it\" mode that shows the attack when a check is skipped."
repo: flowscope
url: https://flowscope.cicinski.dev
stack: [TypeScript, Vite, SVG sequence diagrams, Vitest]
standards: ["OAuth 2.0 + PKCE", "OpenID Connect", "SAML 2.0", "SCIM 2.0", "RFC 9700"]
highlights:
  - Every step shows the real message, decoded field by field
  - Lists what the receiving backend must check before continuing
  - A break-it mode turns off one check and plays the attack
  - "Three levels of explanation: new, engineer, security"
  - Runs in the browser with no backend and no tracking
metrics:
  - { value: "8", label: "flows" }
  - { value: "12", label: "attack scenarios" }
  - { value: "103", label: "automated tests" }
---

**Try it: [flowscope.cicinski.dev](https://flowscope.cicinski.dev)**

## Why I built it

When juniors join an identity team, they learn the vocabulary quickly (IdP, token, assertion, scope) but not what actually happens between the systems. Most explanations are a static diagram with five arrows. The important parts are left out: what each message contains, and what the receiving backend must check before trusting it. Real incidents come from exactly those gaps: a `state` that nobody compares, an audience that nobody checks, a SAML signature verified on one element while the user is read from another.

flowscope makes that backend conversation visible, one step at a time.

![flowscope stepping through an OpenID Connect login: the identity provider is checking the authorization code and the PKCE proof](/images/flowscope-oidc.png)

## What it does

- **Sequence diagrams you step through.** Press *Next* and the arrow for the current step is drawn, with the actors involved highlighted. Requests, responses, browser redirects and internal checks each look different.
- **The real messages.** HTTP requests, URLs split into their parameters, JWTs decoded claim by claim, SAML XML and SCIM JSON, with every field explained.
- **What the backend checks.** Each step lists the validations the receiver must do before it continues: signature, issuer, audience, expiry, `state`, PKCE, `InResponseTo`, object ownership.
- **Three levels of explanation.** *New to this* for plain language, *Engineer* for exact parameters and spec rules, and *Security* for the attack the step prevents.
- **Break it.** Switch off one protection and watch the attack happen: login CSRF, authorization code interception, XML signature wrapping, `alg: none`, reading another customer's data (BOLA), session fixation, device-code phishing, a leaver whose sessions survive.

![Break-it mode: the API trusts the token's scope but never checks who owns the account, so another customer reads ACC-43 by changing the URL](/images/flowscope-break.png)

## Flows in the first release

| Flow | What a junior learns |
|---|---|
| Password + MFA login with a session cookie | Password hashing, TOTP, secure cookie flags, why the session ID must change after login |
| OpenID Connect (authorization code + PKCE) | Front channel and back channel, `state`, `nonce`, PKCE, ID token validation |
| Client credentials | Machine identity, `private_key_jwt`, why every API checks `aud` |
| Refresh token rotation | Token lifetimes, rotation, reuse detection |
| Device authorization grant | TV and CLI login, polling, and a real-world phishing technique |
| SAML 2.0 SP-initiated SSO | Redirect and POST bindings, the checks a service provider must do |
| What an API checks | JWKS, algorithm pinning, scopes vs per-object authorization, a policy engine |
| SCIM joiner and leaver | Provisioning and deprovisioning, and revoking sessions on leave |

## Built to be correct

A teaching tool that is wrong is worse than none, so the content is tested like code:

- The sample data is **real, not just plausible**. The PKCE challenge is the SHA-256 of the verifier, the `SAMLRequest` in the redirect URL inflates to the AuthnRequest shown, and the ID token's `nonce` and `aud` match the authorization request.
- **Every JWT claim and every URL parameter must have an explanation**, or the build fails. This caught a missing explanation before release.
- Every break-it scenario may only remove checks that exist in the normal flow, and every glossary link must resolve.

The site is static and served with a Content Security Policy that blocks all network requests from the page. Flows are plain data files, so adding one needs no rendering code.

## What's next

SAML IdP-initiated SSO and logout, OIDC logout, FAPI 2.0 with PAR and DPoP (from case study 01), token exchange and CIBA (for the AI-agent capstone), step-up authentication (from 03) and passkeys.
