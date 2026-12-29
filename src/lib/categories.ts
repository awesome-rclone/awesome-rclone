type Guide = {
  title: string;
  teaser: string;
  intro: string;
  docs: [label: string, path: string][];
};

// Editorial copy for the category pages. The README owns the entries and their order.
export const guides: Record<string, Guide> = {
  "official-resources": {
    title: "Official rclone resources, documentation and support",
    teaser: "The command-line tool, its documentation and the community forum.",
    intro: "Start with the installation guide, then run rclone config to connect your first storage provider. Rclone calls each configured connection a remote.",
    docs: [["Install rclone", "install/"], ["Configure a remote", "commands/rclone_config/"], ["Supported storage systems", "overview/"]],
  },
  "clients-and-guis": {
    title: "Rclone GUI clients for desktop, web and mobile",
    teaser: "Browse cloud files and manage transfers on desktop, web, mobile or in a terminal.",
    intro: "Choose a desktop client for local files, a web interface for a server, or an Android app to access your remotes on the go. For keyboard navigation, try a terminal client. Check whether your client bundles rclone or connects to an existing installation.",
    docs: [["Rclone GUI", "gui/"], ["Remote control", "rc/"], ["Mount a remote", "commands/rclone_mount/"]],
  },
  "sync-and-backup-tools": {
    title: "Rclone sync and backup tools",
    teaser: "Two-way sync, snapshots and scheduled backups for files, applications and databases.",
    intro: "Two-way sync keeps edits on both sides. A backup with retention can recover an older version after an accidental change. Some tools here manage rclone directly, while programs such as Kopia and restic use it to reach remote storage.",
    docs: [["One-way sync", "commands/rclone_sync/"], ["Two-way sync", "bisync/"], ["Check a transfer", "commands/rclone_check/"]],
  },
  "api-libraries-and-sdks": {
    title: "Rclone APIs, libraries and SDKs by language",
    teaser: "Use rclone from JavaScript, TypeScript, Python, PHP, Rust or Go.",
    intro: "A wrapper can run the rclone binary for you. An API client can talk to an existing rclone process over HTTP. For an application that needs to run transfers in the same process, explore the librclone interface.",
    docs: [["Remote control API", "rc/"], ["Using librclone", "https://github.com/rclone/rclone/tree/master/librclone"], ["Crypt remote", "crypt/"]],
  },
  "automation-and-scripts": {
    title: "Rclone automation tools and scripts",
    teaser: "Automate uploads, archive camera recordings and share files from a remote.",
    intro: "A completion hook can upload a file as soon as a download or recording finishes. For periodic backups, check which rclone configuration file the scheduled account uses.",
    docs: [["Configuration file", "commands/rclone_config_file/"], ["Serve files over HTTP", "commands/rclone_serve_http/"]],
  },
  "cloud-and-system-integrations": {
    title: "Rclone integrations for Kubernetes, Home Assistant and CI",
    teaser: "Use rclone with Kubernetes, Git, home servers, CI pipelines and machine learning workloads.",
    intro: "Use a storage driver to mount a remote in a pod, a Git helper to store large files or a workflow step to publish build artifacts. For projects that embed rclone, the links in the descriptions point to the relevant modules and configuration examples.",
    docs: [["Mount a remote", "commands/rclone_mount/"], ["Serve over NFS", "commands/rclone_serve_nfs/"], ["Remote setup", "remote_setup/"]],
  },
  "docker-images": {
    title: "Rclone Docker images for backups, mounts and transfers",
    teaser: "Run rclone in a container, from one-off copies to scheduled sync jobs.",
    intro: "The official image runs rclone commands in a container. Community images add features such as scheduling, monitoring and mount management. Compare how each image handles the configuration file and local directories.",
    docs: [["Install with Docker", "install/#docker"], ["Rclone commands", "commands/"], ["Configuration file", "commands/rclone_config_file/"]],
  },
  "forks-and-alternatives": {
    title: "Rclone forks and alternative builds",
    teaser: "Compare community builds with the upstream rclone release.",
    intro: "Check the changes in a fork against the current upstream release before switching. If you need a different way to manage transfers, a client or backup tool may work with the rclone version you already have.",
    docs: [["Official downloads", "downloads/"], ["Changelog", "changelog/"], ["Show your version", "commands/rclone_version/"]],
  },
  "utilities-and-miscellaneous": {
    title: "Rclone utilities, configuration tools and packages",
    teaser: "Build configurations, install rclone, monitor backups and add shell completions.",
    intro: "Start with a package for your system or generate a configuration for your storage provider. Monitoring tools can help you check scheduled backups once transfers are running.",
    docs: [["Remote control API", "rc/"], ["Create a remote", "commands/rclone_config_create/"], ["Installation", "install/"]],
  },
};
