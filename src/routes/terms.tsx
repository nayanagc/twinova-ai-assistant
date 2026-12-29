import { createFileRoute } from "@tanstack/react-router";
import { InfoPage } from "@/components/InfoPage";

export const Route = createFileRoute("/terms")({ component: TermsPage });

function TermsPage() {
  return (
    <InfoPage title="Terms & conditions" description="Basic terms for using the Twinova AI local-first productivity application.">
      <p><strong>Last updated: 29 December 2026.</strong> These terms describe the intended use of this application. The project owner should review them before public or commercial release.</p>
      <section><h2 className="font-semibold">1. Use of the application</h2><p className="mt-2 text-muted-foreground">Twinova provides personal productivity tools, including task management, calendar planning, reflection and AI-assisted responses. You are responsible for the accuracy of information you enter and for keeping exported backups safe.</p></section>
      <section><h2 className="font-semibold">2. Local data and availability</h2><p className="mt-2 text-muted-foreground">Workspace data is stored in your current browser. It is not a cloud account and is not guaranteed to sync or be recoverable if browser storage is cleared, the device is lost or the browser changes. Export backups regularly.</p></section>
      <section><h2 className="font-semibold">3. AI-generated content</h2><p className="mt-2 text-muted-foreground">AI responses may be incomplete, outdated or incorrect. They are provided for general productivity assistance and should not be treated as professional, legal, medical or financial advice. Verify important facts and decisions independently.</p></section>
      <section><h2 className="font-semibold">4. Third-party services and costs</h2><p className="mt-2 text-muted-foreground">AI chat, transcription and voice features depend on third-party providers configured by the application operator. Their availability, usage limits, prices and terms may change. API usage may incur charges to the operator's provider account.</p></section>
      <section><h2 className="font-semibold">5. Acceptable use and security</h2><p className="mt-2 text-muted-foreground">Do not misuse the application, attempt to access another person's browser data, submit unlawful content or share API keys. The application is not designed for emergencies or safety-critical decisions.</p></section>
      <section><h2 className="font-semibold">6. Changes</h2><p className="mt-2 text-muted-foreground">Features and these terms may change as Twinova develops. Continued use after a published update indicates acceptance of the updated terms where permitted by applicable law.</p></section>
      <p className="rounded-xl bg-accent/30 p-4 text-xs text-muted-foreground">This starter template is not legal advice. The project owner should add their legal identity and contact details and obtain an appropriate terms review before public release.</p>
    </InfoPage>
  );
}
