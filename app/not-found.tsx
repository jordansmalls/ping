import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";

export default function NotFound() {
  return (
    <div className="simple-page-shell">
      <header>
        <Link href="/home" className="wordmark" aria-label="Ping home">
          ping
        </Link>
      </header>
      <main className="simple-page not-found-page">
        <h1>Nothing here.</h1>
        <p>This page does not exist or has moved.</p>
        <Link href="/home" className="primary">
          Back to Ping
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
