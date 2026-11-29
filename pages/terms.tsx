import Link from "next/link";
import LegalPage, { LegalContact } from "../components/LegalPage";
import styles from "../styles/surface.module.css";

const sections = [
  {
    id: "acceptance",
    title: "Scope and acceptance",
    content: <>
      <p>These terms govern your use of Aetheria AI’s website, desktop and mobile apps, and hosted services, operated by Prajwal Ghadge. By using Aetheria AI, you agree to these terms. If you act for an organization, you must have authority to accept them on its behalf.</p>
      <p>Keep your sign-in details secure and contact us if you suspect unauthorized access. The <Link className={styles.textLink} href="/privacy-policy">Privacy Policy</Link> explains how Aetheria handles your information.</p>
    </>,
  },
  {
    id: "license",
    title: "Software and your content",
    content: <>
      <p>We grant you a limited, non-exclusive, non-transferable right to use the apps and hosted services for personal or internal business purposes under these terms. Source code and components distributed under open-source licenses remain subject to those licenses.</p>
      <p>You retain your rights in the content you submit. You authorize Aetheria to process, store, and transmit it as needed to provide the features you use, including sending relevant content to models, plugins, and destinations involved in your task. Submit only content you are authorized to share. Outputs may be inaccurate, may resemble other outputs, and may include material subject to third-party rights. Review them before using or publishing them.</p>
    </>,
  },
  {
    id: "automation",
    title: "Assistant actions and approvals",
    content: <>
      <p>Depending on your settings and permissions, the assistant can browse sites, run code in a sandbox or selected workspace, read or edit files, interact with your computer or phone, draft or send messages, or publish content through connected services. Some actions can change or disclose data outside Aetheria and may be difficult to undo.</p>
      <p className={styles.legalCallout}>Review requested permissions, files, recipients, and destinations before approving an action. Check important results, keep backups of important work, and supervise runs that can affect other people or systems.</p>
      <p>AI output can be incorrect or incomplete. Use qualified human judgment for consequential decisions involving health, safety, legal rights, or finances.</p>
    </>,
  },
  {
    id: "acceptable-use",
    title: "Acceptable use and connected services",
    content: <>
      <p>Use Aetheria only as authorized by the owners of the accounts, devices, files, and systems involved. Do not use it to break the law, violate privacy or intellectual property rights, send spam, distribute malware, access systems without authorization, or bypass access controls or service limits.</p>
      <p>Third-party services, models, and app stores may impose their own terms, permissions, limits, and charges. You are responsible for following those terms when you connect a service or direct Aetheria to act through it.</p>
    </>,
  },
  {
    id: "billing",
    title: "Plans, billing, and cancellation",
    content: <>
      <p>Plans can have token allowances, usage windows, and feature limits. Check the price, billing interval, and renewal terms shown at checkout before subscribing. Where Razorpay checkout is offered, Razorpay processes the payment. Recurring plans may charge on the schedule you approve until canceled or the subscription ends.</p>
      <p>For help changing or canceling a paid plan, or to ask about a refund, <a className={styles.textLink} href="mailto:aetheria.ai28@gmail.com?subject=Aetheria%20AI%20billing">email Aetheria billing support</a> before your next charge if possible. Include your account email and any payment reference. Cancellation and refunds are subject to the purchase terms and applicable consumer rights. Uninstalling the app or signing out does not cancel a subscription.</p>
    </>,
  },
  {
    id: "service-changes",
    title: "Changes and ending access",
    content: <>
      <p>Features, models, integrations, and usage limits can change with app updates and provider availability. We may restrict or suspend access to address misuse, security threats, or legal requirements. You can stop using Aetheria at any time and use the <Link className={styles.textLink} href="/privacy-policy#account-deletion">account deletion request</Link> to ask us to close your account.</p>
      <p>We will update the date on this page when these terms change and provide any additional notice required by law.</p>
    </>,
  },
  {
    id: "liability",
    title: "Warranties and liability",
    content: <p>To the extent allowed by law, Aetheria is provided as available and without implied warranties. We do not guarantee uninterrupted service, accurate AI output, or successful execution of every action. To the extent allowed by law, we are not liable for indirect or consequential losses resulting from use of the service. Your mandatory consumer rights and any liability that cannot legally be excluded remain in effect.</p>,
  },
  { id: "contact", title: "Legal contact", content: <LegalContact /> },
];

export default function Terms() {
  return (
    <LegalPage
      title="Terms of Service"
      description="Terms for Aetheria AI’s desktop and mobile apps, hosted services, assistant actions, connected plugins, and paid plans."
      version="Last updated November 29, 2026"
      related={{ href: "/privacy-policy", label: "Privacy Policy" }}
      sections={sections}
    />
  );
}
