import type { ReactNode } from "react";
import Layout from "./Layout";

export default function AuthFrame({ children, mode }: {
  children: ReactNode;
  mode: "login" | "signup" | "session" | "recovery";
}) {
  return <Layout><div className="account" data-mode={mode}>{children}</div></Layout>;
}
