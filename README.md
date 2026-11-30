# OmniDev Web Studio

<p align="center"><img src="assets/icon-128.png" width="96" alt="OmniDev logo"></p>

**Your server. Your workspace. Your AI tools.**

A self-hosted, browser-based development studio and Model Context Protocol (MCP) server for developers managing their own websites and applications. Built by **AdiKhanOfficial**.

[Installation](docs/INSTALLATION.md) · [Usage](docs/USAGE.md) · [MCP connection](docs/MCP.md) · [Security](SECURITY.md) · [GitHub publishing](docs/PUBLISHING.md)

**Release: 1.0.0-beta.1** | Node.js 22+ | MIT License

OmniDev brings an editor, file explorer, database browser, backups and AI tool approvals into a single web dashboard. Run it on an authorized hosting account or development server and connect a compatible MCP client directly over HTTPS. No tunneling service or mandatory .env file is needed for a fresh installation.

## Why use OmniDev?

| Feature | Why it matters |
| --- | --- |
| Runtime workspaces | Browse, create and switch server project folders without redeploying. |
| File explorer and editor | Inspect and modify source code from a browser or mobile device. |
| Direct HTTPS MCP | Give compatible AI clients access to enabled development tools using a private endpoint. |
| Sleep / Wake | Pause new MCP calls without shutting down the dashboard. |
| Smart, Manual and Automatic approvals | Choose how tools are approved, with individual tool overrides. |
| Terminal and Git | Opt in to commands, development tooling and version-control operations. |
| Database Explorer | Browse SQLite and MySQL/MariaDB tables in editor tabs, run SQL and inspect results. |
| Backups and checkpoints | Capture source changes and restore previous versions before risky edits. |
| Database dumps | Create and restore MySQL/MariaDB dumps using installed command-line clients. |
| Mobile / PWA | Install the dashboard from a supported browser; offline view contains only public assets. |
| First-run wizard | Configure account, public URL, safety and backup settings in the browser. |
| Audit and execution logs | Inspect recorded tool activity and tracked jobs. |

## Quick start

Requires Node.js 22+, npm, a non-root user, and an HTTPS domain for remote access.

    npm ci --omit=optional
    npm start

For local evaluation open http://localhost:3721. For cPanel configure a Node.js application with startup file app.js and the HTTPS domain at its root. Read the one-time setup key from the private data directory shown in the startup log (default ~/.omnidev-web/setup.key). Complete the wizard, sign in, and create a workspace.

For a public server follow the isolation and reverse-proxy requirements in [Installation](docs/INSTALLATION.md). Use a disposable staging project first.

## Typical workflow

1. Create or select a project in the workspace picker.
2. Create a checkpoint and verify your independent hosting backups.
3. Select Smart or Manual approval and enable only required tools.
4. Copy the private MCP URL from Settings and connect your compatible client.
5. Ask the AI to inspect the project before making changes. Review proposed operations and approvals.
6. Inspect changes in the editor, review logs and run appropriate tests.
7. Put MCP to sleep when finished.

## Security boundaries

This is a single-administrator development tool, not a multi-tenant hosting platform or an OS sandbox. Terminal and Git subprocesses execute with the hosting user's privileges; they may modify OmniDev and any other writable account files. Keep them disabled unless needed, and isolate the application using separate OS identities or containers if stronger guarantees are required. Structured file guards are defense in depth, not a complete security boundary. Never share the tokenized URL or put real credentials in project notes. See [Security](SECURITY.md).

## Current release status

Beta: local Windows/Node regression tests cover setup, authentication, MCP, permissions, workspace paths, checkpoints and SQLite. Linux CI is supplied for independent verification; real cPanel deployment, live MySQL/MariaDB integration, mobile Safari and the complete security audit remain outstanding. Desktop-only plugins, automation triggers and reverse-engineering tools are not supported web features. No Secrets Vault or ngrok configuration is exposed. Offline editing and background push notifications are not implemented.

## Author & license

Created and maintained by **AdiKhanOfficial**.

- GitHub: https://github.com/AdiKhanOfficial
- License: [MIT](LICENSE)
- Contributions: [CONTRIBUTING.md](CONTRIBUTING.md)

OmniDev is an independent project and is not affiliated with OpenAI, Anthropic, Google or cPanel.
