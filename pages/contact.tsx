import Image from "next/image";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import SEO from "../components/SEO";
import Layout from "../components/Layout";
import styles from "../styles/surface.module.css";

export default function Contact() {
  return (
    <Layout surface>
      <SEO
        title="Contact Aetheria AI | Support and Partnerships"
        description="Contact the founder of Aetheria AI for product support, feedback, partnerships, or investor enquiries."
      />
      <div className={`${styles.page} ${styles.contactPage}`}>
        <header className={`${styles.intro} ${styles.contactIntro}`}>
          <h1>Say <em>hello.</em></h1>
          <p>Contact the founder about product support, feedback, partnerships, or investor enquiries.</p>
          <svg className={styles.contactArtwork} viewBox="0 0 240 180" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="contact-envelope" x1="42" x2="196" y1="38" y2="140" gradientUnits="userSpaceOnUse">
                <stop stopColor="#554179" />
                <stop offset="1" stopColor="#1d1931" />
              </linearGradient>
              <linearGradient id="contact-edge" x1="42" x2="196" y1="38" y2="140" gradientUnits="userSpaceOnUse">
                <stop stopColor="#e9dbff" />
                <stop offset="1" stopColor="#79639c" />
              </linearGradient>
            </defs>
            <g transform="rotate(-10 120 90)">
              <rect x="42" y="43" width="154" height="101" rx="15" fill="url(#contact-envelope)" stroke="url(#contact-edge)" strokeWidth="2" />
              <path d="M45 135 95 91m47 0 51 44" stroke="#a190c4" strokeOpacity=".56" strokeWidth="2" />
              <path d="m45 52 62 51a19 19 0 0 0 24 0l62-51" stroke="url(#contact-edge)" strokeWidth="2" strokeLinecap="round" />
              <circle cx="119" cy="102" r="18" fill="#2c2245" stroke="#c6afe9" strokeWidth="1.5" />
              <path d="M119 90c-.8 8-4 11.2-12 12 8 .8 11.2 4 12 12 .8-8 4-11.2 12-12-8-.8-11.2-4-12-12Z" fill="#eee1ff" />
            </g>
            <path d="M211 41v16m-8-8h16M29 113v12m-6-6h12" stroke="#cfb9f6" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="218" cy="76" r="2" fill="#a28acb" />
          </svg>
        </header>
        <div className={styles.contactGrid}>
          <section aria-labelledby="contact-heading">
            <h2 id="contact-heading" className={styles.sectionTitle}>Get in touch</h2>
            <div className={styles.contactMethods}>
              <a href="mailto:aetheria.ai28@gmail.com">
                <Mail aria-hidden="true" />
                <span><small>Email</small><strong>aetheria.ai28@gmail.com</strong></span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
              <a href="tel:9619039912">
                <Phone aria-hidden="true" />
                <span><small>Phone</small><strong>96190 39912</strong></span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            </div>
          </section>
          <figure className={styles.contactFounder}>
            <Image src="/Prajwal.jpg" alt="" width={72} height={72} />
            <figcaption><strong>Prajwal Ghadge</strong><span>Founder &amp; developer</span></figcaption>
          </figure>
        </div>
      </div>
    </Layout>
  );
}
