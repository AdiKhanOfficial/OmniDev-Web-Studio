# Publish on GitHub

Suggested repository: AdiKhanOfficial/OmniDev-Web-Studio
Description: Self-hosted web development studio and MCP server for AI-assisted server workflows.
Topics: mcp, self-hosted, web-ide, nodejs, cpanel, pwa, developer-tools

Use the clean GitHub source folder prepared alongside the development project. Review the staged file list and secret scan before pushing. Create an empty repository on GitHub (no generated README or license), initially private if you want to review CI before making it public.

    git init -b main
    git add .
    git diff --cached --stat
    git commit -m "Initial public beta of OmniDev Web Studio"
    git remote add origin https://github.com/AdiKhanOfficial/OmniDev-Web-Studio.git
    git push -u origin main

Authenticate using Git Credential Manager or GitHub's supported authentication flow. Never put credentials into the remote URL. Review GitHub Actions Windows/Linux results before release.

    git tag -a v1.0.0-beta.1 -m "OmniDev Web Studio public beta"
    git push origin v1.0.0-beta.1

In Releases select the tag, title "OmniDev Web Studio v1.0.0-beta.1", paste the current changelog, mark as pre-release, and attach the clean deployment ZIP. Enable private vulnerability reporting and publish the repository when satisfied with the checks.

The package is private in npm metadata to avoid accidental npm publication; this does not affect GitHub publishing.
