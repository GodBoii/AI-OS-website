import { Code2, FolderOpen, MonitorCheck, Presentation, ScanSearch, Smartphone } from "lucide-react";
import styles from "../../styles/why-aetheria.module.css";

const features = [
  {
    title: "Chat with your files and apps",
    description: "Find an email in Gmail and the file it mentions in Drive, then use both in the same conversation.",
    Icon: FolderOpen,
  },
  {
    title: "Code locally or in a cloud sandbox",
    description: "Choose a local project folder or a cloud sandbox. In a GitHub repo, review diffs, stage changes, commit, and push.",
    Icon: Code2,
  },
  {
    title: "Choose what desktop tools can access",
    description: "Review what Computer Use can do before enabling it, choose a folder for file tools, and revoke access in settings.",
    Icon: MonitorCheck,
  },
  {
    title: "Preview and export editable PowerPoints",
    description: "Generate slides with charts and tables, preview the deck, and export a PowerPoint you can keep editing.",
    Icon: Presentation,
  },
  {
    title: "Ask about your Android screen",
    description: "Set Aetheria as your Android assistant, circle something on screen to ask about it, or save a screen analysis in Mindspace.",
    Icon: ScanSearch,
  },
  {
    title: "Chat offline on Android",
    description: "Download a model on a compatible device to run text chat on your phone without an internet connection.",
    Icon: Smartphone,
  },
];

const products = [
  { key: "aetheria", name: "Aetheria" },
  { key: "chatgpt", name: "ChatGPT", source: "https://openai.com/index/chatgpt-for-your-most-ambitious-work/" },
  { key: "perplexity", name: "Perplexity", source: "https://www.perplexity.ai/products/computer" },
  { key: "claudeCode", name: "Claude Code", source: "https://code.claude.com/docs/en/overview" },
  { key: "gemini", name: "Gemini", source: "https://support.google.com/gemini/answer/15719111?hl=en" },
] as const;

type ComparisonDetail = string | { text: string; source: string };

const comparison: { label: string; details: Record<(typeof products)[number]["key"], ComparisonDetail> }[] = [
  {
    label: "Main workflow",
    details: {
      aetheria: "Chat, coding, and desktop tasks in one workspace",
      chatgpt: "General assistance across Chat, Work, and Codex",
      perplexity: "Web research and multi-step tasks with Computer",
      claudeCode: "Codebase work in a terminal, IDE, desktop app, or browser",
      gemini: "General assistance and research with Google tools",
    },
  },
  {
    label: "Files and connected tools",
    details: {
      aetheria: "Bring Gmail messages and Drive files into one conversation",
      chatgpt: "Use files and connected apps in ChatGPT Work",
      perplexity: "Connect tools such as Gmail, Slack, and Notion",
      claudeCode: "Connect services such as Google Drive and Jira through MCP",
      gemini: "Use Google Search, Gmail, Drive, and uploaded files in Deep Research",
    },
  },
  {
    label: "Coding and deliverables",
    details: {
      aetheria: "Work in local projects or cloud sandboxes, review Git diffs, and export editable PowerPoints",
      chatgpt: "Create documents, spreadsheets, slides, and web apps with Work",
      perplexity: "Run browser tasks and build reports, websites, and apps with Computer",
      claudeCode: "Edit code, run tests, and create commits and pull requests",
      gemini: "Review a research plan and generate a report",
    },
  },
  {
    label: "On your phone",
    details: {
      aetheria: "Android system assistant, Circle Search, saved screen analyses, and on-device text chat",
      chatgpt: {
        text: "Mobile voice chat with supported connected apps",
        source: "https://help.openai.com/en/articles/20001274-chatgpt-voice",
      },
      perplexity: {
        text: "Default Android assistant and draw-to-search",
        source: "https://www.perplexity.ai/changelog/april-11th-2025-product-update",
      },
      claudeCode: "Continue coding sessions from your phone with Remote Control",
      gemini: {
        text: "Android assistant with device actions such as opening apps and setting timers",
        source: "https://support.google.com/gemini/answer/15235441?hl=en",
      },
    },
  },
];

export default function WhyAetheria({ standalone = false }: { standalone?: boolean }) {
  const Title = standalone ? "h1" : "h2";
  const Subheading = standalone ? "h2" : "h3";

  return (
    <section
      id="why-aetheria"
      className={standalone ? `${styles.section} ${styles.standalone}` : styles.section}
      aria-labelledby="why-aetheria-title"
    >
      <Title id="why-aetheria-title" className={styles.title}>Why <em>Aetheria</em></Title>
      <p className={styles.intro}>
        Use the desktop workspace to work with your files, code, and connected apps. On Android,
        ask about what’s on screen, save the answer, or chat offline with a downloaded model.
      </p>
      <div className={styles.features}>
        {features.map(({ title, description, Icon }) => (
          <article className={styles.feature} key={title}>
            <Icon size={23} aria-hidden="true" />
            <Subheading className={styles.featureTitle}>{title}</Subheading>
            <p>{description}</p>
          </article>
        ))}
      </div>

      <section id="compare" className={styles.comparison} aria-labelledby="compare-title">
        <Subheading id="compare-title" className={styles.comparisonTitle}>Compare AI workspaces</Subheading>
        <p id="comparison-note" className={styles.note}>
          Features can vary by plan, device, connected accounts, and setup.
        </p>
        <p className={styles.scrollHint}>Scroll to compare all five products.</p>
        <div
          className={styles.tableScroll}
          role="region"
          aria-labelledby="compare-title"
          tabIndex={0}
        >
          <table className={styles.table} aria-labelledby="compare-title" aria-describedby="comparison-note">
            <thead>
              <tr>
                <th scope="col">Workflow</th>
                {products.map((product) => (
                  <th key={product.key} scope="col" className={product.key === "aetheria" ? styles.highlight : undefined}>
                    {"source" in product ? (
                      <a href={product.source} aria-label={`${product.name} product documentation`}>{product.name}</a>
                    ) : product.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparison.map(({ label, details }) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {products.map(({ key }) => {
                    const detail = details[key];
                    return (
                      <td key={key} className={key === "aetheria" ? styles.highlight : undefined}>
                        {typeof detail === "string" ? detail : <a href={detail.source}>{detail.text}</a>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}
