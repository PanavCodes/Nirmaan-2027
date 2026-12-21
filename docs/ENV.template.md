# ENV.template.md — Every secret and setting, in plain English

Copy `.env.example` → `.env.local` for development. Set the same variables in **Vercel → Project → Settings → Environment Variables** for Production/Preview. Never commit `.env.local`. Never prefix secrets with `NEXT_PUBLIC_` (that ships them to every visitor's browser).

| Variable | Required? | Secret? | What it is, in plain English | Where to get it | Example |
|---|---|---|---|---|---|
| `ANTHROPIC_API_KEY` | For chatbot | 🔒 Yes | The password that lets our server talk to Claude for NirmaanBot. Whoever owns it pays for usage. | console.anthropic.com → API Keys. Set a monthly spend limit there too. | `sk-ant-…` |
| `CHAT_MODEL` | No | No | Which Claude model the bot uses. Changeable without code edits. | — | `claude-haiku-5-5` |
| `CHAT_ENABLED` | No | No | Master on/off switch for the bot. `false` = bot says "resting" and shows FAQs instead. Use if costs spike or it misbehaves. | — | `true` |
| `CHAT_DAILY_LIMIT` | No | No | Max bot messages per visitor (IP) per day. | — | `40` |
| `UPSTASH_REDIS_REST_URL` | For prod rate limiting | 🔒 Yes | Address of a tiny hosted database that counts how many messages each visitor sent, so nobody can spam the bot and burn our budget. | upstash.com → create Redis DB (free tier) → REST API section | `https://xxx.upstash.io` |
| `UPSTASH_REDIS_REST_TOKEN` | For prod rate limiting | 🔒 Yes | Password for that counter database. | same page | `AX…` |
| `RATE_LIMIT_SALT` | Yes (prod) | 🔒 Yes | Random string mixed into visitor IPs before counting, so we never store real IPs. | Generate: `openssl rand -hex 16` | `9f2c…` |
| `NEXT_PUBLIC_SITE_URL` | Yes | No (public) | The site's final address; used for canonical links, sitemap and share images. | Your domain / Vercel URL | `https://nirmaan27.vercel.app` |
| `NEXT_PUBLIC_FORCE_TIER` | No (dev only) | No | Force animation tier for testing: `full`, `lite` or `reduced`. Leave empty in production. | — | `lite` |

**If a key leaks** (pasted in chat, committed, screenshotted): revoke it immediately in the provider's console, create a new one, update Vercel, redeploy. Then add a BUGS.md entry.
