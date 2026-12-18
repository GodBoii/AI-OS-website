import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { notifyGuide } from "../../lib/experience";
import SignOutDialog from "../SignOutDialog";
import StarMark from "../experience/StarMark";
import styles from "../../styles/navigation.module.css";

const dropdownLinks = [
  { href: "/#workspaces", label: "The workspace" },
  { href: "/why-aetheria", label: "Why Aetheria" },
  { href: "/pricing", label: "Pricing" },
  { href: "/for-you", label: "Plugins" },
];

type HeaderProps = {
  motionControl?: { paused: boolean; toggle: () => void };
};

export default function Header({ motionControl }: HeaderProps) {
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);
  const [menu, setMenu] = useState<"closed" | "hover" | "pinned">("closed");
  const open = menu !== "closed";
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const signOutDialog = useRef<HTMLDialogElement>(null);
  const hoverTimer = useRef<number>();
  const hoverArea = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !headerRef.current?.contains(event.target)
      )
        setMenu("closed");
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenu("closed");
        menuRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  useEffect(() => {
    let disposed = false;
    let unsubscribe: (() => void) | undefined;
    void import("../../lib/supabaseClient").then(({ supabase }) => {
      if (disposed) return;
      const { data } = supabase.auth.onAuthStateChange((_, session) =>
        setSignedIn(Boolean(session?.user)),
      );
      unsubscribe = () => data.subscription.unsubscribe();
    }).catch((error) => console.error("Could not load navigation session", error));
    return () => {
      disposed = true;
      unsubscribe?.();
    };
  }, []);
  useEffect(() => {
    const close = () => setMenu("closed");
    router.events.on("routeChangeComplete", close);
    return () => router.events.off("routeChangeComplete", close);
  }, [router.events]);
  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  return (
    <header className={`site-header ${styles.clear}`} ref={headerRef}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Link href="/" className="brand" data-glass-brand aria-label="Aetheria AI home">
        <StarMark className="brand-icon" />
        <span data-brand-name>aetheria</span>
      </Link>
      <div className={styles.menuArea} ref={hoverArea}
        onPointerEnter={() => window.clearTimeout(hoverTimer.current)}
        onPointerLeave={(event) => {
          if (event.pointerType !== "mouse") return;
          window.clearTimeout(hoverTimer.current);
          hoverTimer.current = window.setTimeout(() => {
            if (hoverArea.current?.contains(document.activeElement)) return;
            setMenu((state) => state === "hover" ? "closed" : state);
          }, 150);
        }}
        onBlur={(event) => {
          if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
          setMenu((state) => state === "hover" ? "closed" : state);
        }}
      >
        <button
          className="menu-toggle"
          ref={menuRef}
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onPointerEnter={(event) => {
            if (event.pointerType !== "mouse" || !window.matchMedia("(any-hover: hover)").matches) return;
            setMenu((state) => state === "closed" ? "hover" : state);
          }}
          onClick={() => setMenu((state) => state === "pinned" ? "closed" : "pinned")}
        >
          <span className={styles.menuIcons} aria-hidden="true">
            <Menu />
            <X />
          </span>
        </button>
        <nav
          id="mobile-navigation"
          className={`mobile-nav liquid-glass-menu${open ? " is-open" : ""}`}
          aria-label="Main navigation"
          aria-hidden={!open}
          ref={(element) => { if (element) element.inert = !open; }}
        >
          <div className="liquid-glass-items">
            {dropdownLinks.map((link) => (
              <Link
                href={link.href}
                key={link.href}
                aria-current={router.pathname === link.href ? "page" : undefined}
                onClick={() => setMenu("closed")}
              >
                {link.label}
              </Link>
            ))}
            <Link href={signedIn ? "/dashboard" : "/auth/login"} onClick={() => setMenu("closed")}>
              {signedIn ? "Dashboard" : "Log in"}
            </Link>
            <button type="button" onClick={() => {
              setMenu("closed");
              menuRef.current?.focus();
              notifyGuide({ kind: "guide" });
            }}>Guide</button>
            {motionControl && (
              <button type="button" className="nav-motion-toggle" onClick={motionControl.toggle}>
                {motionControl.paused ? "Resume ambient motion" : "Pause ambient motion"}
              </button>
            )}
            <Link href="/download" aria-current={router.pathname === "/download" ? "page" : undefined} onClick={() => setMenu("closed")}>
              Downloads
            </Link>
            {signedIn && <button type="button" aria-haspopup="dialog" onClick={() => {
              menuRef.current?.focus();
              setMenu("closed");
              signOutDialog.current?.showModal();
            }}>Sign out</button>}
          </div>
        </nav>
      </div>
      <SignOutDialog dialogRef={signOutDialog} />
    </header>
  );
}
