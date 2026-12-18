import { dropIcons } from "../lib/iconGravity";
import { Orbit, RotateCcw } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import {
  AppWindow,
  Code2,
  FolderLock,
  Image,
  Monitor,
  Presentation,
  Video,
} from "lucide-react";
import { FaLinkedinIn } from "react-icons/fa";
import {
  SiDiscord,
  SiDuckduckgo,
  SiFacebook,
  SiGithub,
  SiGmail,
  SiGoogledrive,
  SiGooglesheets,
  SiInstagram,
  SiReddit,
  SiSlack,
  SiSupabase,
  SiVercel,
  SiWhatsapp,
  SiX,
  SiYoutube,
} from "react-icons/si";
import styles from "../styles/product-showcase.module.css";
import catalog from "../styles/for-you.module.css";

// Keep the catalog aligned with the AI-OS desktop app's Plugins panel and built-in capabilities.
const pluginGroups = [
  {
    title: "Built into Aetheria",
    plugins: [
      { name: "PowerPoint", icon: Presentation, color: "#ff9a79" },
      { name: "Browser", icon: AppWindow, color: "#a7cbff" },
      { name: "Computer", icon: Monitor, color: "#a7cbff" },
      { name: "DuckDuckGo", icon: SiDuckduckgo, color: "#ff9c76" },
      { name: "Coding Workspace", icon: Code2, color: "#dbbaff" },
      { name: "File Vault", icon: FolderLock, color: "#dbbaff" },
      { name: "Image Generation", icon: Image, color: "#f9b8e3" },
      { name: "Video Generation", icon: Video, color: "#f9b8e3" },
    ],
  },
  {
    title: "Third-party plugins",
    plugins: [
      { name: "GitHub", icon: SiGithub, color: "#faf7ff" },
      { name: "Gmail", icon: SiGmail, color: "#ff695c" },
      { name: "Google Drive", icon: SiGoogledrive, color: "#ffc959" },
      { name: "Google Sheets", icon: SiGooglesheets, color: "#48d898" },
      { name: "Vercel", icon: SiVercel, color: "#faf7ff" },
      { name: "Supabase", icon: SiSupabase, color: "#69eba4" },
      { name: "Slack", icon: SiSlack, color: "#ef9bdc" },
      { name: "Discord", icon: SiDiscord, color: "#a5a5ff" },
      { name: "WhatsApp Business", icon: SiWhatsapp, color: "#67e88c" },
      { name: "Facebook", icon: SiFacebook, color: "#82b6ff" },
      { name: "Instagram", icon: SiInstagram, color: "#ff94c5" },
      { name: "YouTube", icon: SiYoutube, color: "#ff695c" },
      { name: "X (Twitter)", icon: SiX, color: "#faf7ff" },
      { name: "Reddit", icon: SiReddit, color: "#ff986f" },
      { name: "LinkedIn", icon: FaLinkedinIn, color: "#82b6ff" },
    ],
  },
];

const plugins = pluginGroups.flatMap((group) => group.plugins);
const marqueeRows = [0, 1, 2, 3].map((offset) => ({
  offset,
  items: plugins.filter((_, index) => index % 4 === offset),
}));

export function PluginMarquee({ paused }: { paused: boolean }) {
  const marquee = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!marquee.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.intersectionRatio >= 0.2),
      { threshold: 0.2 },
    );
    observer.observe(marquee.current);
    return () => observer.disconnect();
  }, []);
  const arena = useRef<HTMLDivElement>(null);
  const [dropped, setDropped] = useState(false);
  useEffect(() => {
    const box = arena.current;
    if (!box || !dropped || paused || !inView) return;
    const motion = matchMedia("(prefers-reduced-motion:reduce)");
    let cleanup: (() => void) | undefined;
    const reset = () => {
      cleanup?.();
      if (!motion.matches && box.clientHeight && box.clientWidth)
        cleanup = dropIcons(box);
    };
    const size = new ResizeObserver(reset);
    size.observe(box);
    motion.addEventListener("change", reset);
    return () => {
      size.disconnect();
      motion.removeEventListener("change", reset);
      cleanup?.();
    };
  }, [dropped, paused, inView]);

  return (
    <div className={styles.plugins} data-dropped={dropped}>
      <ul
        className={`${styles.pluginList} ${styles.marqueeList}`}
        role="list"
        aria-label="Aetheria apps and integrations"
      >
        {plugins.map(({ name, icon: Icon, color }) => (
          <li key={name}>
            <Icon size={18} color={color} aria-hidden="true" />
            {name}
          </li>
        ))}
      </ul>
      <div
        className={styles.marquee}
        ref={marquee}
        data-running={inView && !paused && !dropped}
        aria-hidden="true"
      >
        {marqueeRows.map(({ offset, items }) => (
          <div className={styles.marqueeTrack} key={offset}>
            {[0, 1].map((copy) => (
              <div className={styles.marqueeGroup} key={copy}>
                {items.map(({ name, icon: Icon, color }) => (
                  <span key={name}>
                    <Icon size={24} color={color} />
                    {name}
                  </span>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
      {dropped && (
        <div className={styles.arena} ref={arena} aria-hidden="true">
          {plugins.map(({ name, color, icon: Icon }) => (
            <span key={name} title={name} data-icon style={{ color }}>
              <Icon />
            </span>
          ))}
        </div>
      )}
      <button
        type="button"
        className={styles.gravity}
        disabled={paused && !dropped}
        onClick={() => setDropped(!dropped)}
      >
        {dropped ? (
          <>
            <RotateCcw size={16} />
            Restore rows
          </>
        ) : (
          <>
            <Orbit size={16} />
            Drop the icons
          </>
        )}
      </button>
    </div>
  );
}

export default function PluginCatalog() {
  const titleId = useId();

  return (
    <section
      className={catalog.section}
      id="plugin-catalog"
      aria-labelledby={titleId}
    >
      <div className={catalog.sectionHeading}>
        <h2 id={titleId}>
          Browse <em>plugins.</em>
        </h2>
        <p>
          Explore the tools built into Aetheria and the apps you can connect.
        </p>
      </div>
      <div className={catalog.catalogGroups}>
        {pluginGroups.map(({ title, plugins }) => (
          <div className={catalog.catalogGroup} key={title}>
            <h3>{title}</h3>
            <ul className={catalog.catalogList} role="list" aria-label={title}>
              {plugins.map(({ name, icon: Icon, color }) => (
                <li key={name}>
                  <span className={catalog.pluginIcon}>
                    <Icon size={18} color={color} aria-hidden="true" />
                  </span>
                  <span>{name}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
