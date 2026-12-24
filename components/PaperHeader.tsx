import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import SignOutDialog from "./SignOutDialog";
import { COOKIE_SETTINGS_EVENT } from "./CookiePreferences";
import { pages } from "../lib/paper";
import { Volume2, VolumeX } from "lucide-react";
import { playPaperSound, readPaperMuted, releasePaperAudio, setPaperMuted } from "../lib/paperSounds";

export default function PaperHeader() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [signedIn, setSignedIn] = useState(false);
  const [checkSession, setCheckSession] = useState(false);
  useEffect(() => {
    // Restore existing sessions immediately. Visitors without a saved session
    // only need the auth client when they approach the account menu.
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!url || checkSession) return;
    const key = `sb-${new URL(url).hostname.split(".")[0]}-auth-token`;
    try {
      if (localStorage.getItem(key)) {
        setCheckSession(true);
        return;
      }
    } catch {
      setCheckSession(true);
      return;
    }
    function onStorage(event: StorageEvent) {
      if (event.key === key && event.newValue) setCheckSession(true);
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [checkSession]);
  useEffect(() => {
    if (
      !checkSession ||
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    )
      return;
    let disposed = false;
    let unsubscribe: (() => void) | undefined;
    void import("../lib/supabaseClient")
      .then(({ supabase }) => {
        if (disposed) return;
        const { data } = supabase.auth.onAuthStateChange((_, session) =>
          setSignedIn(Boolean(session?.user)),
        );
        unsubscribe = () => data.subscription.unsubscribe();
      })
      .catch((error) =>
        console.error("Could not load navigation session", error),
      );
    return () => {
      disposed = true;
      unsubscribe?.();
    };
  }, [checkSession]);
  const header = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [muted, setMuted] = useState<boolean | null>(null);
  useEffect(() => {
    if (window.AudioContext) setMuted(readPaperMuted());
    return releasePaperAudio;
  }, []);
  useEffect(() => {
    if (!open) return;
    function outside(e: MouseEvent) {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
        setOpen(false);
        header.current?.querySelector<HTMLButtonElement>("#toggle")?.focus();
      }
    }
    document.addEventListener("click", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("click", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  return (
    <>
        <header ref={header}>
          <Link href="/" id="home" aria-label="Aetheria home">
            <svg viewBox="-50 -50 100 100">
              <circle
                r="30"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
              />
              <path d="M0 -50 Q3 -3 50 0 Q3 3 0 50 Q-3 3 -50 0 Q-3 -3 0 -50" />
            </svg>
            Aetheria
          </Link>
          <Link href="/pricing">Pricing</Link>
          {muted !== null && (
            <button
              id="paper-sound"
              aria-label="Paper sounds"
              aria-pressed={!muted}
              title={muted ? "Enable paper sounds" : "Mute paper sounds"}
              onClick={() => {
                setPaperMuted(!muted);
                setMuted(!muted);
              }}
            >
              {muted ? <VolumeX size={19} /> : <Volume2 size={19} />}
            </button>
          )}
          <button
            id="toggle"
            aria-label="Menu"
            aria-expanded={open}
            onPointerEnter={() => setCheckSession(true)}
            onFocus={() => setCheckSession(true)}
            onClick={() => {
              setCheckSession(true);
              playPaperSound(open ? "menuClose" : "menuOpen", 240);
              setOpen(!open);
            }}
            aria-controls="menu"
          >
            <i />
          </button>
          <nav id="menu" hidden={!open} onClick={() => setOpen(false)}>
            {pages.map(([title, , url], i) => (
              <Link prefetch={false} data-section key={title} href={url}>
                0{i + 1} &nbsp; {title}
              </Link>
            ))}
            <Link href={signedIn ? "/dashboard" : "/auth/login"}>
              {signedIn ? "Dashboard" : "Log in"}
            </Link>
            {signedIn && (
              <button onClick={() => dialog.current?.showModal()}>
                Sign out
              </button>
            )}
            <Link href="/terms">Terms</Link>
            <button
              onClick={() =>
                window.dispatchEvent(new Event(COOKIE_SETTINGS_EVENT))
              }
            >
              Cookie settings
            </button>
          </nav>
        </header>
      <div data-nosnippet="" style={{ display: "contents" }}>
        <SignOutDialog dialogRef={dialog} />
      </div>
    </>
  );
}
