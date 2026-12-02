---
title: "netscope: Task Manager, but for the network"
order: 10.6
status: built
kind: tool
label: T3
domain: Desktop app (Windows, Linux) + CLI
summary: "A per-process network monitor: which program is talking to which site, on which port, and how much. Live rates, connections grouped by site, listening ports, graphs, a local history and alerts for new sites or ports. Everything stays on your machine."
repo: netscope
stack: [Python, Qt for Python (PySide6), libpcap / Npcap via ctypes, psutil, SQLite, PyInstaller]
standards: [TCP/IP, TLS SNI, DNS, pcap / pcapng, Linux capabilities]
highlights:
  - Live download and upload per process, per connection and per site
  - Names connections from TLS SNI, HTTP Host and DNS answers seen on the wire
  - Shows which ports are reachable from the network, and which process owns them
  - Alerts when a program contacts a new site or opens a new port
  - Seven days of local history, export to CSV or JSON
  - "Runs without sudo on Linux: a one-command installer sets narrow capabilities"
  - Reads packet headers only; payloads are never stored
metrics:
  - { value: "65", label: "automated tests" }
  - { value: "2", label: "desktop platforms" }
  - { value: "0", label: "network calls" }
---

## Why I built it

Every operating system tells you how much CPU and memory each program uses. Network use is much harder to see. Windows Resource Monitor shows some of it, Linux has a mix of command-line tools, and none of them answers the simple questions in one place: *which program is using my bandwidth, which sites is it talking to, and what is this machine exposing to the network?*

Security work starts with the same questions. Knowing what normally talks to what is how you notice the thing that should not.

## What it does

- **Processes.** One row per program, with live download and upload rates, totals, and connection and listening-port counts. Expand a row to see its connections, grouped by site: a browser's 80 connections become a dozen sites.
- **Connections.** Every connection with its process, addresses, state, bytes and rates in each direction, the detected protocol (TLS, HTTP, SSH, DNS), host name, country and network owner. Group by site, process, port, country or network.
- **Listening ports.** What this machine exposes and which process owns it, labelled *all interfaces* (reachable from the network unless a firewall blocks it), *loopback only* or *this address*.
- **Performance.** Rolling graphs of total throughput and of anything you select. Select several rows to compare them, one line each, or add them up.
- **History.** A local SQLite history of throughput, top processes and top remote hosts for any time range, exportable to CSV or JSON.
- **Alerts.** A program contacts a site it never contacted before, a new port starts listening, or traffic stays above a threshold. Each rule decides whether it also raises a desktop notification, and notifications are batched so they never spam.
- **CLI.** A one-shot report, a live `--watch` view like `top`, JSON output, and analysis of pcap files from tcpdump or Wireshark.

## Where host names come from

An IP address alone says little, because most sites sit behind shared CDNs. netscope names connections from what is visible on the wire, most reliable first: the server name in the TLS ClientHello (SNI), the HTTP `Host` header, a DNS answer it saw, and only then reverse DNS. A column shows which source was used, so you know how much to trust the name. Country and network owner come from offline databases, so no lookup ever leaves the machine.

## Built like security software

A network monitor needs packet capture, which is a privileged operation. The design keeps that privilege as small as possible:

| Risk | Control |
|---|---|
| Running a GUI as root | The Linux installer grants only `cap_net_raw` and `cap_net_admin` to a root-owned copy in `/opt`, so the app runs without sudo |
| Anyone on the machine capturing traffic | Only members of a dedicated `netscope` group can run the privileged binary |
| A one-file build unpacking to a writable temporary folder | The release is a one-folder build, so the capabilities apply to files ordinary users cannot change |
| Storing other people's data | Only headers are parsed to count bytes; payloads are never stored. History keeps totals, not packets |
| Hostile packets | A bounds-checked header parser, tested with malformed and truncated frames |

Without capture rights, netscope still runs in a sockets-only mode that shows connections and ports but no bytes, and a banner explains what is missing.

## What testing revealed

- **Linux drops one copy of loopback traffic** on the `any` capture device: the outgoing copy never arrives. Local connections would show downloads with no matching upload, so the engine credits the sender's upload and the receiver's download from the one copy it does receive, and ignores a duplicate if a libpcap version delivers both.
- **libpcap's read call never times out on an idle network.** The capture thread could not stop until a packet arrived. It now uses non-blocking mode with `select`.
- **A newer numpy broke the packaged app** while the unpackaged one worked, the same class of problem I met in samlscope. The build pins a tested combination and smoke-tests the packaged executable.
- The obvious library for packet parsing, scapy, is GPL-2.0-only. netscope calls libpcap and Npcap directly through `ctypes` instead, which also keeps the per-packet cost low.

## Results

Tests build synthetic frames (Ethernet, VLAN, Linux cooked capture, IPv4 and IPv6 with extension headers, TCP and UDP), DNS answers with CNAME chains and TLS ClientHellos split across segments. They write real pcap files and read them back through the libpcap binding, and cover accounting, history, alerts and the desktop UI. No traffic captured from real networks is used.

## What's next

Blocking an IP or port through the OS firewall with an undo list, host names for HTTP/3 from the QUIC Initial packet, testing on Windows, and a redesign of the desktop interface.
