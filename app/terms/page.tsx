import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Terms & Conditions | Ping",
};

export default function TermsPage() {
  return (
    <div className="simple-page-shell">
      <header>
        <Link href="/home" className="wordmark" aria-label="Ping home">
          ping
        </Link>
      </header>
      <main className="simple-page legal-page">
        <h1>Terms &amp; Conditions</h1>
        <p>Last updated September 14, 2026.</p>
        <h2>Agreement</h2>
        <p>
          By creating an account or using Ping, you agree to these terms. If you
          do not agree, do not use the service.
        </p>
        <h2>Use Ping responsibly</h2>
        <p>
          Ping creates QR codes that open prewritten emails. Use the service
          lawfully and respectfully. Do not use it for spam, harassment, fraud,
          impersonation, or anything that harms another person. Do not try to
          disrupt the service or access another person's account.
        </p>
        <h2>Your account and content</h2>
        <p>
          You are responsible for the email address and message saved to your
          account. Keep your sign-in details secure and make sure the content
          you share is accurate. You keep ownership of your content and give
          Ping permission to store and display it only as needed to provide the
          service.
        </p>
        <h2>Email and third-party services</h2>
        <p>
          Ping prepares an email on the scanning person's device. It does not
          send the email automatically. Delivery depends on that person's email
          app, provider, device, and internet connection. Ping does not control
          those third-party services.
        </p>
        <h2>Availability</h2>
        <p>
          Ping is provided as available. The service may change, pause, or end
          without notice. We may suspend an account that breaks these terms or
          puts the service or its users at risk.
        </p>
        <h2>Liability</h2>
        <p>
          Use Ping at your own risk. To the extent allowed by law, Ping is not
          responsible for indirect losses, missed messages, third-party service
          failures, or content shared by users.
        </p>
        <h2>Changes to these terms</h2>
        <p>
          These terms may be updated as Ping changes. The date at the top of
          this page will show when the latest version took effect. Continuing to
          use Ping after an update means you accept the revised terms.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
