# Installation and upgrades

## Requirements
- Node.js 22 or newer, npm and filesystem access under a dedicated non-root account.
- HTTPS domain at URL root for remote use; localhost HTTP is for local evaluation.
- Optional: Git, mysql/mariadb client and mysqldump/mariadb-dump, as appropriate.
- Private application directory and private data outside the public document root. One application worker only.

## Local evaluation
Extract the source archive or clone your repository. Run npm ci --omit=optional and npm start from the application directory. Open http://localhost:3721. Do not expose this local HTTP listener to untrusted networks. Use a dedicated test OS account or isolate the listener with a firewall.

## cPanel / CloudLinux
1. Create a dedicated hosting account or isolated staging environment. Create an HTTPS subdomain with a document root separate from the application and data directories.
2. Upload and extract the release ZIP to the private application directory. Do not upload node_modules from Windows.
3. In Setup Node.js App choose Node 22+, Production, application root, domain URL root and startup file app.js.
4. Run NPM Install or npm ci --omit=optional in the application's Node environment. Start/restart the application. The hosting provider can assign PORT.
5. Open the HTTPS domain. Read the one-time setup key using your hosting File Manager or terminal from ~/.omnidev-web/setup.key (the startup log gives the exact path). Do not expose it to HTTP.
6. Complete the wizard: domain, optional workspace boundary, admin username and unique password (12+ characters), approvals, terminal/database enablement, MCP state and backup options.
7. Sign in, create a disposable workspace, test a read, edit, checkpoint and restore. Test database functionality against a disposable database before live use.

No .env is necessary for fresh setup. Optional environment overrides are documented in .env.example. Private data defaults to ~/.omnidev-web. Use distinct private data directories for separate instances. Do not place application/data inside an HTTP static document root. The reverse proxy must forward requests to Node, use TLS, restrict direct access to source, and avoid logging tokenized MCP paths or query strings. Verify /.env, /app.js and private data URLs are inaccessible.

## Upgrade
Stop the app, take independent backups of source and private data, replace application source, install dependencies, restart, then refresh browser/PWA. Keep hosting-managed .htaccess and existing .env if used. Do not delete admin.json, setup data, workspace metadata or backup storage. Existing custom data paths and legacy environment settings must be preserved. Roll back using your saved source and compatible data backup if necessary.

## Troubleshooting
- Missing .htaccess: hosting manager configuration is missing; restore its file/configuration through your host before restarting. Do not replace hosting rules with arbitrary defaults.
- Invalid credentials: use the wizard-created account; legacy .env passwords may have different precedence. Do not share passwords or delete private data indiscriminately.
- Tool not available: check active workspace, MCP power, Safety & Permissions > Server tool access, tool policies, and refresh client discovery.
- Database unavailable: check database access setting, credentials, database privileges and installed client binaries.
- Setup key missing: inspect the startup log and private data directory. Existing installations skip the wizard.
- Backups: check free disk space, permissions and checkpoint limits. Keep independent backups.
