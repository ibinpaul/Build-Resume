# Application security setup

Use Node.js 22.12 or later (a supported LTS release is recommended). Install with
`npm ci` in both client and server. Run `npm test` in server and
`npm run build` in client.

Set a private randomly generated JWT_SECRET (at least 32 bytes) in the server
environment; do not commit it. Set CLIENT_URL to the exact frontend origin
(in production use HTTPS). Production database TLS verifies certificates; use
a trusted database certificate and configure Node's trust store if needed.
Do not disable certificate verification.

PDF rendering needs a supported Chromium installation and an operating-system
sandbox. Do not launch Chrome with --no-sandbox. The renderer disables scripts
and network requests; resume templates accept text and six-digit hex colors.
Run a real PDF smoke test in the deployment environment before enabling its route.

The authentication store remains in memory as in the original app. It is not
production-ready: accounts are lost on restart, and limits are per process.
Before public deployment, use persistent authentication storage, shared rate
limiting if running multiple instances, and configure any trusted reverse proxy
with its exact topology. Only the original auth routes are mounted; this change
does not expose dormant profile, AI, upload or PDF routes.
