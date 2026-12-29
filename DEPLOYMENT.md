# Twinova AI — Independent, Local-First Deployment

Twinova AI runs without Lovable Cloud, Supabase, or a hosted application database. Personal profiles and app data are stored in the visitor's browser using IndexedDB. Vercel hosts the app and server API routes; AI and voice provider keys stay on the server.

## Local development

1. Install Node.js 20+.
2. Copy `.env.example` to `.env`.
3. Add the provider keys you intend to use (see below).
4. Run `npm install` and `npm run dev`.

## Server environment variables

| Variable | Purpose | Required? |
| --- | --- | --- |
| `GEMINI_API_KEY` | Gemini chat and insight recommendations | Recommended for AI chat |
| `GEMINI_CHAT_MODEL` | Gemini chat model; defaults to the lower-latency `gemini-3.5-flash-lite` | No |
| `OPENAI_API_KEY` | OpenAI chat fallback and speech-to-text | Optional; required for STT |
| `OPENAI_CHAT_MODEL` | Optional OpenAI chat model override | No |
| `OPENAI_STT_MODEL` | OpenAI transcription model override | No |
| `GNANI_API_KEY` | Gnani.ai text-to-speech | Optional; required for Gnani voice output |
| `GNANI_TTS_MODEL` | Gnani TTS model; defaults to `timbre-v3.0` | No |
| `GNANI_TTS_VOICE` | Voice for the selected model; defaults to `Shivani` | No |
| `GNANI_TTS_LANGUAGE` | Voice language; defaults to `en-IN` | No |
| `VITE_FEEDBACK_EMAIL` | Public support email used by the feedback form to create a draft | Optional |

Set these in Vercel → Project → Settings → Environment Variables for Production, Preview, and Development, then redeploy. Do not prefix secret keys with `VITE_`; do not commit `.env` files.

## Local-first data and account behavior

**Legacy data warning:** this source bundle does not contain the records or user accounts from the previous Lovable-managed backend. The new IndexedDB workspace starts empty. If you can still access the original Lovable project, export its data before retiring that backend. This build cannot fetch that remote data because the old backend credentials and owner access are not available here.

- Each browser profile has its own IndexedDB workspace.
- Local profiles and password hashes are kept in that browser. They are not server-authenticated accounts.
- Data does not synchronize between browsers or devices.
- Clearing browser storage can remove the workspace. Export a JSON backup regularly from Settings and use Restore backup to import it.
- Email verification, email-based password reset, Google OAuth, remote account recovery, and multi-device sync are not part of this local-only build.
- If a user forgets their local password, the application cannot recover it by email. Keep a secure copy of the exported backup.

## AI and speech API behavior

- `/api/chat` receives the user's current workspace context from the browser and sends it to Gemini/OpenAI. It cannot directly modify IndexedDB records; apply changes from the Tasks, Calendar, and other app pages.
- `/api/stt` uses `OPENAI_API_KEY` for audio transcription.
- `/api/tts` and `/api/gnani-tts` use `GNANI_API_KEY` for voice output. The default request follows the current Gnani REST contract: `timbre-v3.0`, `Shivani`, `en-IN`, MP3 output.
- API keys are only read by server routes. Never put provider secrets in frontend code or client-visible environment variables.
- Public API routes include basic per-instance request throttling. Add stronger edge-level limits or authenticated API access before exposing this to high-volume public traffic.

## Support and feedback pages

The authenticated sidebar includes Help, Send Feedback, About, Privacy and Terms. The feedback form opens a pre-filled email draft when `VITE_FEEDBACK_EMAIL` is configured. Without that address it copies the report to the clipboard (or downloads a text file) so it can be sent manually. Feedback is not silently uploaded to a database.

## Health check

`GET /api/public/ai-health` reports which server environment variables are present and may test a Gemini request. It never returns secret values.

## Vercel

The project uses TanStack Start with Nitro's Vercel deployment support. Import the GitHub repository into Vercel, keep the TanStack Start framework preset, add the server environment variables, and deploy. Pushes to the connected branch trigger new deployments.
