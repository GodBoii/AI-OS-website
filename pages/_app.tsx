import React, { useEffect, useRef } from "react";
import { AppProps } from "next/app";
import {
  Bagel_Fat_One,
  Outfit,
  DM_Sans,
  Instrument_Serif,
} from "next/font/google";
import "../styles/globals.css";
import "../styles/studio.css";
import "../styles/experience.css";
import "../styles/liquid-glass.css";
import "../styles/jelly.css";
import "../styles/jelly-motion.css";
import { MotionConfig } from "framer-motion";
import Companion from "../components/experience/Companion";
import CookiePreferences from "../components/CookiePreferences";

const bubble = Bagel_Fat_One({
  subsets: ["latin"],
  weight: "400",
  adjustFontFallback: false,
  variable: "--bubble",
});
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
  const glassEnabled = router.pathname !== "/";

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let path = window.location.pathname;
    let fade: Animation | undefined;

    function cancelFade() {
      fade?.cancel();
      fade = undefined;
    }

    function complete(url: string) {
      const nextPath = new URL(url, window.location.href).pathname;
      if (nextPath === path) return;
      path = nextPath;
      cancelFade();
      if (!motion.matches) return;
      const main = document.getElementById("main-content");
      fade = main?.animate?.([{ opacity: 0.64 }, {}], {
        duration: 800,
        easing: "cubic-bezier(0.25, 0.65, 0.35, 1)",
      });
    }

    router.events.on("routeChangeComplete", complete);
    motion.addEventListener("change", cancelFade);
    return () => {
      cancelFade();
      router.events.off("routeChangeComplete", complete);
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
      if (
        !surface ||
        !glassEnabled ||
        reducedMotion.matches ||
        forcedColors.matches ||
        !navigator.gpu
      )
        return;
      controller = new AbortController();
      const { signal } = controller;
      // Keep startup GPU work out of hydration and share the device across
      // interior routes. Glass listeners are delegated to the persistent root.
      const frame = requestAnimationFrame(() => {
        const task = window.setTimeout(() => {
          void import("../lib/liquidGlass")
            .then(({ mountLiquidGlass }) => {
              if (!signal.aborted) return mountLiquidGlass(surface, signal);
            })
            .catch((error) => console.warn("Using CSS glass", error));
        }, 0);
        signal.addEventListener("abort", () => clearTimeout(task), { once: true });
      });
      signal.addEventListener("abort", () => cancelAnimationFrame(frame), { once: true });
    }

    syncGlass();
    reducedMotion.addEventListener("change", syncGlass);
    forcedColors.addEventListener("change", syncGlass);
    return () => {
      controller?.abort();
      reducedMotion.removeEventListener("change", syncGlass);
      forcedColors.removeEventListener("change", syncGlass);
    };
  }, [glassEnabled]);

  return (
    <div
      ref={root}
      className={`${bubble.variable} ${display.variable} ${body.variable} ${serif.variable} site-root`}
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
