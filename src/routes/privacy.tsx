import { createFileRoute } from "@tanstack/react-router";
import { InfoPage } from "@/components/InfoPage";

export const Route = createFileRoute("/privacy")({ component: PrivacyPage });

function PrivacyPage() {
  return (
    <InfoPage title="Privacy policy" description="How the local-first Twinova AI application handles workspace data and external AI services.">
      <p><strong>Last updated: 29 December 2026.</strong> This page describes the current local-first application behaviour. The project owner should review and update it before public or commercial release.</p>
      <section><h2 className="font-semibold">1. Data stored on your device</h2><p className="mt-2 text-muted-foreground">Your local profile, tasks, calendar events, mood logs, preferences and chat history are stored in your browser using IndexedDB and local browser storage. This data does not automatically sync between devices or browsers. Clearing site data, using private browsing or losing the device may make local data unavailable. Use the export feature in Settings to keep a backup.</p></section>
      <section><h2 className="font-semibold">2. AI and voice providers</h2><p className="mt-2 text-muted-foreground">When you use AI chat, the message and selected workspace context needed to answer it are sent through the application server to the AI provider configured by the operator, such as Google Gemini or OpenAI. When speech-to-text is used, the audio recording is sent to the configured transcription provider. When text-to-speech is used, the text to be spoken is sent to Gnani AI. Those providers process data under their own policies and terms.</p></section>
      <section><h2 className="font-semibold">3. Hosting and technical information</h2><p className="mt-2 text-muted-foreground">The web application and API routes may be hosted by Vercel. Hosting providers can process technical information such as IP address, request metadata and operational logs to deliver and protect the service. API credentials are intended to remain in server-side environment variables and must not be entered into public forms or shared with other users.</p></section>
      <section><h2 className="font-semibold">4. Sharing and advertising</h2><p className="mt-2 text-muted-foreground">The local-first version does not provide a central Twinova database or automatic cross-device sharing. Workspace records stay in the current browser unless you export them or submit information to an external provider through an enabled feature. Do not enter highly sensitive information into AI prompts.</p></section>
      <section><h2 className="font-semibold">5. Your choices</h2><p className="mt-2 text-muted-foreground">You can export a backup, delete the local profile from Settings, and choose whether to use optional voice features. Deleting a local profile does not delete information already processed by an external AI or hosting provider; refer to that provider's privacy policy for its controls.</p></section>
      <section><h2 className="font-semibold">6. Contact and changes</h2><p className="mt-2 text-muted-foreground">Use the Send Feedback page to report privacy questions or request clarification. This policy should be updated whenever the application's data flows, providers or hosting configuration change.</p></section>
      <p className="rounded-xl bg-accent/30 p-4 text-xs text-muted-foreground">This template is product information, not legal advice. The project owner should add their legal identity and contact details and obtain an appropriate privacy review before public release.</p>
    </InfoPage>
  );
}
