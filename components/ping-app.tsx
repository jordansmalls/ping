"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Check,
  Copy,
  Download,
  Expand,
  Mail,
  PenLine,
  X,
  LogOut,
  ChevronDown,
  ScanLine,
  Sparkles,
} from "lucide-react";
import {
  Profile,
  blankProfile,
  draftFor,
  fromRow,
  mailto,
  validEmail,
  validateProfile,
} from "@/lib/profile";
import { createClient } from "@/lib/supabase/client";
import { AuthForm } from "@/components/auth-form";

export default function PingApp({
  initialProfile,
}: {
  initialProfile: Profile | null;
}) {
  const router = useRouter(),
    path = usePathname();
  const [profile, setProfile] = useState<Profile | null>(initialProfile),
    [edit, setEdit] = useState(false),
    [present, setPresent] = useState(false),
    [menu, setMenu] = useState(false),
    [help, setHelp] = useState(false),
    [toast, setToast] = useState(""),
    [draft, setDraft] = useState(
      initialProfile ? draftFor(initialProfile) : blankProfile,
    ),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const qr = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setProfile(initialProfile);
    setDraft(initialProfile ? draftFor(initialProfile) : blankProfile);
  }, [initialProfile]);
  useEffect(() => {
    const {
      data: { subscription },
    } = createClient().auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setProfile(null);
        window.location.assign("/login");
      } else if (event === "SIGNED_IN") router.refresh();
    });
    return () => subscription.unsubscribe();
  }, [router]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setEdit(false);
        setPresent(false);
        setHelp(false);
        setMenu(false);
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  async function save(p: Profile) {
    if (busy) return false;
    setBusy(true);
    setError("");
    try {
      validateProfile(p);
      const { data, error: saveError } = await createClient()
        .from("profiles")
        .update({
          contact_email: p.contact_email.trim(),
          email_subject: p.email_subject,
          email_message: p.email_message,
        })
        .eq("id", p.id)
        .select(
          "id,username,contact_email,email_subject,email_message,created_at",
        )
        .single();
      if (saveError) throw saveError;
      setProfile(fromRow(data, p.login_email));
      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save your Ping. Please try again.",
      );
      return false;
    } finally {
      setBusy(false);
    }
  }
  function startEdit() {
    setError("");
    setDraft(profile!);
    setEdit(true);
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(mailto(profile!));
      setToast("Your Ping link is copied");
    } catch {
      setToast("Clipboard unavailable. Try downloading your QR.");
    }
  }
  function download() {
    const svg = qr.current?.querySelector("svg");
    if (!svg) return;
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download = `${profile!.username}-ping.svg`;
    a.click();
    URL.revokeObjectURL(url);
    setToast("QR downloaded. Take it anywhere.");
  }
  async function signout() {
    setBusy(true);
    const { error } = await createClient().auth.signOut();
    if (error) {
      setError(error.message);
      setBusy(false);
      return;
    }
    setProfile(null);
    setMenu(false);
    window.location.assign("/login");
  }
  const isAuth = ["/signup", "/login"].includes(path),
    isOnboard = path.startsWith("/onboarding"),
    contactStep = path.endsWith("/contact");

  const active = profile || blankProfile;
  return (
    <div className="app-shell">
      <header>
        <a href="/home" className="wordmark" aria-label="Ping home">
          ping<span>✳</span>
        </a>
        <nav>
          <button className="how-link" onClick={() => setHelp(true)}>
            How it works <ArrowUpRight size={15} />
          </button>
          {profile && (
            <div className="account-wrap">
              <button
                className="account"
                onClick={() => setMenu(!menu)}
                aria-expanded={menu}
              >
                <span className="avatar">
                  {active.username.charAt(0).toUpperCase()}
                </span>
                <span>{active.username}</span>
                <ChevronDown size={14} />
              </button>
              {menu && (
                <div className="account-menu">
                  <small>YOUR ACCOUNT</small>
                  <p>{active.login_email}</p>
                  <button onClick={signout}>
                    <LogOut size={15} /> Sign out
                  </button>
                </div>
              )}
            </div>
          )}
        </nav>
      </header>
      {error && !edit && (
        <p className="global-error form-error" role="alert">
          {error}
        </p>
      )}
      {isAuth ? (
        <AuthForm key={path} path={path} />
      ) : isOnboard && profile ? (
        <main className="flow-page">
          <div className="steps">
            <span className="done" />
            <span className="done" />
            <span className={contactStep ? "" : "done"} />
          </div>
          <div className="eyebrow">STEP {contactStep ? "2" : "3"} OF 3</div>
          <h1>
            {contactStep ? "Where should we say hi?" : "Make it your own."}
          </h1>
          <p className="subheading">
            {contactStep
              ? "Choose the inbox where new connections will find you."
              : "Give their first email a little head start."}
          </p>
          <form
            className="form-card"
            onSubmit={async (e) => {
              e.preventDefault();
              if (contactStep) {
                if (
                  await save({ ...profile, contact_email: draft.contact_email })
                )
                  router.push("/onboarding/message");
              } else {
                if (
                  await save({
                    ...profile,
                    email_subject: draft.email_subject,
                    email_message: draft.email_message,
                    complete: true,
                  })
                )
                  router.push("/home");
              }
            }}
          >
            {contactStep ? (
              <label>
                Contact email
                <input
                  type="email"
                  required
                  value={draft.contact_email}
                  onChange={(e) =>
                    setDraft({ ...draft, contact_email: e.target.value })
                  }
                />
                <small>This can be different from your login email.</small>
              </label>
            ) : (
              <>
                <MessageFields draft={draft} setDraft={setDraft} />
                <EmailPreview
                  profile={{ ...draft, contact_email: profile.contact_email }}
                />
              </>
            )}
            <div className="form-actions">
              <button
                type="button"
                className="secondary"
                disabled={busy}
                onClick={() => {
                  if (contactStep) {
                    void signout();
                  } else {
                    router.push("/onboarding/contact");
                  }
                }}
              >
                <ArrowLeft size={16} />
                Back
              </button>
              <button
                className="primary"
                disabled={
                  busy ||
                  (contactStep
                    ? !validEmail(draft.contact_email)
                    : !draft.email_subject.trim() ||
                      !draft.email_message.trim())
                }
              >
                {busy ? "Saving…" : contactStep ? "Continue" : "Meet your Ping"}
                <ArrowRight size={16} />
              </button>
            </div>
          </form>
        </main>
      ) : profile ? (
        <main className="home">
          <section className="intro">
            <div className="eyebrow">
              <span /> LESS TYPING. MORE CONNECTING.
            </div>
            <h1>
              Make hello{" "}
              <span>
                last.
                <svg viewBox="0 0 190 18" fill="none">
                  <path
                    d="M4 12Q82 0 182 9M24 17Q108 5 172 14"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
            <p>
              A little scan. A new connection.
              <br />
              Your next great conversation starts with a Ping.
            </p>
          </section>
          <section className="workspace">
            <div className="qr-stage">
              <span className="orbit orbit-one" />
              <span className="orbit orbit-two" />
              <span className="star star-one">✳</span>
              <span className="star star-two">✳</span>
              <div className="hand-note">
                hello, new friend!
                <svg viewBox="0 0 90 65">
                  <path
                    d="M7 6Q70 0 60 51M46 39L60 54L72 39"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <div className="ping-card">
                <div className="card-top">
                  <span className="tiny-brand">ping✳</span>
                  <span className="live-badge">
                    <i />
                    READY TO CONNECT
                  </span>
                </div>
                <div className="qr-holder" ref={qr}>
                  <QRCodeSVG
                    value={mailto(active)}
                    size={268}
                    level="M"
                    marginSize={4}
                    fgColor="#292723"
                    bgColor="#ffffff"
                  />
                </div>
                <h2>@{active.username}</h2>
                <p>Good to meet you. Let’s stay in touch.</p>
                <div className="card-divider" />
                <div className="scan-instruction">
                  <ScanLine size={18} />
                  Scan this. Say hi.
                </div>
              </div>
              <span className="sticker">
                a small scan,
                <br />a big possibility.
              </span>
              <button className="fullscreen" onClick={() => setPresent(true)}>
                <Expand size={15} /> Show fullscreen
              </button>
            </div>
            <div className="details">
              <div className="details-heading">
                <span className="section-label">YOUR PING</span>
                <span className="saved">
                  <Check size={13} /> All set
                </span>
              </div>
              <h2>A hello, already written.</h2>
              <p className="details-description">
                When someone scans your code, this email
                <br className="desktop-break" /> opens in their email app. All
                they have to do is send.
              </p>
              <EmailPreview profile={active} />
              <button className="primary edit-button" onClick={startEdit}>
                <PenLine size={17} />
                Edit my Ping
                <ArrowUpRight size={18} />
              </button>
              <div className="utility-actions">
                <button onClick={download}>
                  <Download size={16} />
                  Download QR
                </button>
                <span />
                <button onClick={copy}>
                  <Copy size={16} />
                  Copy link
                </button>
              </div>
              <p className="privacy-note">
                <span>↗</span> No app. No awkward contact swapping. Just hello.
              </p>
            </div>
          </section>
          <section className="how-strip">
            <div className="strip-title">
              From strangers
              <br />
              to <span>“let’s stay in touch.”</span>
            </div>
            <div className="how-step">
              <span className="step-number pink">1</span>
              <div>
                <strong>Show your Ping</strong>
                <p>Your phone. Your badge. Anywhere.</p>
              </div>
            </div>
            <div className="how-step">
              <span className="step-number lavender">2</span>
              <div>
                <strong>They scan & send</strong>
                <p>A ready-to-go email opens up.</p>
              </div>
            </div>
            <div className="how-step">
              <span className="step-number yellow">3</span>
              <div>
                <strong>Keep it going</strong>
                <p>New connection, already in your inbox.</p>
              </div>
            </div>
          </section>
        </main>
      ) : null}
      <footer>
        <span>A little Ping can go a long way.</span>
        <span>
          Made for meeting people. <span className="footer-flower">✳</span>
        </span>
      </footer>
      {edit && (
        <div
          className="modal-backdrop"
          onClick={() => {
            if (!busy) setEdit(false);
          }}
        >
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Edit my Ping"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close"
              onClick={() => {
                if (!busy) setEdit(false);
              }}
              aria-label="Close"
            >
              <X />
            </button>
            <div className="eyebrow">YOUR WORDS, YOUR PING</div>
            <h2>Edit your hello.</h2>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (await save(draft)) {
                  setEdit(false);
                  setToast("Your Ping is updated");
                }
              }}
            >
              <label>
                Contact email
                <input
                  autoFocus
                  type="email"
                  required
                  value={draft.contact_email}
                  onChange={(e) =>
                    setDraft({ ...draft, contact_email: e.target.value })
                  }
                />
              </label>
              <MessageFields draft={draft} setDraft={setDraft} />
              <details>
                <summary>Preview email</summary>
                <EmailPreview profile={draft} />
              </details>
              <button
                className="primary"
                disabled={
                  busy ||
                  !validEmail(draft.contact_email) ||
                  !draft.email_subject.trim() ||
                  !draft.email_message.trim()
                }
              >
                {busy ? "Saving…" : "Save my Ping"}
                <Check size={18} />
              </button>
            </form>
          </section>
        </div>
      )}
      {present && (
        <div
          className="modal-backdrop presentation"
          role="dialog"
          aria-modal="true"
          aria-label="Your full screen QR code"
        >
          <button
            className="close"
            onClick={() => setPresent(false)}
            aria-label="Close fullscreen"
          >
            <X />
          </button>
          <span className="wordmark">
            ping<span>✳</span>
          </span>
          <div className="present-qr">
            <QRCodeSVG value={mailto(active)} size={520} marginSize={4} />
          </div>
          <h2>@{active.username}</h2>
          <p>Scan this. Say hi.</p>
        </div>
      )}
      {help && (
        <div className="modal-backdrop" onClick={() => setHelp(false)}>
          <section
            className="modal help-modal"
            role="dialog"
            aria-modal="true"
            aria-label="How Ping works"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close"
              onClick={() => setHelp(false)}
              aria-label="Close"
            >
              <X />
            </button>
            <Sparkles className="help-icon" size={36} />
            <h2>One scan. One hello.</h2>
            <p>
              Show your QR code to someone you meet. Their camera opens an email
              with your address and message filled in.
            </p>
            <p>
              They add their name and hit send. You get their email address,
              they have yours, and the conversation can keep going.
            </p>
            <p className="mock-note">
              An email app must be configured on their device. Nothing is sent
              automatically.
            </p>
            <button className="primary" onClick={() => setHelp(false)}>
              Got it
              <Check size={18} />
            </button>
          </section>
        </div>
      )}
      {toast && (
        <div className="toast" role="status">
          <Check size={17} />
          {toast}
        </div>
      )}
    </div>
  );
}
function MessageFields({
  draft,
  setDraft,
}: {
  draft: Profile;
  setDraft: (p: Profile) => void;
}) {
  return (
    <>
      <label>
        Subject<span className="count">{draft.email_subject.length}/100</span>
        <input
          required
          maxLength={100}
          value={draft.email_subject}
          onChange={(e) =>
            setDraft({ ...draft, email_subject: e.target.value })
          }
        />
      </label>
      <label>
        Message<span className="count">{draft.email_message.length}/500</span>
        <textarea
          required
          maxLength={500}
          rows={5}
          value={draft.email_message}
          onChange={(e) =>
            setDraft({ ...draft, email_message: e.target.value })
          }
        />
        <small>
          Written from their perspective. Leave a spot for their name.
        </small>
      </label>
    </>
  );
}
function EmailPreview({ profile }: { profile: Profile }) {
  return (
    <div className="email-preview">
      <div className="email-toolbar">
        <span>
          <Mail size={15} />A NEW CONNECTION
        </span>
        <span className="window-dots">•••</span>
      </div>
      <div className="email-line">
        <span>To</span>
        <strong>{profile.contact_email}</strong>
      </div>
      <div className="email-line">
        <span>Subject</span>
        <strong>{profile.email_subject}</strong>
      </div>
      <div className="email-body">{profile.email_message}</div>
      <div className="email-bottom">
        <span>Just add your name & hit send</span>
        <ArrowUpRight size={16} />
      </div>
    </div>
  );
}
