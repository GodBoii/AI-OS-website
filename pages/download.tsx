import Link from "next/link";
import { ChevronDown, Package } from "lucide-react";
import { FaAndroid, FaApple, FaGithub, FaLinux, FaWindows } from "react-icons/fa6";
import SEO from "../components/SEO";
import Layout from "../components/Layout";
import { androidDownload, downloads } from "../lib/downloads";
import styles from "../styles/surface.module.css";

const icons = { Windows: FaWindows, Linux: FaLinux, Android: FaAndroid };

export default function DownloadPage() {
  return (
    <Layout>
      <SEO
        title="Download Aetheria AI for Windows, Linux and Android"
        description="Get the Aetheria AI installer for Windows, the Linux AppImage preview or the Android APK. Check system requirements and macOS availability."
      />
      <div>
        <header className={styles.intro}>
          <h1>Aetheria, <em>on your device.</em></h1>
          <p>Choose an installer for your device or check the status of the macOS app.</p>
        </header>
        <ul className={styles.platforms} aria-label="Downloads by platform">
          {downloads.map((platform) => {
            const Icon = platform.id === "windows" ? icons.Windows : platform.id === "linux" ? icons.Linux : icons.Android;
            return (
              <li key={platform.id}>
                <span className={styles.platformIcon}><Icon aria-hidden="true" /></span>
                <div><h2>{platform.name}</h2><p>{platform.requirement}</p></div>
                <span className={styles.version}><strong>{platform.version}</strong>{platform.format}</span>
                <a href={platform.href} className={styles.action}>Download<span className="sr-only"> for {platform.name}</span> <Package size={16} aria-hidden="true" /></a>
              </li>
            );
          })}
          <li>
            <span className={styles.platformIcon}><FaApple aria-hidden="true" /></span>
            <div><h2>macOS</h2><p>App startup tested on Apple silicon.</p></div>
            <span className={styles.version}>Public download pending Developer ID signing and Apple notarization.</span>
            <span className={styles.platformStatus}>Coming soon</span>
          </li>
        </ul>
        <section className={styles.support} aria-label="Installation help">
          <details>
            <summary>Install on Android <ChevronDown size={20} aria-hidden="true" /></summary>
            <div>
              <p>Download and open the APK. If Android asks, enable “Allow from this source” for your browser or file manager, then return to the installer. Turn the permission off afterward and keep Google Play Protect enabled.</p>
              <p>The universal APK supports all listed architectures. Smaller builds, checksums, and signing fingerprints are available in the <a href={androidDownload.releaseHref}>Android release files</a>.</p>
              <p>If an older installation uses a different signing key, export your data before uninstalling it. Future releases can update this version in place.</p>
            </div>
          </details>
          <nav aria-label="Release information">
            <a className={styles.textLink} href="https://github.com/GodBoii/AI-OS-website/releases">Browse releases <FaGithub size={15} aria-hidden="true" /></a>
            <Link className={styles.textLink} href="/changelog">Follow macOS progress</Link>
            <Link className={styles.textLink} href="/auth/login">Sign in</Link>
          </nav>
        </section>
      </div>
    </Layout>
  );
}
