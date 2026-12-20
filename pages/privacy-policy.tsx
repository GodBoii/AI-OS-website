import { Cloud, Smartphone } from "lucide-react";
import { COOKIE_SETTINGS_EVENT } from "../components/CookiePreferences";
import LegalPage, { LegalContact } from "../components/LegalPage";
import styles from "../styles/surface.module.css";

const sections = [
  {
    id: "data-sovereignty",
    title: "Scope and processing",
    content: <>
      <figure className="privacy-flow">
        <div><Smartphone /> Offline model <strong>On device</strong></div>
        <div><Cloud /> Cloud features <strong>May send data</strong></div>
      </figure>
      <p>This policy explains how Prajwal Ghadge operates Aetheria AI and handles personal data across the website, desktop and mobile apps, and hosted services. Features and permissions vary by platform, version, and settings.</p>
      <p className={styles.legalCallout}>Offline inference runs on your device when you select a supported downloaded model. Cloud chat, screen analysis, connected plugins, and cloud workspaces can send the information needed for the feature to Aetheria and its providers.</p>
    </>,
  },
  {
    id: "data-collection",
    title: "Information we process",
    content: <ul>
      <li><strong>Account and support.</strong> Email, account ID, profile details, sign-in and session information, and messages you send to support. Supabase handles authentication, including email and Google sign-in where offered.</li>
      <li><strong>Chats and files.</strong> Prompts, replies, conversation history, saved memories, tool activity, and the files, images, audio, or video you submit. Saved content can include generated artifacts, workspace archives, and files uploaded to the cloud File Vault. We use this information to respond, run tasks, maintain context, and provide access to saved work.</li>
      <li><strong>Usage, billing, and diagnostics.</strong> Account-linked token counts, plan and quota information, timestamps, and sometimes conversation or message IDs. We use these records for usage reporting, limits, and billing. Where Razorpay checkout is offered, Razorpay processes payment details and Aetheria receives transaction and subscription identifiers and status. Service logs can include request or connection details and errors used for security, reliability, and troubleshooting.</li>
      <li><strong>Notifications.</strong> If enabled on a supported device, we process a device registration token, platform information, and notification details to deliver updates such as task completion.</li>
    </ul>,
  },
  {
    id: "device-access",
    title: "Desktop and mobile permissions",
    content: <>
      <p><strong>Desktop.</strong> If you enable computer access, the assistant can capture screenshots, inspect windows and on-screen text, read the clipboard, and interact with apps through keyboard and mouse input. Screenshots, extracted text, and tool results can be sent to Aetheria’s servers and relevant model providers to complete the task. Local workspace features can read or edit files in a folder you select. When a cloud agent uses that workspace, selected file contents and command results can be sent to the service. Uploads, transfers, and deployments can create copies outside the device.</p>
      <p><strong>Mobile.</strong> Camera and file or media selection let you attach content. On Android, the optional accessibility service can capture screenshots and inspect or interact with on-screen controls for screen analysis and supported assistant actions. A mobile screenshot selected or captured for Mindspace analysis is uploaded for processing and may be saved in your analysis history. Device actions may also use location for requested route estimates, open or create calendar events or alarms, or adjust device settings on supported platforms. Supported versions save assistant notes and Mindspace history on the device and can use device biometric authentication to unlock Files or Notes.</p>
      <p>Voice input uses the microphone and can use a system speech service or hosted transcription, depending on the platform and mode. You can manage permissions in your operating system settings and turn off computer access in Aetheria’s desktop settings. Review what is visible before sharing a screen or enabling an action that can read it.</p>
    </>,
  },
  {
    id: "integrations",
    title: "Connected plugins and Google data",
    content: <>
      <p>When you connect a plugin, Aetheria or an integration provider such as Composio can process authorization tokens and account identifiers. Within the permissions you grant, the assistant can read or change relevant content to complete your requests. This can include Gmail messages and drafts, Google Drive files, Google Sheets data, GitHub repositories, or content in connected messaging and social services. Relevant content and tool results can be passed to the model handling the task and saved in the conversation or its outputs.</p>
      <p>We use information received from Google APIs to provide the Google features you authorize. Our use and transfer of that information will comply with the Limited Use requirements. <a className={styles.textLink} href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</a></p>
      <p>You can disconnect a plugin in Aetheria’s Account settings and revoke access through the connected provider. Copies already saved in chats, workspaces, or another service are managed separately. <a className={styles.textLink} href="https://myaccount.google.com/connections">Manage Google connections</a></p>
    </>,
  },
  {
    id: "sharing",
    title: "Who receives data",
    content: <p>Depending on the features you use, recipients can include Supabase for authentication, databases, and file storage, Convex for usage and subscription records, model and transcription providers such as OpenRouter and Groq, cloud hosting and sandbox providers, Firebase for supported push notifications, Razorpay for payments, and the services you connect or publish to. A cloud browser, search, or deployment task can send relevant information to its destination sites and services. Providers may process data in other countries. We may also disclose information as required by law or to protect the service, its users, or others.</p>,
  },
  {
    id: "account-deletion",
    title: "Retention and account deletion",
    content: <>
      <p>Saved chats, memories, and cloud files can remain available until removed. Temporary run and sandbox data can expire separately. We may retain records as needed for billing, security, dispute resolution, or legal obligations. Local files, exported copies, and content sent to connected services may remain at those destinations.</p>
      <p>Use the available delete controls to remove individual chats, memories, or files. To request deletion of your Aetheria AI account and associated personal data, <a className={styles.textLink} href="mailto:aetheria.ai28@gmail.com?subject=Aetheria%20AI%20account%20deletion">email Aetheria AI</a> from your account email address or tell us which email address you use to sign in. We may need to verify your identity. If you have an active subscription, ask us to confirm cancellation before closing the account.</p>
      <p>You can also contact us to request access to or correction of your personal data, or to ask about other privacy rights available where you live.</p>
    </>,
  },
  {
    id: "cookies",
    title: "Cookies and website performance",
    content: <>
      <p>Essential storage supports sign-in and saves your cookie choice for up to 180 days.</p>
      <p>If you opt in, Google Analytics uses cookies to count visits to the homepage, Downloads, and Pricing with the same measurement ID as the Aetheria web app. Vercel Speed Insights measures a sample of page-load and responsiveness metrics on the homepage, Downloads, and Pricing. You can change your choice below or through Cookie settings in the footer.</p>
      <button type="button" className={styles.textLink} onClick={(event) => {
        event.currentTarget.focus();
        window.dispatchEvent(new Event(COOKIE_SETTINGS_EVENT));
      }}>Open cookie settings</button>
    </>,
  },
  { id: "contact", title: "Privacy contact", content: <LegalContact /> },
];

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy Policy"
      description="How Aetheria AI handles data across its website, desktop and mobile apps, cloud services, and connected plugins."
      version="Last updated November 29, 2026"
      related={{ href: "/terms", label: "Terms of Service" }}
      sections={sections}
    />
  );
}
