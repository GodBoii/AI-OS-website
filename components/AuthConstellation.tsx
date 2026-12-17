import { useEffect, useRef } from "react";
import { star } from "./homepage/roles";
import JellyFallback from "./homepage/JellyFallback";
import styles from "../styles/surface.module.css";

export default function AuthConstellation() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const art = canvas.current;
    if (!art) return;
    let disposed = false;
    let stop: (() => void) | undefined;
    void import("./homepage/jellyInput")
      .then(({ mountJelly }) => {
        if (!disposed)
          stop = mountJelly(art, {
            role: star,
            paused: true,
            pulse: 0,
            split: false,
          });
      })
      .catch((error) => console.warn("Using the static Aetheria mark", error));
    return () => {
      disposed = true;
      stop?.();
    };
  }, []);
  return (
    <div className={styles.authStage} aria-hidden="true">
      <div className={styles.authMark}>
        <canvas width="600" height="600" ref={canvas} />
        <JellyFallback role={star} />
      </div>
    </div>
  );
}
