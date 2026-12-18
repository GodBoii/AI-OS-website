import { useId, useState, type RefObject } from "react";
import Link from "next/link";
import { LogOut } from "lucide-react";
import styles from "../styles/surface.module.css";

type State = "confirm" | "pending" | "complete" | "error";

export default function SignOutDialog({ dialogRef }: { dialogRef: RefObject<HTMLDialogElement> }) {
  const titleId = useId();
  const descriptionId = useId();
  const [state, setState] = useState<State>("confirm");
  const pending = state === "pending";
  const complete = state === "complete";

  async function confirmSignOut() {
    if (pending) return;
    setState("pending");
    try {
      const { signOutCurrentSession } = await import("../lib/supabaseClient");
      await signOutCurrentSession();
      setState("complete");
    } catch {
      setState("error");
    }
  }

  function close() {
    if (complete) document.getElementById("main-content")?.focus();
    setState("confirm");
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.signOutDialog}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => { if (pending) event.preventDefault(); }}
      onClose={close}
    >
      {complete ? (
        <h2 id={titleId} tabIndex={-1} ref={(heading) => heading?.focus()}>You’re signed out</h2>
      ) : (
        <h2 id={titleId}>Sign out?</h2>
      )}
      <p id={descriptionId}>You’ll need to log in again to open your dashboard.</p>
      {state === "error" && <p role="alert">Could not sign out. Try again.</p>}
      <div className={styles.signOutActions}>
        <button type="button" className={styles.textLink} disabled={pending} onClick={() => dialogRef.current?.close()}>
          {complete ? "Close" : "Cancel"}
        </button>
        {complete ? (
          <Link href="/auth/login" className={styles.action} data-glass-control>Log in</Link>
        ) : (
          <button type="button" className={styles.action} aria-disabled={pending} onClick={() => void confirmSignOut()}>
            {pending ? "Signing out…" : "Sign out"} <LogOut size={16} aria-hidden="true" />
          </button>
        )}
      </div>
    </dialog>
  );
}
