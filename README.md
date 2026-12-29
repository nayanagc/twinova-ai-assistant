# Twinova AI

Twinova AI is a personal productivity assistant for tasks, calendar planning, conversations, mood tracking, and AI-powered insights.

## Independent architecture

- **Frontend:** React, TypeScript, TanStack Start, Tailwind CSS
- **Local data:** IndexedDB in each user's browser
- **Server APIs:** TanStack Start routes deployed through Vercel/Nitro
- **AI:** Google Gemini Flash-Lite by default (or OpenAI) using server-side API keys
- **Voice:** OpenAI speech-to-text and Gnani.ai Timbre text-to-speech
- **Support pages:** Help, Send Feedback, About, Privacy and Terms in the app navigation
- **Source control:** GitHub

This build does not require Lovable Cloud or Supabase. Each browser stores its own workspace locally; data is not synced across devices. Use Settings → Privacy to export and restore a JSON backup.

The previous Lovable-managed database is not included in this source ZIP, so a new local workspace starts empty. Existing remote records must be exported from the original backend separately before it is retired.

## Run locally

```bash
npm install
cp .env.example .env
# Add your API keys to .env
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

## Environment variables

See `.env.example` and [DEPLOYMENT.md](./DEPLOYMENT.md) for configuration details. Keep all API keys server-side; never prefix secrets with `VITE_` or commit `.env`. `VITE_FEEDBACK_EMAIL` is a public contact address (not a secret) used to prepare a feedback email draft.

## Important local-first limitations

- Local profiles are browser-local convenience profiles, not secure server-side identities.
- Tasks, calendar events, chats, profiles, and mood logs are stored on the current browser/device.
- Clearing browser storage may remove this data. Export backups regularly.
- Email recovery, Google OAuth and cross-device synchronization are not included in this local-only version.
- AI chat reads a snapshot of local data for context but does not directly write changes into IndexedDB.

For setup and deployment, see [DEPLOYMENT.md](./DEPLOYMENT.md).
