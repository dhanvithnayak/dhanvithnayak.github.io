---
title: "MFTP"
description: "CDC noticeboard scraper"
date: "Dec 04 2025"
repoURL: "https://github.com/metakgp/mftp"
---

![MFTP and MFTP Doctor logs](./screenshot.png)

**MFTP** (My Freaking Training & Placements) is a self-hosted monitor and notification pipeline for IIT Kharagpur's CDC (Career Development Centre) noticeboard, maintained under [MetaKGP](https://github.com/metakgp). It polls the ERP portal on a schedule and pushes new placement and internship notices straight to your inbox or phone.

## Highlights

- **Automated ERP Authentication:** Handles IIT KGP ERP login (`iitkgp-erp-login`), OTP retrieval, and session persistence across runs without manual intervention.
- **Notice, Company & Shortlist Parsing:** Scrapes ERP "endpoints" for new noticeboard entries and open company listings and extracts PDF attachments with to detect roll-number shortlists.
- **Multi-Channel Notifications:** Sends formatted notices and attachments over SMTP, Gmail API, or `ntfy` push notifications.
- **Health Monitoring (`mftp-doctor`):** Includes a companion watchdog that tails runtime logs and sends alerts if scraping or delivery breaks, alongside Docker Compose, systemd service, and cronjob setups.

## Built With

- Python 3.10+
- MongoDB
- Docker / Docker Compose
- [ntfy](https://ntfy.sh/) & Gmail API / SMTP