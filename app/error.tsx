"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="flow-page">
      <div className="wordmark">
        ping<span>✳</span>
      </div>
      <h1>A small hiccup.</h1>
      <p>We couldn't load your account. Check your connection and try again.</p>
      <button className="primary" onClick={reset}>
        Try again
      </button>
      <p>
        <a href="/login">Back to sign in</a>
      </p>
    </main>
  );
}
