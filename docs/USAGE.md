# Usage guide

## Workspaces
Use the workspace picker to create a named project and choose an existing folder or make a new one. Home and application parent are available within the configured boundary. Outside-account browsing requires explicit opt-in and OS permissions; use only directories you own or administer. Prefer individual project folders for least privilege. The current workspace is shared by connected clients; avoid simultaneous unrelated AI tasks.

## Editor and activity
Browse files, open and edit text, and save changes. Inspect AI actions, tracked jobs, execution output and audit history. On mobile use Editor, Files, Activity, More and Account navigation. Database tables share the editor tab bar.

## Database Explorer
Open Database from the sidebar/More menu. Enable database access under Safety & Permissions > Server tool access. Discover databases or use manual connection with engine and connection details. Choose a table to open a new tab. The initial query selects up to 100 rows. Run SQL or refresh; queries can modify data, so use least-privilege credentials and a verified backup. MySQL/MariaDB requires the configured client binary. SQLite operates on authorized workspace files. Database dumps require mysql and mysqldump (or compatible configured binaries). Do not store sensitive connection details in project notes.

## Backups
Create a checkpoint before large changes. Checkpoints exclude common dependency/build directories and protected paths, skip files above 50 MiB, and reject source snapshots above 200 MiB; up to 20 checkpoints are retained. Restore overlays files, does not remove all newer files, and creates a safety checkpoint first. File backups are separate; retention pruning is manual. Database dumps are separate from file snapshots. These are not replacements for independent, offsite hosting backups.

## Permissions
Smart auto-approves selected reads; Manual prompts for tools; Automatic allows enabled tools without prompts. Explicit per-tool overrides can change that behavior. Terminal and Git are disabled by default on fresh installs unless enabled in the wizard. Enable broad-workspace shell access separately if necessary. Shell commands are not OS-isolated. Sleep blocks new MCP requests and attempts to cancel tracked jobs and approvals; already running work or detached processes may continue.

## Mobile/PWA
On HTTPS use your browser's Install App or Add to Home Screen option. In Safari use Share > Add to Home Screen. The offline screen does not cache private files or credentials. Internet/server connectivity is required for development tasks. Full native-mobile compatibility is not certified.

## Example AI request
"Inspect this workspace, identify the relevant files and propose a minimal fix. Do not change files or run commands until I approve. Create a checkpoint before applying the approved change, then report tests and changed files."
