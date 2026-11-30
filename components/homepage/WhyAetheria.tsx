import { Code2, FolderOpen, MonitorCheck } from "lucide-react";
import styles from "../../styles/why-aetheria.module.css";

const features = [
  {
    title: "Chat with your files and apps",
    description: "Find an email in Gmail and the file it mentions in Drive, then use both in the same conversation.",
    Icon: FolderOpen,
  },
  {
    title: "Work in your GitHub repo",
    description: "Review changed files on your current branch, then commit and push from the coding workspace.",
    Icon: Code2,
  },
  {
    title: "Review results and approve desktop tasks",
    description: "Preview generated slides and files, and check which folders a desktop task needs before you approve it.",
    Icon: MonitorCheck,
  },
];

const products = [
  { key: "aetheria", name: "Aetheria" },
  { key: "chatgpt", name: "ChatGPT", source: "https://openai.com/index/chatgpt-for-your-most-ambitious-work/" },
  { key: "perplexity", name: "Perplexity", source: "https://www.perplexity.ai/products/computer" },
  { key: "claudeCode", name: "Claude Code", source: "https://code.claude.com/docs/en/overview" },
  { key: "gemini", name: "Gemini", source: "https://support.google.com/gemini/answer/15719111?hl=en" },
] as const;

const comparison: { label: string; details: Record<(typeof products)[number]["key"], string> }[] = [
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
    label: "Examples of work",
    details: {
      aetheria: "Review and push repo changes, preview files, and approve desktop tasks",
      chatgpt: "Create documents, spreadsheets, slides, and web apps with Work",
      perplexity: "Run browser tasks and build reports, websites, and apps with Computer",
      claudeCode: "Edit code, run tests, and create commits and pull requests",
      gemini: "Review a research plan and generate a report",
    },
  },
];

export default function WhyAetheria() {
  return (
    <section id="why-aetheria" className={styles.section} aria-labelledby="why-aetheria-title">
      <h2 id="why-aetheria-title">Why <em>Aetheria</em></h2>
      <div className={styles.features}>
        {features.map(({ title, description, Icon }) => (
          <article className={styles.feature} key={title}>
            <Icon size={23} aria-hidden="true" />
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </div>

      <section id="compare" className={styles.comparison} aria-labelledby="compare-title">
        <h3 id="compare-title">Compare AI workspaces</h3>
        <p id="comparison-note" className={styles.note}>
          Features can vary by plan, platform, and account setup.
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
                  {products.map(({ key }) => (
                    <td key={key} className={key === "aetheria" ? styles.highlight : undefined}>{details[key]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}
