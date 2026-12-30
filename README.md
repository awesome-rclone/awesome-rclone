# Awesome Rclone [![Awesome](https://awesome.re/badge.svg)](https://awesome.re)

> Command-line program for syncing files and directories to and from cloud storage providers.

Browse [Awesome Rclone](https://awesome-rclone.com/) or try the browser tools.

[Flag explainer](https://awesome-rclone.com/tools/flag-explainer/) · [Filter builder](https://awesome-rclone.com/tools/filter-builder/) · [Bandwidth calculator](https://awesome-rclone.com/tools/bandwidth-calculator/) · [systemd service generator](https://awesome-rclone.com/tools/systemd-service-generator/)

## Contents
- [Official Resources](#official-resources)
- [Clients \& GUIs](#clients--guis)
	- [Desktop](#desktop)
	- [Web](#web)
	- [Mobile](#mobile)
	- [Terminal](#terminal)
- [Sync and Backup Tools](#sync-and-backup-tools)
	- [Two-Way Sync](#two-way-sync)
	- [Backup Utilities](#backup-utilities)
	- [Application and Database Backups](#application-and-database-backups)
	- [Backup Software with Rclone Support](#backup-software-with-rclone-support)
- [API Libraries and SDKs](#api-libraries-and-sdks)
	- [JavaScript / TypeScript](#javascript--typescript)
	- [Python](#python)
	- [PHP](#php)
	- [Rust](#rust)
	- [Go](#go)
- [Automation and Scripts](#automation-and-scripts)
	- [Automated Transfers](#automated-transfers)
	- [Cameras and Recordings](#cameras-and-recordings)
	- [Hosting and File Sharing](#hosting-and-file-sharing)
- [Cloud and System Integrations](#cloud-and-system-integrations)
	- [Kubernetes](#kubernetes)
	- [Home Automation](#home-automation)
	- [CI/CD](#cicd)
	- [Git and Data Versioning](#git-and-data-versioning)
	- [Mounts and System Configuration](#mounts-and-system-configuration)
	- [Data and Model Storage](#data-and-model-storage)
	- [NFS](#nfs)
- [Docker Images](#docker-images)
- [Forks and Alternate Builds](#forks-and-alternate-builds)
- [Utilities and Miscellaneous](#utilities-and-miscellaneous)
	- [Configuration and Monitoring](#configuration-and-monitoring)
	- [Installation and Packaging](#installation-and-packaging)
	- [Command-Line Helpers](#command-line-helpers)

---

## Official Resources
- [Rclone](https://github.com/rclone/rclone) - The core command-line tool for syncing files to 70+ cloud storage providers.
- [Docs](https://rclone.org) - The official **`rclone`** docs.
- [Forum](https://forum.rclone.org) - The official **`rclone`** forum.

## Clients & GUIs

### Desktop

- [DucksDrive](https://github.com/Patopatetico2-lab/ducksdrive) - Linux system tray app for mounting multiple rclone remotes with FUSE3. Built with Qt6 and PySide6 under the MIT license. Supports simultaneous mounts over Unix sockets, a live speed graph, asymmetric bandwidth limits, Dolphin/Nautilus/Nemo integration, an rclone crypt wizard and custom Google Drive client IDs.
- [Rclone UI](https://github.com/rclone/rclone-ui) - Official desktop GUI for managing remotes, mounting drives and scheduling transfers.
- [RcloneView](https://rcloneview.com/) - Commercial GUI for Windows/macOS with folder comparison and multi-window remote control. Flutter based and developed in Korea.
- [REM](https://github.com/liriliri/rem) - Kawaii rclone client. Can be seen as an open source version of RcloneView.
- [S3Drive](https://s3drive.app/) - Commercial GUI that includes a proprietary cloud storage offering. Supports encryption.
- [Rclone Manager](https://github.com/Zarestia-Dev/rclone-manager) - Hobby cross-platform GUI built with Angular.
- [Rclone Shuttle](https://github.com/pieterdd/RcloneShuttle) - GTK4-based graphical uploader for rclone. Simple drag-and-drop file transfers written in Rust.
- [Rclone Navigator](https://github.com/Communist02/RcloneNavigator) - Desktop GUI for managing files in cloud storage. Supports Linux and Windows with features for browsing, uploading, downloading, mounting, and serving remotes.
- [Ultra Explorer](https://ultra-explorer.app) - Rclone GUI for macOS (Apple Silicon), Windows and Linux, also available as a self-hosted Docker web app. The free version includes a dual-pane explorer and background transfers; an optional Pro upgrade adds search, space analysis and saved synchronizations.

### Web

- [rclone-web](https://github.com/rclone/rclone-web) - Official web interface bundled with rclone. Run [`rclone gui`](https://rclone.org/gui/) to browse remotes and start transfers in your browser.
- [Motuz](https://github.com/FredHutch/motuz) - Web interface designed for large-scale, multi-user data transfers (e.g., scientists moving TBs of data). Provides web UI and REST API on top of rclone.
- [MultCloud](https://www.multcloud.com/) - Commercial web-based cloud management platform. Transfer, sync, and backup files between 30+ cloud services. Supports cloud-to-cloud transfers without downloading. Available on Android and iOS.

### Mobile

- [RCX (Rclone for Android)](https://github.com/x0b/rcx) - Full-featured Android file manager powered by rclone. Browse, upload, download, stream, and manage files on cloud remotes. Available on [F-Droid](https://f-droid.org/en/packages/io.github.x0b.rcx/) and Google Play.
- [Round Sync](https://github.com/newhinton/Round-Sync) - Fork of RCX with Material 3 Design, task management, and enhanced features. Available on [F-Droid](https://f-droid.org/packages/de.felixnuesse.extract/) and [IzzyOnDroid](https://apt.izzysoft.de/fdroid/index/apk/de.felixnuesse.extract). [Website](https://roundsync.com/)

### Terminal

- [ratclone](https://github.com/SyscallBrain/ratclone) - Keyboard-driven terminal UI for rclone. Browses remotes and the local disk in one or two panes, copies and moves between them as rclone jobs that keep running after the app closes, and shows the rclone command behind each transfer.

## Sync and Backup Tools

### Two-Way Sync

- [rsinc](https://github.com/ConorWilliams/rsinc) - Tiny hackable two-way cloud sync client for Linux. Tracks file moves using hashes and supports parallel transfers.
- [syncrclone](https://github.com/Jwink3101/syncrclone) - Python-based bi-directional sync tool built specifically for rclone. Supports conflict resolution, move/rename tracking, and backups of changed files.
- [UpBack](https://github.com/DavideRossi/upback) - Two-way sync utility assuming star topology (one cloud remote syncing with multiple clients).

### Backup Utilities

- [Cloudplow](https://github.com/l3uddz/cloudplow) - Watches local storage and moves files to one or more rclone remotes when usage reaches a configured threshold.
- [dfb (Dated File Backup)](https://github.com/Jwink3101/dfb) - Wrapper implementing reverse-incremental backups with rclone. Preserves older versions by appending dates to filenames.
- [My Backup Plan](https://github.com/geerlingguy/my-backup-plan) - Ansible playbook and [backup script](https://github.com/geerlingguy/my-backup-plan/blob/master/backup.sh) for copying selected directories to Amazon S3 with rclone.
- [PyClone](https://github.com/PyCloneOrg/PyClone) - Python automation engine for rclone backup scenarios. Define backup strategy in config file with Telegram notifications.
- [Rclone BiSync Manager](https://github.com/Gunther-Schulz/rclone-bisync-manager) - GUI + daemon for continuous two-way sync using rclone's bisync. Provides system tray monitor with real-time status.
- [rclone_jobber](https://github.com/wolfv6/rclone_jobber) - Bash script for backup rotation with logging, archival of old files, retries, and desktop notifications on errors.
- [RCloneBackup](https://github.com/polar147/RCloneBackup) - Cross-platform script for reverse incremental backups with Windows VSS support and email reports.
- [Teddysun backup script](https://github.com/teddysun/across) - Archives selected directories and databases, with an option to [upload the result](https://github.com/teddysun/across/blob/master/backup.sh) to Google Drive through rclone.
- [Termux scripts](https://github.com/schnatterer/termux-scripts) - Backs up Android files from Termux to an rclone remote and restores them on the device.

### Application and Database Backups

- [ClickHouse Backup](https://github.com/Altinity/clickhouse-backup) - Supports rclone as a custom storage command for transferring ClickHouse backups.
- [Cortex backup script](https://github.com/trace-cortex/cortex-app) - Copies a [nightly archive](https://github.com/trace-cortex/cortex-app/blob/main/deploy/backup.sh) of Cortex databases and attachments to an optional rclone remote.
- [Deciduous backup script](https://github.com/notactuallytreyanastasio/deciduous) - Takes [SQLite snapshots](https://github.com/notactuallytreyanastasio/deciduous/blob/main/deploy/backup.sh) of decision graphs, compresses them and copies the backups off-site with rclone.
- [kamal-backup](https://github.com/crmne/kamal-backup) - Schedules Rails backups with a Kamal accessory that bundles restic and rclone.
- [Mataroa database backups](https://github.com/mataroablog/mataroa) - Includes a [deployment script](https://github.com/mataroablog/mataroa/blob/main/deploy/setup-rclone.sh) that configures rclone for off-site database backups of a Mataroa blog.
- [MGOB](https://github.com/maxisam/mgob) - Schedules MongoDB dumps, rotates local copies and [uploads backups](https://github.com/maxisam/mgob/blob/main/pkg/backup/rclone.go) to rclone storage.
- [n8n Autoscaling](https://github.com/conor-is-my-name/n8n-autoscaling) - Backs up the n8n data volume and PostgreSQL on a schedule, with optional encryption before rclone uploads.
- [ProxSave](https://github.com/tis24dev/proxsave) - Copies Proxmox VE and Proxmox Backup Server host configuration archives to rclone remotes for disaster recovery.
- [SlickStack](https://github.com/littlebizzy/slickstack) - Provides an [rclone configuration template](https://github.com/littlebizzy/slickstack/blob/master/modules/rclone/index.md) for off-site WordPress backups.
- [Vaultwarden Backup (jjlin)](https://github.com/jjlin/vaultwarden-backup) - Packs SQLite-based Vaultwarden data into a single archive and sends encrypted copies to multiple rclone destinations.
- [Vaultwarden Backup (ttionya)](https://github.com/ttionya/vaultwarden-backup) - Backs up Vaultwarden databases and attachments in Docker, then uploads the archives with rclone. Supports SQLite, MySQL, MariaDB and PostgreSQL.

### Backup Software with Rclone Support

- [Backup Master](https://github.com/InfoPartizan/backup-master) - Desktop app for scheduled copies of servers, site files and databases onto a disk you control. File transfer is an official rclone build.
- [BorgBackup](https://github.com/borgbackup/borg) - Borg 2 adds [rclone repositories](https://borgbackup.readthedocs.io/en/latest/usage/general.html) for deduplicated backups. This feature is in the 2.x beta.
- [Duplicity](https://gitlab.com/duplicity/duplicity) - Sends incremental backup archives to an rclone remote through its [rclone backend](https://duplicity.gitlab.io/stable/duplicity.1.html).
- [HashBackup](http://www.hashbackup.com/) - Efficient multi-threaded command-line backup for Linux/Unix. Can invoke rclone as transport for unsupported storage systems. **`Commercial`**
- [Kopia](https://github.com/kopia/kopia) - Open-source backup tool for encrypted, deduplicated backups. Supports rclone as transport for additional cloud providers.
- [Plakar](https://github.com/PlakarKorp/plakar) - Uses an [rclone connector](https://packages.plakar.io/docs/community/main/integrations/rclone/) to back up remote files, restore snapshots or host a backup store.
- [Rcloner](https://github.com/vifreefly/rcloner) - Ruby gem wrapping Duplicity and rclone for easy app backups with encryption.
- [restic](https://github.com/restic/restic) - Secure deduplicating backup program. Can use rclone as backend to access many cloud storage services.
- [rustic](https://github.com/rustic-rs/rustic) - Stores encrypted, deduplicated backups on [rclone remotes](https://rustic.cli.rs/docs/commands/init/rclone.html) by running rclone as a local REST server.

## API Libraries and SDKs

### JavaScript / TypeScript

- [rclone](https://github.com/FWeinb/rclone-js) - JavaScript implementation of rclone cryptography for the browser (filename encryption).
- [rclone-sdk](https://github.com/rclone-ui/rclone-sdk?tab=readme-ov-file#-javascript--typescript) - Typed SDK for browser and Node. Integrates with vanilla fetch, React Query, and SWR.
- [@fyears/rclone-crypt](https://www.npmjs.com/package/@fyears/rclone-crypt) - Rclone's Crypt encryption algorithm implemented in TypeScript. Enables encrypting/decrypting compatible with rclone's crypt remote.

### Python

- [PyClone (ltgiv)](https://gitlab.com/ltgiv/pyclone) - Python package wrapping rclone with Pythonic interface. Run operations in threads and get results as Python data structures.
- [python-rclone](https://pypi.org/project/python-rclone/) - Simple Python wrapper for invoking rclone commands.
- [rclone-api (PyPI)](https://pypi.org/project/rclone-api/) - High-level Python API focusing on performance. Auto-downloads rclone binary if not in PATH. Includes HTTP server for ranged file access.
- [rclone-python](https://github.com/Johannes11833/rclone_python) - Runs rclone from Python with per-file progress, remote listings and support for extra command flags.

### PHP

- [Flyclone](https://github.com/verseles/flyclone) - Object-oriented PHP library wrapping rclone operations. Supports many backends with progress tracking and transfer stats.

### Rust

- [Filen SDK for Rust](https://github.com/FilenCloudDienste/filen-rs) - Manages an [rclone child process](https://github.com/FilenCloudDienste/filen-rs/blob/main/filen-sdk-rs/src/rclone/mod.rs) for mounting Filen storage and serving files over the network.
- [rclone-sdk](https://github.com/rclone-ui/rclone-sdk) - Rust crate providing full client to rclone's RC REST API. Based on the [OpenAPI spec](https://github.com/rclone/rclone-openapi). Used internally by Rclone UI.

### Go

- [FastSchema](https://github.com/fastschema/fastschema) - Uses rclone in its [Go filesystem package](https://github.com/fastschema/fastschema/blob/master/pkg/rclonefs/rclonefs.go) to store and retrieve application files.
- [godoo-rclone](https://github.com/godoo-dev/godoo-rclone) - Go module providing an rclone backend for Odoo 18 and 19. Exposes each Odoo record as a folder with its attachments and chatter for mount, copy, sync, check and serve commands.
- [Librclone](https://github.com/rclone/rclone/tree/master/librclone) - Official C library interface for rclone. Enables embedding rclone in other programs (C, Python via ctypes, etc.). Part of rclone core.

## Automation and Scripts

### Automated Transfers

- [Aria2 configuration](https://github.com/P3TERX/aria2.conf) - Adds a [completion hook](https://github.com/P3TERX/aria2.conf/blob/master/upload.sh) to aria2 that moves finished downloads to a configured rclone remote.
- [Autoscan cache refresh](https://github.com/NiNiyas/autoscan) - Asks rclone to refresh the mounted directory for a new file before triggering a Plex, Emby or Jellyfin library scan.
- [AutoVOD](https://github.com/jenslys/autovod) - Records live streams with Streamlink and uploads the recordings to an rclone destination.
- [Basic Memory](https://github.com/basicmachines-co/basic-memory) - Uses rclone to sync local Markdown notes with Basic Memory Cloud and handle conflicting edits.
- [qBittorrent upload script](https://github.com/langren1353/GM_script) - Copies completed [qBittorrent downloads](https://github.com/langren1353/GM_script/blob/master/shell/qb_auto_rclone.sh) to an rclone destination with configurable transfer concurrency.
- [Rash](https://github.com/rash-sh/rash) - Runs [rclone transfers](https://github.com/rash-sh/rash/blob/master/rash_core/src/modules/rclone.rs) from declarative YAML automation tasks.
- [rclone4pi](https://github.com/pageauc/rclone4pi) - Easy installer and cron setup for rclone on Raspberry Pi with sample sync scripts.
- [scan-to-ebook](https://github.com/phuc-nt/scan-to-ebook) - Converts scanned pages to EPUB and can upload the finished book with rclone.

### Cameras and Recordings

- [BattyBirdNET-Pi backups](https://github.com/rdz-oss/BattyBirdNET-Pi) - Periodically backs up bird and bat monitoring data from a Raspberry Pi to S3 using rclone.
- [BlinkPi clip uploads](https://github.com/OVR92/BlinkPi) - Copies Blink camera clips from a Raspberry Pi acting as USB storage to a configured rclone remote.
- [PI-TIMOLO](https://github.com/pageauc/pi-timolo) - Provides [rclone scripts](https://github.com/pageauc/pi-timolo/blob/master/source/rclone-samples/Readme.md) for copying motion recordings and time-lapse images from a Raspberry Pi.
- [Sentry USB Rusty archive scripts](https://github.com/Sentry-Six/Sentry-USB-Rusty) - [Archives Tesla dashcam clips](https://github.com/Sentry-Six/Sentry-USB-Rusty/blob/main/run/rclone_archive/archive-clips.sh) to an rclone remote when the recording device reconnects to a known network.
- [Speed Camera upload scripts](https://github.com/pageauc/speed-camera) - Includes scripts to copy captures and [sync recent security images](https://github.com/pageauc/speed-camera/blob/master/source/rclone-samples/rclone-security-sync-recent.sh) to cloud storage with rclone.
- [TeslaUSB archive scripts](https://github.com/marcone/teslausb) - [Archives saved TeslaCam footage](https://github.com/marcone/teslausb/blob/main-dev/doc/SetupRClone.md) from a single-board computer to an rclone remote.
- [UniFi Protect Backup](https://github.com/ep1cman/unifi-protect-backup) - Watches UniFi Protect for events and sends clips off-site with rclone, with configurable retention.

### Hosting and File Sharing

- [Cloudflare B2 Worker](https://github.com/backblaze-b2-samples/cloudflare-b2) - Provides a Cloudflare Worker for Backblaze B2 with a mode for rclone's custom B2 download URL.
- [Daptin](https://github.com/daptin/daptin) - Uses rclone-backed storage for file uploads and asset columns in generated APIs.
- [rhttpserve](https://github.com/brandur/rhttpserve) - Lightweight HTTP server that serves files from any rclone remote with expiring signed URLs for secure sharing.
- [Zurg](https://github.com/debridmediamanager/zurg-public) - Provides an rclone configuration and [systemd service](https://github.com/debridmediamanager/zurg-public/blob/main/lib/systemd/system/zurg-rclone.service) for mounting its WebDAV folders for media servers.

## Cloud and System Integrations

### Kubernetes

- [CSI Driver (Veloxpack)](https://github.com/veloxpack/csi-driver-rclone) - Kubernetes CSI driver built on rclone Go library. Mounts 50+ cloud providers in pods with dynamic PV provisioning and secrets management.
- [CSI Driver (Wunderio)](https://github.com/wunderio/csi-rclone) - Kubernetes CSI storage driver using rclone mount.
- [Datashim](https://github.com/datashim-io/datashim) - Includes an [rclone mounter](https://github.com/datashim-io/datashim/blob/master/src/csi-s3/pkg/s3/mounter_rclone.go) in its S3 CSI driver for connecting datasets to pods.
- [Kopiur](https://github.com/home-operations/kopiur) - Uses an rclone remote as a Kopia [backup destination](https://github.com/home-operations/kopiur/blob/main/docs/src/content/docs/backends/rclone.mdx) for Kubernetes workloads.
- [kube-rclone](https://github.com/simplyzee/kube-rclone) - Runs rclone as a DaemonSet to expose a remote at the same host path on each Kubernetes node.
- [MatchEngine Raft](https://github.com/raymondshe/matchengine-raft) - Includes a Kubernetes CronJob setup for off-site backups using a mounted [rclone configuration](https://github.com/raymondshe/matchengine-raft/blob/master/k8s_control_plane/deploy/backup-rclone.yaml.example).
- [OpenClaw Operator](https://github.com/stubbi/openclaw-operator) - Uses rclone to back up and restore persistent volume data in S3-compatible storage.
- [PrimeHub](https://github.com/myelintek/primehub) - Ships Helm templates for deploying an [rclone CSI driver](https://github.com/myelintek/primehub/blob/master/chart/templates/rclone/csi-controller-rclone.yaml) in a machine learning cluster.
- [pv-migrate](https://github.com/utkuozdemir/pv-migrate) - Moves data between persistent volume claims or backs up a volume to an rclone remote and restores it later.
- [S3 CSI Driver (Yandex Cloud)](https://github.com/yandex-cloud/k8s-csi-s3) - Offers rclone as a [mount option](https://github.com/yandex-cloud/k8s-csi-s3/blob/master/pkg/mounter/rclone.go) for S3 buckets used as Kubernetes persistent volumes.
- [VolSync](https://github.com/backube/volsync) - Replicates Kubernetes volumes between clusters through an [rclone remote](https://volsync.readthedocs.io/en/stable/usage/rclone/rclone-secret.html).

### Home Automation

- [Home Assistant Rclone Backup](https://github.com/jcwillox/hassio-rclone-backup) - Home Assistant add-on that uses rclone to automatically sync backups to remote cloud storage.

### CI/CD

- [Docker Selenium](https://github.com/SeleniumHQ/docker-selenium) - Uploads Selenium Grid session recordings directly from the video container using rclone.
- [Expo React Native CI/CD](https://github.com/TanayK07/expo-react-native-cicd) - Publishes mobile build artifacts from GitHub Actions to Google Drive or another rclone destination.
- [Expo Snack setup action](https://github.com/expo/snack) - [Downloads a selected rclone version](https://github.com/expo/snack/blob/main/.github/actions/setup-rclone/action.yml) for Linux or macOS runners and adds it to the GitHub Actions tool cache.
- [Fleet R2 upload action](https://github.com/fleetdm/fleet) - [Uploads a list of files](https://github.com/fleetdm/fleet/blob/main/.github/actions/r2-upload/action.yml) to Cloudflare R2 using rclone and preserves the source directory structure.
- [GitHub Action for rclone](https://github.com/wei/rclone) - GitHub Action that installs and runs rclone within workflows for syncing artifacts to cloud storage.
- [install-action](https://github.com/taiki-e/install-action) - Installs a specified [rclone release](https://github.com/taiki-e/install-action/blob/main/manifests/rclone.json) in a GitHub Actions job alongside other build tools.
- [Omarchy package repository](https://github.com/omacom/omarchy-pkgs) - Uses rclone to list and [publish signed package artifacts](https://github.com/omacom/omarchy-pkgs/blob/master/bin/publish-artifact) in remote storage.
- [Skore documentation deploy action](https://github.com/probabl-ai/skore) - Uses rclone to [publish a Sphinx documentation build](https://github.com/probabl-ai/skore/blob/main/.github/actions/sphinx/deploy/action.yml) to a specified provider, bucket and destination path.
- [Universal Blue Image Template](https://github.com/ublue-os/image-template) - Includes a GitHub Actions workflow for publishing generated disk images to S3-compatible storage via rclone.
- [Waterfox setup action](https://github.com/BrowserWorks/waterfox) - [Installs a pinned rclone release](https://github.com/BrowserWorks/waterfox/blob/current/.github/actions/setup-rclone/action.yml) on Linux runners after checking the download checksum.

### Git and Data Versioning

- [ArtiVC](https://github.com/InfuseAI/ArtiVC) - Versions large files and stores their contents in an [rclone-backed repository](https://github.com/InfuseAI/ArtiVC/blob/main/docs/content/en/backends/rclone.md).
- [Dud](https://github.com/kevin-hanselman/dud) - Tracks dataset versions alongside source code and delegates its remote cache to rclone.
- [git-annex-remote-rclone](https://github.com/git-annex-remote-rclone/git-annex-remote-rclone) - Stores and retrieves git-annex file contents through an rclone special remote.
- [git-remote-gcrypt](https://github.com/spwhitton/git-remote-gcrypt) - Supports encrypted Git repositories on cloud storage through an experimental rclone transport.

### Mounts and System Configuration

- [ansible-rclone](https://github.com/stefangweichinger/ansible-rclone) - Installs upstream rclone releases and manual pages on managed hosts using Ansible.
- [Arm NAS](https://github.com/geerlingguy/arm-nas) - Sets up scheduled [rclone transfers](https://github.com/geerlingguy/arm-nas/blob/master/files/rclone.sh) from a ZFS-based Arm NAS to Amazon S3.
- [Docker Traefik mount examples](https://github.com/SimpleHomelab/Docker-Traefik) - Provides Docker Compose examples for rclone mounts and a [systemd unit](https://github.com/SimpleHomelab/Docker-Traefik/blob/main/scripts/systemd/rclone-ds918.service.example) for starting them on a NAS.
- [Home Manager](https://github.com/nix-community/home-manager) - Declares [rclone remotes](https://github.com/nix-community/home-manager/blob/master/modules/programs/rclone.nix), mounts and services in a Nix user configuration.
- [Proton Drive on Linux](https://github.com/dadtronics/protondrive-linux) - Sets up a [user systemd service](https://github.com/dadtronics/protondrive-linux/blob/main/setup-proton-mount.sh) that mounts Proton Drive with rclone at login.
- [RetroNAS](https://github.com/retronas/retronas) - Installs rclone on a retro gaming NAS using an [Ansible playbook](https://github.com/retronas/retronas/blob/main/ansible/install_rclone.yml).
- [Saltbox](https://github.com/saltyorg/Saltbox) - Deploys rclone and manages remote mounts through [Ansible roles](https://github.com/saltyorg/Saltbox/blob/master/roles/rclone/tasks/main.yml) for self-hosted media servers.
- [Synology and pCloud](https://github.com/ravem/synology-pcloud-and-rclone) - Walks through a headless rclone setup on Synology DSM and includes an example sync from pCloud to the NAS.
- [TrueNAS Middleware](https://github.com/truenas/middleware) - Builds [rclone configurations](https://github.com/truenas/middleware/blob/master/src/middlewared/middlewared/plugins/cloud_sync/rclone.py) and runs cloud sync tasks on TrueNAS.

### Data and Model Storage

- [absorb](https://github.com/paradigmxyz/absorb) - Lets data pipelines select an [rclone remote](https://github.com/paradigmxyz/absorb/blob/main/absorb/ops/config/config_accessors.py) for their default storage bucket.
- [NVIDIA Megatron Energon](https://github.com/NVIDIA/Megatron-Energon) - Reads connection settings from an [rclone configuration file](https://github.com/NVIDIA/Megatron-Energon/blob/develop/src/megatron/energon/epathlib/rclone_config.py) to load training data from object storage.
- [NVIDIA Multi-Storage Client](https://github.com/NVIDIA/multi-storage-client) - Reads storage profiles from an existing [rclone configuration](https://github.com/NVIDIA/multi-storage-client/blob/main/multi-storage-client/src/multistorageclient/rclone.py) for use in Python data pipelines.
- [OpenAI Agents SDK for Python](https://github.com/openai/openai-agents-python) - Sets up rclone in agent sandboxes for [remote filesystem mounts](https://github.com/openai/openai-agents-python/blob/main/src/agents/extensions/sandbox/_rclone.py).
- [OpenCNPJ](https://github.com/Hitmasu/OpenCNPJ) - Publishes Brazilian company registry data to object storage with rclone and [verifies the uploaded files](https://github.com/Hitmasu/OpenCNPJ/blob/main/src/ETL/Processor/src/rclone.rs).
- [OpenFreeMap](https://github.com/hyperknot/openfreemap) - [Publishes generated map tiles](https://github.com/hyperknot/openfreemap/blob/main/tilegen/tilegen_lib/rclone.py) to Cloudflare R2 using rclone.
- [Read the Docs](https://github.com/readthedocs/readthedocs.org) - Uses a [Python wrapper](https://github.com/readthedocs/readthedocs.org/blob/main/readthedocs/storage/rclone.py) around rclone to copy and synchronize documentation builds.
- [Reva](https://github.com/cs3org/reva) - Schedules, monitors and cancels transfers between storage services using an [rclone transfer driver](https://github.com/cs3org/reva/blob/master/pkg/datatx/manager/rclone/rclone.go).
- [Rucio](https://github.com/rucio/rucio) - Provides an [rclone protocol driver](https://github.com/rucio/rucio/blob/master/lib/rucio/rse/protocols/rclone.py) for transferring scientific datasets to and from Rucio storage elements.
- [Seldon Core](https://github.com/SeldonIO/seldon-core) - Copies [model artifacts](https://github.com/SeldonIO/seldon-core/blob/v2/docs/source/contents/models/rclone/index.md) from remote storage to model servers with rclone.
- [Shelby Quickstart](https://github.com/shelby/shelby-quickstart) - Demonstrates [copying and verifying data](https://github.com/shelby/shelby-quickstart/blob/main/clients/rclone/README.md) on Shelby with rclone, including an S3 migration example.
- [Telegraf](https://github.com/influxdata/telegraf) - Writes collected metrics to [remote files](https://github.com/influxdata/telegraf/blob/master/plugins/outputs/remotefile/README.md) using a selection of rclone storage backends.

### NFS

- [rclone-nfs-server](https://gitlab.com/encircle360-oss/rclone-nfs-server) - Dockerized NFS server exposing any rclone remote as an NFS share. Useful in Kubernetes for providing cached mount points.

## Docker Images

- [itzg/docker-mc-backup](https://github.com/itzg/docker-mc-backup) - Archives a Minecraft Java server's data and transfers the compressed backups using the rclone backup method.
- [lobaro/restic-backup-docker](https://github.com/lobaro/restic-backup-docker) - Runs scheduled restic backups in Docker with support for mounting an rclone configuration.
- [Minimal rclone image](https://github.com/rtvkiz/minimal) - Builds a shell-free [rclone container](https://github.com/rtvkiz/minimal/blob/main/images/rclone/apko/rclone.yaml) from source with a non-root account and CA certificates.
- [mumiehub/rclone-mount](https://hub.docker.com/r/mumiehub/rclone-mount) - Container running rclone mount to expose cloud storage to host or other containers.
- [openbridge/ob_bulkstash](https://github.com/openbridge/ob_bulkstash) - Docker image for bulk transfers with Alpine + crond + Monit for reliability.
- [pfidr/rclone](https://hub.docker.com/r/pfidr/rclone/) - Community image for scheduled rclone sync jobs via cron with Healthchecks.io integration.
- [rayou/rclone](https://hub.docker.com/r/rayou/rclone) - Ultra-minimal (~20MB) rclone image for custom usage.
- [rclone/rclone (official)](https://hub.docker.com/r/rclone/rclone) - Official Alpine-based Docker image maintained by rclone developers. Tracks latest stable and beta releases.
- [Resticker](https://github.com/djmaze/resticker) - Schedules restic jobs in a container and supports rclone repositories through a mounted configuration file.
- [tynor88/rclone](https://hub.docker.com/r/tynor88/rclone) - Minimal Docker image for one-off rclone copy/sync operations.

## Forks and Alternate Builds

- [bclone](https://github.com/BenjiThatFoxGuy/bclone) - Adds storage backends including iCloud Photos, Teldrive and Terabox to a community build of rclone.
- [Fclone](https://github.com/NyaMisty/fclone) - Continuously updated fork providing pre-built binaries and speedy updates.
- [gclone (dogbutcat)](https://github.com/dogbutcat/gclone) - Maintains a version of rclone with Google Drive service account switching and custom VFS behavior.
- [Open Managed Agents](https://github.com/openma-ai/open-managed-agents) - Builds a custom rclone binary with an [OMA backend](https://github.com/openma-ai/open-managed-agents/blob/main/packages/rclone-oma/README.md) for mounting agent workspace storage.
- [Rclone (wiserain)](https://github.com/wiserain/rclone) - Publishes modified rclone releases with additional support for 115 storage.
- [Rclone for 115 Drive](https://github.com/gaoyb7/rclone-release) - Provides rclone builds with support for the 115 cloud storage service.
- [Rclone for Teldrive](https://github.com/tgdrive/rclone) - Adds a [Teldrive backend](https://github.com/tgdrive/rclone/blob/main/docs/content/teldrive.md) for accessing Telegram-backed storage through rclone.

## Utilities and Miscellaneous

### Configuration and Monitoring

- [Mackup](https://github.com/lra/mackup) - Backs up and restores the [rclone configuration directory](https://github.com/lra/mackup/blob/master/src/mackup/applications/rclone.cfg) alongside other application settings.
- [rclone-config-builder](https://github.com/Lesmiscore/rclone-config-builder) - Library to build rclone config files in JSON/YAML.
- [rclone-openapi](https://github.com/rclone/rclone-openapi) - OpenAPI 3.1 specification for rclone's RC API. Useful for generating clients and documentation.
- [restic-exporter](https://github.com/ngosang/restic-exporter) - Exports Prometheus metrics for restic repositories, including repositories reached through rclone.
- [Scaleway CLI](https://github.com/scaleway/scaleway-cli) - Generates an [rclone configuration](https://github.com/scaleway/scaleway-cli/blob/main/internal/namespaces/object/v1/custom_config_get.go) for Scaleway Object Storage in the selected region.
- [xdg-ninja](https://github.com/b3nj5m1n/xdg-ninja) - Detects a [legacy rclone config file](https://github.com/b3nj5m1n/xdg-ninja/blob/main/programs/rclone.json) in the home directory and explains where to move it under XDG configuration rules.

### Installation and Packaging

- [arkade](https://github.com/alexellis/arkade) - Installs the rclone binary through the arkade command-line package manager.
- [Centmin Mod](https://github.com/centminmod/centminmod) - Includes an [installer](https://github.com/centminmod/centminmod/blob/master/addons/rclone.sh) for rclone on Centmin Mod servers.
- [Huber](https://github.com/innobead/huber) - Installs [rclone release binaries](https://github.com/innobead/huber/blob/main/generated-v1/packages/rclone.yaml) through a command-line package manager for GitHub projects.
- [Swizzin](https://github.com/swizzin/swizzin) - Provides [installation](https://github.com/swizzin/swizzin/blob/master/scripts/install/rclone.sh) and removal scripts for running rclone on a Swizzin server.
- [SynoCommunity](https://github.com/SynoCommunity/spksrc) - Packages the [rclone command-line tool](https://github.com/SynoCommunity/spksrc/blob/master/docs/packages/rclone.md) for Synology NAS devices.
- [@x-cmd-pkg/rclone](https://www.npmjs.com/package/@x-cmd-pkg/rclone) - Rclone binaries repackaged as npm module for easy installation in Node projects.

### Command-Line Helpers

- [argc-completions](https://github.com/sigoden/argc-completions) - Provides [shell completions](https://github.com/sigoden/argc-completions/blob/main/completions/rclone.sh) for rclone subcommands and flags.
- [Destructive Command Guard](https://github.com/Dicklesworthstone/destructive_command_guard) - Checks shell commands for potentially [destructive rclone operations](https://github.com/Dicklesworthstone/destructive_command_guard/blob/main/src/packs/backup/rclone.rs) before an agent runs them.
- [ptool](https://github.com/sagan/ptool) - Checks the contents of a torrent against a remote file inventory produced by `rclone lsjson`.
- [Scigantic for VS Code](https://marketplace.visualstudio.com/items?itemName=scigantic.scigantic-mount) - VS Code and Cursor extension that mounts public scientific datasets as read-only local folders. Supports S3, GCS, Azure Blob, Zenodo and HTTP. Runs `rclone nfsmount` on macOS and `rclone mount` on Linux and Windows, and downloads a checksum-pinned rclone if none is on the PATH. Free, MIT licensed, no public source repository.

---

## Contributing

Contributions are welcome! Please read the [contribution guidelines](contributing.md) first.
