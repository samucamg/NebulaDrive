<div align="center">

<img src="assets/brand/banner-en.webp" alt="Nébula Drive — unlimited storage over Telegram" width="100%">

### **Your cloud, your cinema, your library, and your office — all in one place, on your server**

[![Edition](https://img.shields.io/badge/Edition-Complete-10B981?style=for-the-badge)](#-plans-and-contact)
[![Docker](https://img.shields.io/badge/Docker-Compose-0E131B?style=for-the-badge&logo=docker&logoColor=34D399)](#-install-in-5-steps)
[![WebDAV](https://img.shields.io/badge/WebDAV-native-0E131B?style=for-the-badge&logoColor=34D399)](#-use-as-a-computer-drive)
[![Jellyfin](https://img.shields.io/badge/Apps-Jellyfin%20%7C%20Kodi-0E131B?style=for-the-badge&logo=jellyfin&logoColor=34D399)](#-home-cinema)
[![License](https://img.shields.io/badge/License-lifetime%20per%20domain-0E131B?style=for-the-badge)](#-plans-and-contact)

[🇧🇷 Português](README.md) · 🇺🇸 **English**

[![🕹️ OPEN THE LIVE INTERACTIVE SIMULATOR](https://img.shields.io/badge/🕹️_OPEN_THE_LIVE_INTERACTIVE_SIMULATOR-Click_to_try-10B981?style=for-the-badge)](https://samucamg.github.io/NebulaDrive/#simulador)

[**🛒 View plans**](https://tutoria.br5.com.br/produtos/nebula-drive) · [**🆓 Try NebulaFTP for free**](https://github.com/samucamg/NebulaFTP) · [**🎬 Video**](https://youtu.be/2jr48gSxMwg)

</div>

---

> **What is it?** Nébula Drive turns private Telegram channels into a **private Google Drive with unlimited space** —
> and on top of that delivers movie & series streaming, a text-to-speech book reader, a music player, online Office,
> and access as a **network drive (WebDAV)**. Everything runs on **your** server, with **your** Telegram account.
>
> This repository is the product **showcase**: images, simulations, and documentation. The system is commercial and delivered
> with a lifetime license per domain. The free and open-source edition is [**NebulaFTP**](https://github.com/samucamg/NebulaFTP).
>
> 🕹️ **[Try the live interactive simulator in your browser →](https://samucamg.github.io/NebulaDrive/#simulador)**

---

## 🧭 How it works

<p align="center">
  <img src="assets/sims/flow-en.svg" alt="Simulation: browser, Windows Explorer, and Jellyfin apps talk to Nébula Drive, which stores files in Telegram channels" width="100%">
</p>

| You use... | Nébula Drive does | File goes to... |
|---|---|---|
| 🌐 Browser (web & installable app) | splits, uploads, and indexes | 📨 **private** Telegram channels |
| 💽 Windows Explorer, Finder, rclone (WebDAV) | mounts as a network drive | 14; index in **your** database |
| 📺 Jellyfin and Kodi apps on TV | serves libraries with posters | 🔒 nothing leaves your server |

---

## 🚀 Install in 5 steps

<p align="center">
  <img src="assets/sims/install-en.svg" alt="Animated simulation of Nébula Drive installation with Docker Compose" width="100%">
</p>

1. **Prepare the server** — Ubuntu 22.04+ or Debian 12, 2 GB RAM, Docker, and configured domain.
2. **Configure** — Telegram bots and channels go into `.env`, which stays only on your server.
3. **Start the stack** — `docker compose up -d`.
4. **License and HTTPS** — the `.key` license is validated **offline** on your domain; automatic HTTPS.
5. **Mount the drive** — `rclone mount nebula: T:` and done: the Drive appears in Explorer.

> 💡 Prefer not to touch a server? **Full installation is done by the team** — check the [plans](https://tutoria.br5.com.br/produtos/nebula-drive).

---

## ☁️ Your personal cloud

<p align="center">
  <img src="assets/sims/drive-ui-en.svg" alt="Animated simulation of web interface: uploading a file with progress bar and Telegram upload confirmation" width="100%">
</p>

- 📤 **Upload files and entire folders** by dragging them to the screen — the subfolder structure is recreated.
- 📊 **Upload panel** with each file's progress; if the internet drops, it resumes automatically.
- 🔁 **Duplicate file?** Replace, keep both, or skip — and apply to all.
- 🕰️ **Version history**, ⭐ **starred**, 🕑 **recent**, and 🗑️ **trash**.
- 🖱️ List or grid view, right-click menu, drag to move, keyboard shortcuts, and quick search.

<p align="center">
  <img src="assets/screenshots/meu-drive.webp" alt="Real screenshot: My Drive" width="100%">
</p>

---

## 💽 Use as a computer drive

<p align="center">
  <img src="assets/sims/mount-en.svg" alt="Animated simulation: rclone mount creates drive T: with Movies, Series, Books, Music, and Photos folders" width="100%">
</p>

- **Native WebDAV** — connect on Windows, Mac, or Linux without using your local hard drive space.
- **rclone** — `rclone mount nebula: T:` on Windows or `rclone mount nebula: ~/NebulaDrive` on Linux.
- The same files appear in your browser, local disk, and TV apps.

---

## 🎬 Home cinema

<p align="center">
  <img src="assets/brand/midia.webp" alt="Movies, series, books, music, and photos connected to Nébula Drive" width="100%">
</p>

- 🖼️ **Automatic cataloging** — posters, backdrops, synopsis in Portuguese, release year, genres, and ratings.
- 📺 **Series by season and episode**, with your watched status tracked.
- ⏯️ **Continue watching** from the exact second on any device; suggests the next episode.
- 📱 **Short dramas** in a dedicated showcase, 🎵 **music** by Artist → Album → Track, 🎓 **video classes** with progress tracking.
- 📺 **Smart TV, TV Box, mobile, and Kodi** via **Jellyfin** apps.

<table>
<tr>
<td><img src="assets/screenshots/filmes.webp" alt="Real screenshot: movie library"></td>
<td><img src="assets/screenshots/serie.webp" alt="Real screenshot: series with seasons"></td>
</tr>
<tr>
<td align="center">🎬 Libraries with posters</td>
<td align="center">📺 Series by season</td>
</tr>
</table>

---

## 📚 Books that read to you

- 📖 **EPUB, MOBI, Kindle, PDF, FB2, TXT**, and **CBZ/CBR** comics directly in the browser.
- 🎧 **One-click audiobook** — natural voices; the currently read sentence is highlighted and pages turn automatically.
- ⏩ Speed from 0.75× to 2×, 🌙 light/dark/sepia themes, 🖍️ highlights, notes, bookmarks, and **continue reading**.

<p align="center">
  <img src="assets/screenshots/leitor.webp" alt="Real screenshot: voice book reader" width="100%">
</p>

---

## 📝 Office, sharing, and import

<p align="center">
  <img src="assets/brand/drive-office.webp" alt="Documents, spreadsheets, and presentations edited online and shared via link" width="100%">
</p>

- 📝 **Online Office** — create and edit Word, Excel, and PowerPoint files in your browser with auto-saving.
- 🔗 **Share like Google Drive** — individuals or groups, 4 permission levels, **expiring access**, and **public links with password and expiry date**.
- 📥 **Import from Google Drive** — the server copies everything automatically, including rclone crypt folders.
- ✨ **AI Assistant** — find files through conversation, summarize documents, and organize folders (nothing changes without your confirmation).

<table>
<tr>
<td><img src="assets/screenshots/office.webp" alt="Real screenshot: online Office"></td>
<td><img src="assets/screenshots/compartilhar.webp" alt="Real screenshot: sharing"></td>
</tr>
<tr>
<td align="center">📝 Office in the browser</td>
<td align="center">🔗 Share with anyone</td>
</tr>
<tr>
<td><img src="assets/screenshots/importacoes.webp" alt="Real screenshot: import from Google Drive"></td>
<td><img src="assets/screenshots/assistente-ia.webp" alt="Real screenshot: AI assistant"></td>
</tr>
<tr>
<td align="center">📥 Import from Google Drive</td>
<td align="center">✨ AI Assistant</td>
</tr>
</table>

---

## 🛠️ Administrator panel

- 📊 Online users, storage used, and who is streaming right now.
- 👤 Invitations, roles (Administrator, User, Guest), **quotas**, simultaneous streams, and expiration dates.
- 👥 Groups, 🎞️ libraries, complete 📜 **audit logs**, and 🛡️ **automatic channel backups**.
- ⚡ **Multiple Telegram bots** in parallel for higher upload speeds.

<p align="center">
  <img src="assets/screenshots/admin.webp" alt="Real screenshot: administration" width="100%">
</p>

---

## ⚖️ NebulaFTP (free) × Nébula Drive

| | 🆓 [NebulaFTP](https://github.com/samucamg/NebulaFTP) | 💎 Nébula Drive |
|---|:---:|:---:|
| Unlimited Telegram storage | ✅ | ✅ |
| Computer disk access | ✅ SFTP | ✅ WebDAV + rclone |
| Multiple users | ✅ | ✅ + groups, quotas & expiry |
| Video & music in browser | ✅ basic | ✅ streaming style |
| Upload speed | 1 bot | ⚡ multiple bots |
| Google Drive-style sharing | ❌ | ✅ |
| Libraries with posters & seasons | ❌ | ✅ |
| Voice book reader | ❌ | ✅ |
| Online Office | ❌ | ✅ |
| Import from Google Drive | ❌ | ✅ |
| Version history & trash | ❌ | ✅ |
| AI Assistant | ❌ | ✅ |
| Smart TV (Jellyfin, Kodi) | ❌ | ✅ |
| Automatic backups | ❌ | ✅ |
| Source code | MIT | commercial |
| Support | Community | Priority |

---

## 💎 Plans and contact

<div align="center">

**Complete installation by the team · lifetime license per domain · support**

[![View plans](https://img.shields.io/badge/%F0%9F%9B%92%20View%20plans-tutoria.br5.com.br-10B981?style=for-the-badge)](https://tutoria.br5.com.br/produtos/nebula-drive)

📩 Commercial inquiries: **samuel@inglescurso.com.br**

</div>

---

<div align="center">

<sub>Nébula Drive is a commercial product. This repository contains promotional material only (texts, images, and simulations) —
no system source code. Simulations are illustrative. Telegram is a trademark of its respective owners; Nébula Drive is not affiliated with Telegram.</sub>

**Made with 💚 by [Samuel de Sousa Santos](https://github.com/samucamg)**

</div>
