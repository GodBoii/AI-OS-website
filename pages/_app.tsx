import React, { useEffect, useRef } from "react";
import { AppProps } from "next/app";
import { Outfit, DM_Sans, Instrument_Serif } from "next/font/google";
import "../styles/globals.css";
import "../styles/studio.css";
import "../styles/experience.css";
import "../styles/liquid-glass.css";
import { MotionConfig } from "framer-motion";
import Companion from "../components/experience/Companion";
import CookiePreferences from "../components/CookiePreferences";

const display = Outfit({
  subsets: ["latin"],
  variable: "--font-display",
});
const body = DM_Sans({ subsets: ["latin"], variable: "--font-body" });
const serif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-serif",
  adjustFontFallback: false,
});

function MyApp({ Component, pageProps, router }: AppProps) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let path = window.location.pathname;
    let pendingUrl: string | undefined;
    let fade: Animation | undefined;

    function cancelFade() {
      fade?.cancel();
      fade = undefined;
    }

    function fadeContent(from: number, to: number, duration: number, fill: FillMode) {
      cancelFade();
      if (!motion.matches) return;
      const main = document.getElementById("main-content");
      fade = main?.animate?.([{ opacity: from }, { opacity: to }], {
        duration,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill,
      });
    }

    function start(url: string) {
      if (new URL(url, window.location.href).pathname === path) return;
      pendingUrl = url;
      fadeContent(1, 0.68, 220, "forwards");
    }

    function complete(url: string) {
      const nextPath = new URL(url, window.location.href).pathname;
      if (nextPath === path) return;
      path = nextPath;
      pendingUrl = undefined;
      fadeContent(0.48, 1, 720, "none");
    }

    function fail(_error: unknown, url: string) {
      if (pendingUrl !== url) return;
      pendingUrl = undefined;
      cancelFade();
    }

    router.events.on("routeChangeStart", start);
    router.events.on("routeChangeComplete", complete);
    router.events.on("routeChangeError", fail);
    motion.addEventListener("change", cancelFade);
    return () => {
      cancelFade();
      router.events.off("routeChangeStart", start);
      router.events.off("routeChangeComplete", complete);
      router.events.off("routeChangeError", fail);
      motion.removeEventListener("change", cancelFade);
    };
  }, [router.events]);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const forcedColors = window.matchMedia("(forced-colors: active)");
    let controller: AbortController | null = null;

    function syncGlass() {
      controller?.abort();
      const surface = root.current;
      if (!surface || reducedMotion.matches || forcedColors.matches || !navigator.gpu) return;
      controller = new AbortController();
      const { signal } = controller;
      void import("../lib/liquidGlass")
        .then(({ mountLiquidGlass }) => {
          if (!signal.aborted) return mountLiquidGlass(surface, signal);
        })
        .catch(() => {});
    }

    syncGlass();
    reducedMotion.addEventListener("change", syncGlass);
    forcedColors.addEventListener("change", syncGlass);
    return () => {
      controller?.abort();
      reducedMotion.removeEventListener("change", syncGlass);
      forcedColors.removeEventListener("change", syncGlass);
    };
  }, []);

  return (
    <div
      ref={root}
      className={`${display.variable} ${body.variable} ${serif.variable} site-root`}
    >
      <MotionConfig reducedMotion="user">
        <Component {...pageProps} />
        <Companion />
        <CookiePreferences />
      </MotionConfig>
    </div>
  );
}

export default MyApp;
