---
title: "Naarad"
description: "Self-hosted ntfy.sh server for metakgp"
date: "Jan 06 2026"
demoURL: "https://naarad.metakgp.org"
repoURL: "https://github.com/metakgp/naarad"
---

![Naarad web interface](./screenshot.png)

**Naarad** is a self-hosted [ntfy](https://ntfy.sh) notification server built for the IIT Kharagpur community under [MetaKGP](https://github.com/metakgp). Named after the travelling storyteller from Hindu tradition, it delivers real-time push notifications (such as CDC placement and internship updates from [MFTP](/projects/mftp)) to web, Android, and iOS clients, gated exclusively to KGPians.

## Highlights

- **Heimdall-Gated Auto-Registration:** A custom signup flow verifies the user's institute identity through MetaKGP's [Heimdall](https://github.com/metakgp/heimdall) SSO, creates their `ntfy` account via its REST API, and emails generated credentials straight to their institute inbox.
- **Scoped Topic Access Control:** Runs `ntfy` with `deny-all` default access and provisions read-only SQLite ACLs per registered student.
- **Production ntfy Configuration:** Configured with SQLite WAL-mode message caching (3-day retention), attachment caching, Web Push & iOS upstream relay, keepalive intervals, and IP-based rate limiting behind a reverse proxy.

## Built With

- `ntfy` & Docker / Docker Compose
- Go for the registration API
- SolidJS, TypeScript & Sass for the signup frontend
- [Heimdall](https://github.com/metakgp/heimdall) SSO for institute authentication