import Link from "next/link";
import { Code2, FolderOpen, LockKeyhole, Monitor, Plug } from "lucide-react";
import { PluginMarquee } from "../PluginCatalog";
import styles from "../../styles/product-showcase.module.css";

export default function ProductShowcase({ paused }: { paused: boolean }) {
  return (
    <section className={styles.showcase} aria-labelledby="product-showcase-title">
      <h2 id="product-showcase-title">What you <em>can do</em></h2>
      <p className={styles.description}>
        Search your inbox, make changes in a GitHub repo, or let Aetheria handle a task on your computer.
      </p>

      <div className={styles.tiles}>
        <PluginMarquee paused={paused} />

        <article className={`${styles.tile} ${styles.conversation}`}>
          <div className={styles.copy}>
            <h3>Find emails and files in one conversation</h3>
          </div>

          <figure className={styles.conversationPreview}>
            <img
              src="/drive-mail.png"
              alt="Aetheria answering one request with recent Gmail messages and Google Drive files."
              width={1920}
              height={1080}
              loading="lazy"
              decoding="async"
            />
          </figure>
        </article>

        <article className={`${styles.tile} ${styles.integrations}`}>
          <div className={styles.copy}>
            <h3>Connect your apps</h3>
            <Link className={styles.integrationLink} href="/for-you" data-glass-control>
              <Plug size={17} aria-hidden="true" /> Explore integrations
            </Link>
          </div>
          <figure className={styles.appPreview}>
            <img
              src="/plugins.jpg"
              alt="Aetheria’s Plugins screen showing account connections for GitHub, Google, WhatsApp, Facebook, Instagram, YouTube, Vercel, and Supabase."
              width={722}
              height={1600}
              loading="lazy"
              decoding="async"
            />
          </figure>
        </article>

        <article className={`${styles.tile} ${styles.code}`}>
          <div className={styles.copy}>
            <Code2 size={22} aria-hidden="true" />
            <h3>Work in your GitHub repo</h3>
          </div>
          <figure className={styles.appPreview}>
            <img
              src="/github.png"
              alt="Aetheria’s GitHub workspace showing the current branch, changed files, and controls to commit and push."
              width={382}
              height={435}
              loading="lazy"
              decoding="async"
            />
          </figure>
        </article>

        <article className={`${styles.tile} ${styles.computer}`}>
          <div className={styles.copy}>
            <Monitor size={22} aria-hidden="true" />
            <h3>Approve desktop tasks</h3>
          </div>
          <figure className={styles.miniScreen}>
            <figcaption><LockKeyhole size={15} aria-hidden="true" /> Permission required</figcaption>
            <div className={styles.permission}>
              <span>Folder scope</span>
              <span><FolderOpen size={14} aria-hidden="true" /> Launch assets</span>
            </div>
          </figure>
        </article>
      </div>
    </section>
  );
}
