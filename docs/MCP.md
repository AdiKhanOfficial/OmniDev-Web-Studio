# Connect an MCP client

OmniDev exposes a JSON-RPC MCP endpoint over HTTP, with legacy SSE routes. The dashboard shows a private tokenized URL, for example:

    https://studio.example.com/mcp/sec_REPLACE_WITH_YOUR_TOKEN

Treat the entire URL as a password. Do not commit it, screenshot it publicly, paste it into public issues or allow reverse proxies to log it. TLS is required remotely.

1. Select a workspace and enable MCP.
2. Open Settings > MCP Connection and copy the endpoint.
3. In a compatible client's custom remote MCP configuration, enter the endpoint. If supported, use no additional authentication because the URL carries the token. Client plans, permissions and supported transports vary.
4. Refresh tool discovery after changing server tool access. Start with get_project_context and list_directory. Review approvals in the dashboard.
5. Put MCP to sleep when finished; regenerate the token if leaked and reconnect clients.

## Client examples
- ChatGPT: use the custom MCP server/plugin setup available to your account and workspace. Consult the current official documentation for availability and menus.
- Claude: configure a custom remote connector if supported. Claude Code example: claude mcp add --transport http omnidev_studio <PRIVATE_URL>
- Gemini CLI: configure a remote MCP server in your client configuration using its supported HTTP URL field.

These examples are not certification of current client interoperability. The app implements initialize, tools/list and tools/call; protocol compatibility and client policies must be tested. No OAuth flow is supplied.

## Tool groups
Files, search, backups, checkpoints, codebase mapping, project context, terminal jobs, Git, development commands, SQLite and MySQL/MariaDB. Availability depends on settings. The MCP tools/list response is the authoritative catalog.

## Safety
Use trusted clients only. Never grant shell access to untrusted prompts or data. Review command arguments and proposed edits, use Smart/Manual first, and restrict database privileges. Sleep does not revoke an OS process that has already detached.
