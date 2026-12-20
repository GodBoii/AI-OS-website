import Image from "next/image";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import SEO from "../components/SEO";
import Layout from "../components/Layout";
import styles from "../styles/surface.module.css";

export default function Contact() {
  return (
    <Layout>
      <SEO
        title="Contact Aetheria AI | Support and Partnerships"
        description="Contact the founder of Aetheria AI for product support, feedback, partnerships, or investor enquiries."
      />
      <div>
        <header className={styles.intro}>
          <h1>Say <em>hello.</em></h1>
          <p>Contact the founder about product support, feedback, partnerships, or investor enquiries.</p>
        </header>
        <div>
          <section aria-labelledby="contact-heading">
            <h2 className="sr-only" id="contact-heading">Get in touch</h2>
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
            <Image src="/Prajwal.jpg" alt="" width={96} height={96} />
            <figcaption><strong>Prajwal Ghadge</strong><span>Founder &amp; developer</span></figcaption>
          </figure>
        </div>
      </div>
    </Layout>
  );
}
