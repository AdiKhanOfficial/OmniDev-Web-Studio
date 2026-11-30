# Security policy

This beta is intended for trusted single-administrator deployments. Do not use it as a shared multi-tenant service or claim it is an OS sandbox.

- Run as a dedicated non-root account, preferably in an isolated container or VM. Keep source and private data away from the static document root.
- Use HTTPS and a unique strong admin password. Never deploy legacy default credentials.
- Keep shell/Git and outside-account access disabled unless necessary. Subprocesses can modify any files available to the OS account, including OmniDev. Structured path checks do not prevent all OS-level access or race conditions.
- Use least-privilege database accounts. SQL can modify data and database-server permissions govern server-side file access.
- Treat MCP endpoints, session cookies, setup keys, backup files and private data as sensitive. Redact logs before sharing. Rotate leaked credentials/tokens.
- Review Automatic mode carefully. Sleep blocks new requests; already executing actions may complete.
- Maintain independently verified backups and restrict dashboard access at your proxy/firewall.

## Reporting
Use GitHub private vulnerability reporting if enabled by the repository owner. Otherwise contact the maintainer through the GitHub profile without publishing exploit details, secrets or live endpoints. Include affected version, reproduction steps in an isolated environment and impact. Do not test against third-party deployments without permission.

## Verification status
Local regression tests are not a penetration test. Linux/cPanel, live database, Safari and adversarial path/sandbox verification remain outstanding. No guaranteed response SLA or security certification is claimed.
