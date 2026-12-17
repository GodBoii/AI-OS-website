import Link from "next/link";
import { Package } from "lucide-react";
import { FaGithub, FaInstagram, FaThreads, FaXTwitter, FaYoutube } from "react-icons/fa6";
import StarMark from "../experience/StarMark";
import { COOKIE_SETTINGS_EVENT } from "../CookiePreferences";
import styles from "../../styles/surface.module.css";

const socialLinks = [
  { name: "GitHub", href: "https://github.com/GodBoii/AI-OS-website", Icon: FaGithub },
  { name: "YouTube", href: "https://youtube.com/@aetheriaai.007", Icon: FaYoutube },
  { name: "X", href: "https://x.com/Aetheria__ai", Icon: FaXTwitter },
  { name: "Instagram", href: "https://www.instagram.com/aetheria._.ai/", Icon: FaInstagram },
  { name: "Threads", href: "https://www.threads.com/@aetheria._.ai", Icon: FaThreads },
];

const footerGroups = [
  {
    title: "Home sections",
    links: [
      { href: "/", label: "Home" },
      { href: "/#workspaces", label: "Chat, files, and tools" },
      { href: "/#result-story-title", label: "Review your results" },
      { href: "/#product-showcase-title", label: "What you can do" },
      { href: "/#get-started", label: "Download Aetheria" },
    ],
  },
  {
    title: "Pages",
    links: [
      { href: "/why-aetheria", label: "Why Aetheria" },
      { href: "/why-aetheria#compare", label: "Compare AI workspaces" },
      { href: "/for-you", label: "Plugins" },
      { href: "/download", label: "Downloads" },
      { href: "/pricing", label: "Pricing" },
      { href: "/changelog", label: "Changelog" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/dashboard", label: "Dashboard" },
      { href: "/auth/login", label: "Log in" },
      { href: "/auth/signup", label: "Sign up" },
      { href: "/auth/forgot-password", label: "Forgot password" },
    ],
  },
];

export default function Footer({ compact = false }: { compact?: boolean }) {
  return (
    <footer className={`exp-footer${compact ? " " + styles.footer : ""}`}>
      {!compact && <div className="exp-footer-call exp-container">
        <span className="exp-kicker">Got something in mind?</span>
        <Link href="/download" className="footer-main-link">
          <span>
            Over to <em>you.</em>
          </span>
          <span className="footer-go">
            <Package aria-hidden="true" />
          </span>
        </Link>
        <p>Give it a workspace.</p>
      </div>}
      <div className="exp-footer-nav exp-container">
        <Link href="/" className="footer-new-brand">
          <StarMark />
          aetheria
        </Link>
        <nav className="exp-footer-social" aria-label="Social media">
          {socialLinks.map(({ name, href, Icon }) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name}>
              <Icon size={19} aria-hidden="true" />
            </a>
          ))}
        </nav>
      </div>
      <nav className={`exp-container ${styles.footerDirectory}`} aria-label="Footer navigation">
        {footerGroups.map(({ title, links }) => (
          <div key={title}>
            <h2>{title}</h2>
            <ul>
              {links.map(({ href, label }) => (
                <li key={href}><Link href={href}>{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="exp-footer-legal exp-container">
        <span>© {new Date().getFullYear()} Aetheria AI</span>
        {!compact && <span className="exp-footer-tagline">Human direction. A little mechanical help.</span>}
        <span className="exp-footer-credit">
          Inspired by{" "}
          <a
            href="https://www.instagram.com/7frames_aryan/#"
            target="_blank"
            rel="noopener noreferrer"
          >
            7frames_aryan
          </a>
        </span>
        <div>
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/terms">Terms of Service</Link>
          <button type="button" onClick={(event) => {
            event.currentTarget.focus();
            window.dispatchEvent(new Event(COOKIE_SETTINGS_EVENT));
          }}>Cookie settings</button>
        </div>
      </div>
    </footer>
  );
}
