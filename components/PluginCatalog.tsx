import { useId, useRef } from "react";
import { useInView } from "framer-motion";
import { AppWindow, Code2, FolderLock, Image, Monitor, Presentation, Video } from "lucide-react";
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
  const inView = useInView(marquee, { amount: 0.2 });

  return (
    <div className={styles.plugins}>
      <ul className={`${styles.pluginList} ${styles.marqueeList}`} role="list" aria-label="Aetheria apps and integrations">
        {plugins.map(({ name, icon: Icon, color }) => (
          <li key={name}>
            <Icon size={18} color={color} aria-hidden="true" />
            {name}
          </li>
        ))}
      </ul>
      <div className={styles.marquee} ref={marquee} data-running={inView && !paused} aria-hidden="true">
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
    </div>
  );
}

export default function PluginCatalog() {
  const titleId = useId();

  return (
    <section className={catalog.section} id="plugin-catalog" aria-labelledby={titleId}>
      <div className={catalog.sectionHeading}>
        <h2 id={titleId}>Browse <em>plugins.</em></h2>
        <p>Explore the tools built into Aetheria and the apps you can connect.</p>
      </div>
      <div className={catalog.catalogGroups}>
        {pluginGroups.map(({ title, plugins }) => (
          <div className={catalog.catalogGroup} key={title}>
            <h3>{title}</h3>
            <ul className={catalog.catalogList} role="list" aria-label={title}>
              {plugins.map(({ name, icon: Icon, color }) => (
                <li key={name}>
                  <span className={catalog.pluginIcon}><Icon size={18} color={color} aria-hidden="true" /></span>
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
