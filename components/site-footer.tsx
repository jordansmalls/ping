import Link from "next/link";

export function SiteFooter() {
  return (
    <footer>
      <span>A little Ping can go a long way.</span>
      <div className="footer-links">
        <span>Made for meeting people.</span>
        <Link href="/terms">Terms</Link>
        <a href="https://jsmalls.net">Development</a>
      </div>
    </footer>
  );
}
