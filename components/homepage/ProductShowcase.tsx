import Image from "next/image";
import Link from "next/link";
import { Code2, FileText, FolderOpen, GitBranch, LockKeyhole, Mail, Monitor, Plug } from "lucide-react";
import { PluginMarquee } from "../PluginCatalog";
import StarMark from "../experience/StarMark";
import styles from "../../styles/product-showcase.module.css";

export default function ProductShowcase({ paused }: { paused: boolean }) {
  return (
    <section className={styles.showcase} aria-labelledby="product-showcase-title">
      <h2 id="product-showcase-title">What you <em>can do</em></h2>

      <div className={styles.tiles}>
        <PluginMarquee paused={paused} />

        <article className={`${styles.tile} ${styles.conversation}`}>
          <div className={styles.copy}>
            <h3>Draft replies from email and files</h3>
          </div>

          <figure className={styles.window}>
            <figcaption className={styles.windowBar}>
              <StarMark />
              <span>Example conversation</span>
            </figcaption>
            <div className={styles.windowBody}>
              <div className={styles.sources}>
                <span>Connected context</span>
                <ul>
                  <li><Mail size={15} aria-hidden="true" /> Gmail</li>
                  <li><FolderOpen size={15} aria-hidden="true" /> Google Drive</li>
                </ul>
              </div>
              <div className={styles.messages}>
                <p className={styles.prompt}>Draft a follow-up from the email thread and the launch checklist.</p>
                <div className={styles.reply}>
                  <StarMark />
                  <div>
                    <p>I’ve drafted the update. The release is ready for internal review, with final screenshots still pending.</p>
                    <span className={styles.file}><FileText size={15} aria-hidden="true" /> Launch follow-up draft</span>
                  </div>
                </div>
              </div>
            </div>
          </figure>
        </article>

        <article className={`${styles.tile} ${styles.integrations}`}>
          <div className={styles.copy}>
            <h3>Connect your apps</h3>
            <Link className={styles.integrationLink} href="/for-you" data-glass-control>
              <Plug size={17} aria-hidden="true" /> Explore integrations
            </Link>
          </div>
          <figure className={styles.pluginsPreview}>
            <Image
              src="/plugins.jpg"
              alt="Aetheria’s Plugins screen showing account connections for GitHub, Google, WhatsApp, Facebook, Instagram, YouTube, Vercel, and Supabase."
              width={722}
              height={1600}
              unoptimized
            />
          </figure>
        </article>

        <article className={`${styles.tile} ${styles.code}`}>
          <div className={styles.copy}>
            <Code2 size={22} aria-hidden="true" />
            <h3>Work in your GitHub repo</h3>
          </div>
          <figure className={styles.miniScreen}>
            <figcaption><GitBranch size={15} aria-hidden="true" /> GitHub repository</figcaption>
            <div className={styles.repository}>
              <span><FolderOpen size={14} aria-hidden="true" /> launch-site</span>
              <span><FileText size={14} aria-hidden="true" /> README.md</span>
            </div>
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
