import Link from "next/link";
import LegalPage, { LegalContact } from "../components/LegalPage";
import styles from "../styles/surface.module.css";

// REVIEW ONLY: Confirm seller, disclosures, refunds and the terms-version rollout before deployment.
const sections = [
  {
    id: "acceptance",
    title: "Who these terms are between",
    content: <>
      <p>These terms are between you and Prajwal Ghadge, who operates Aetheria AI (“Aetheria”, “we” or “us”). They cover our websites, web workspace, desktop and mobile apps, and hosted features. When you accept these terms, you agree to them for the services you use. If you do not agree, do not use those services. Our <Link className={styles.textLink} href="/privacy-policy">Privacy Policy</Link> explains what information we process and how you can exercise your privacy choices.</p>
      <p>You must be legally able to enter this agreement. If you accept for an organization, you must be authorized to bind it; “you” then includes that organization. Keep your sign-in details secure. Contact us if someone else gains access to your account.</p>
    </>,
  },
  {
    id: "license",
    title: "The software, your work and AI outputs",
    content: <>
      <p>You may install and use Aetheria for personal use or for your organization’s internal work while you comply with these terms. This permission is non-exclusive and non-transferable. We and our licensors retain our rights in the service. Separate licenses accompanying an open-source component or downloaded model govern that component or model; these terms do not take those rights away.</p>
      <p>Your prompts, files, code, recordings and connected-account content remain yours or their original owners’. You give us permission to handle that material to provide the features you request. For example, summarizing a file in cloud chat can require sending its contents to a model provider; publishing a site sends files to the selected host. Only provide material you have the right to use and disclose. This permission is not a transfer of ownership.</p>
      <p>You may use the outputs you receive, subject to applicable law, other people’s rights and any licenses that apply to material in the output. We do not promise that an output is unique, copyrightable, accurate or free of third-party rights. Check facts, licenses and permissions before publishing. Review and test generated code before giving it access to real data. Aetheria is not a substitute for qualified medical, legal, financial or other professional advice, or an emergency service.</p>
    </>,
  },
  {
    id: "automation",
    title: "What an assistant can see and do",
    content: <>
      <p>A chat response and a tool action are different. Depending on the tools you enable, Aetheria can send a message, change a file, run a command or publish a website. Those actions may affect real accounts, recipients and devices. Give it access only to resources you control or are authorized to use. Review the destination, recipients, files and requested permissions; keep a backup before allowing changes you cannot easily undo.</p>
      <p>A folder being on your device does not by itself keep its contents offline. A supported downloaded model can run inference on the device, but using a cloud workspace, screen analysis, transcription or a connected tool may send relevant data off the device. Desktop computer access can expose visible windows, screen text and clipboard content. On supported Android devices, optional accessibility access can inspect the screen and interact with controls; a screenshot sent for Mindspace analysis can leave the device. Close unrelated sensitive content before you start.</p>
      <p>If you schedule a cloud task, it may run when the app is closed. Check its schedule, enabled tools and destination. To prevent future actions, stop the schedule and withdraw unnecessary permissions in Aetheria, the connected service or your device settings, as appropriate. Stopping a run, revoking access or deleting a conversation does not recall a message, undo a completed deployment or erase copies already sent elsewhere.</p>
    </>,
  },
  {
    id: "acceptable-use",
    title: "Connected services and acceptable use",
    content: <>
      <p>Only connect accounts you are entitled to use. Third-party services can have their own licenses, account rules, fees and usage limits. Review them before directing Aetheria to work there. When you no longer need an integration, disconnect it in Aetheria and review or revoke access at the provider as well.</p>
      <p>Do not use Aetheria to break the law; obtain unauthorized access; bypass security or usage controls; distribute malware or spam; infringe intellectual property; or record, impersonate, track or expose people without the necessary rights or consent. Do not use generated media to deceive people about who said or did something. Preserve required AI labels and provenance notices. Do not use the service to create or distribute exploitative material involving children or non-consensual intimate imagery. Report abuse or a rights complaint using the contact details below; identify the affected material or URL without resending harmful content.</p>
    </>,
  },
  {
    id: "billing",
    title: "Plans, payments and renewal",
    content: <>
      <p>Check the <Link className={styles.textLink} href="/pricing">pricing page</Link> and the purchase screen for the price, currency, billing period and usage allowance before you pay. An allowance refresh is not necessarily a charge: Core refreshes daily, while paid token allowances refresh monthly, including on the annually billed Max plan. A token allowance measures service usage, not money held for you.</p>
      <p>For a direct recurring purchase, Razorpay processes payment in INR on the schedule you authorize. Pro and Elite renew monthly; Max renews yearly. A separate store’s payment or cancellation process applies only if your receipt identifies it as the seller. Installing an app from a store does not by itself make that store your billing provider. If a payment is pending, check your account or contact us before trying again.</p>
      <p className={styles.legalCallout}><strong>To stop renewal:</strong> If you have an active direct subscription, open billing in a supported Aetheria app. On the web, go to <strong>Profile → Account</strong> and choose <strong>Stop renewal</strong>. On Android, go to <strong>Usage → Manage plans</strong> and choose <strong>Stop renewal</strong>. On desktop, choose <strong>Cancel at renewal</strong> in the account billing controls. Confirm the action, then check your subscription status or paid-through date. When cancellation is scheduled for the end of the billing period, you keep the paid plan until that date. If the control is missing or your next charge is close, email <a className={styles.textLink} href="mailto:aetheria.ai28@gmail.com">billing support</a> with your account email and payment reference. Do not send your card details, PIN or verification codes. Signing out, uninstalling or disconnecting a plugin does not cancel renewal.</p>
      <p><strong>Refunds:</strong> Stopping future renewals does not by itself reverse a past charge. If you were charged twice for the same purchase, charged after a confirmed cancellation took effect, or did not receive the service you paid for, contact billing support. We will investigate, correct confirmed billing errors and provide any refund or other remedy owed. Any broader refund terms expressly offered at purchase still apply. Nothing here limits a right to withdraw, cancel or obtain a remedy under applicable law.</p>
    </>,
  },
  {
    id: "service-changes",
    title: "Ending access and removing data",
    content: <>
      <p>You can stop using Aetheria at any time. To close your account, follow the <Link className={styles.textLink} href="/privacy-policy#account-deletion">account deletion instructions</Link>. If you have a paid subscription, also request confirmation that future renewal has been stopped. Export anything you need before closing the account. Local files, downloaded outputs and copies in third-party services are managed separately. The Privacy Policy explains what we may retain and why.</p>
      <p>We may restrict a feature or suspend access if reasonably needed to address abuse, a security risk, a serious breach of these terms or a legal obligation. If you think we made a mistake, contact support so we can review it. Suspension does not extinguish consumer rights. Models, integrations and features may change; those changes do not override rights or remedies for a paid service.</p>
    </>,
  },
  {
    id: "liability",
    title: "Service limits, disputes and changes",
    content: <>
      <p>We do not promise that a particular model or integration will always be available or that a task will finish correctly. To the extent the law permits, we provide the service as available, disclaim implied warranties and exclude liability for indirect or consequential loss. Nothing in this agreement excludes liability that the law does not allow us to exclude or limits mandatory warranties, consumer protections or access to a competent court, consumer commission or regulator.</p>
      <p>Contact us if you have a dispute or billing complaint; doing so is not a condition of using a legal remedy available to you. If a provision cannot be enforced, the rest continues to apply to the extent allowed by law.</p>
      <p>We will identify updated terms by their effective date and give notice or request fresh agreement where required. A change does not retroactively remove rights arising before it takes effect.</p>
    </>,
  },
  { id: "contact", title: "Contact", content: <LegalContact /> },
];

export default function Terms() {
  return (
    <LegalPage
      title="Terms of Service"
      description="Terms for Aetheria AI’s websites, apps, assistant actions, connected services, and subscriptions."
      version="Private review draft · Not in effect"
      related={{ href: "/privacy-policy", label: "Privacy Policy" }}
      sections={sections}
    />
  );
}
