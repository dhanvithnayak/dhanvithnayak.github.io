---
title: "Hermes"
description: "Decentralized DC++ replacement for IIT KGP"
date: "Dec 18 2026"
repoURL: "https://github.com/metakgp/hermes"
---

**HERMES** (High speed Encrypted and Real-time Messaging and Efficient Sharing) is a modern peer-to-peer replacement for the legacy DC++ file-sharing network at IIT Kharagpur, maintained under [MetaKGP](https://github.com/metakgp). Built with Tauri, Svelte, and [iroh](https://iroh.computer/docs/), it replaces centralized hub transfers with encrypted QUIC-based P2P networking.

## Highlights

- **mDNS Peer Discovery:** Discovers nearby peers automatically over the local network and pushes live peer status updates to the desktop UI.
- **Custom File-Browsing Protocol:** Implements a versioned `hermes/file-protocol/0` ALPN protocol over `iroh` QUIC streams (`postcard`-serialized) so peers can query and filter shared directory trees by name, size, depth, or type.
- **Content-Addressed Blob Transfers:** Uses `iroh-blobs` collections for sharing files and folders, paired with an async Rust `DownloadManager` supporting live progress events and cancellation.
- **Two-Part Roadmap:** Currently ships the cross-platform `peer/` desktop client with local discovery, sharing, and downloads, with the central `host/` service (campus-wide discovery, KGP OAuth, moderation) and `iroh-gossip` real-time chat in active development.

## Built With

- Rust & Tauri v2 (`tokio`, `serde`, `postcard`, `tracing`)
- [iroh](https://iroh.computer/) & `iroh-blobs` (QUIC networking, NAT traversal, content-addressed transfers)
- Svelte 5, SvelteKit & TypeScript (`Tailwind CSS`, `bits-ui`, `@tanstack/table-core`)

