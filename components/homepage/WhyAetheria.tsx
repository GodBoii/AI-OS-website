import { Code2, FolderOpen, MonitorCheck, Presentation, ScanSearch, Smartphone } from "lucide-react";
import { capabilities, products, support } from "../../lib/workspaceComparison";
import styles from "../../styles/why-aetheria.module.css";

const features = [
  {
    title: "Chat with your files and apps",
    description: "Find an email in Gmail and the file it mentions in Drive, then use both in the same conversation.",
    Icon: FolderOpen,
  },
  {
    title: "Code locally or in a cloud sandbox",
    description: "Choose a local project folder or a cloud sandbox. Review diffs, stage changes, commit, and push. On compatible projects, adjust styles in Design Mode and redeploy from the workspace.",
    Icon: Code2,
  },
  {
    title: "Choose what desktop tools can access",
    description: "Review what Computer Use can do before enabling it, choose a folder for file tools, and revoke access in settings.",
    Icon: MonitorCheck,
  },
  {
    title: "Preview and export editable PowerPoints",
    description: "Generate slides with editable charts and tables. Review slide previews and layout checks before downloading a PowerPoint you can keep editing.",
    Icon: Presentation,
  },
  {
    title: "Ask about your Android screen",
    description: "Set Aetheria as your Android assistant to open apps or set timers. Circle part of your screen to ask about it, or save a screen analysis in Mindspace.",
    Icon: ScanSearch,
  },
  {
    title: "Chat offline on Android",
    description: "Download a model on a compatible device to run text chat on your phone without an internet connection.",
    Icon: Smartphone,
  },
];

export default function WhyAetheria() {
  return (
    <section id="why-aetheria" className={styles.section} aria-labelledby="why-aetheria-title">
      <h1 id="why-aetheria-title" className={styles.title}>Why <em>Aetheria</em></h1>
      <p className={styles.intro}>
        Work in a local project when you need your files and tools, or use a cloud sandbox for an isolated coding run.
        Use connected apps for research and turn the results into an editable deck. On Android, download a model to keep text chat available offline.
      </p>
      <div className={styles.features}>
        {features.map(({ title, description, Icon }) => (
          <article className={styles.feature} key={title}>
            <Icon size={23} aria-hidden="true" />
            <h2 className={styles.featureTitle}>{title}</h2>
            <p>{description}</p>
          </article>
        ))}
      </div>

      <section id="compare" className={styles.comparison} aria-labelledby="compare-title">
        <h2 id="compare-title" className={styles.comparisonTitle}>Compare AI workspaces</h2>
        <p id="comparison-note" className={styles.note}>
          Compare where tasks run, how you can edit the results, and what you can do from your phone.
          A related workflow uses a different tool or covers part of the capability. Availability varies by plan, device, and setup.
        </p>
        <ul className={styles.legend} aria-label="Comparison key">
          {Object.entries(support).map(([kind, { symbol, label }]) => (
            <li key={kind}>
              <span className={styles.marker} data-support={kind} aria-hidden="true">{symbol}</span>
              {label}
            </li>
          ))}
        </ul>
        <p className={styles.scrollHint}>Scroll horizontally to see all six products.</p>
        <div
          className={styles.tableScroll}
          role="region"
          aria-labelledby="compare-title"
          tabIndex={0}
        >
          <table className={styles.table} aria-labelledby="compare-title" aria-describedby="comparison-note">
            <thead>
              <tr>
                <th scope="col">Capability</th>
                {products.map(({ key, name }) => (
                  <th key={key} scope="col" className={key === "aetheria" ? styles.highlight : undefined}>{name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {capabilities.map(({ label, details }) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {products.map(({ key }) => {
                    const detail = details[key];
                    const { symbol, label: status } = support[detail.kind];
                    return (
                      <td key={key} className={key === "aetheria" ? styles.highlight : undefined}>
                        <span className={styles.cell}>
                          <span className={styles.marker} data-support={detail.kind} aria-hidden="true">{symbol}</span>
                          {detail.kind === "unverified" ? status : (
                            <span>
                              <span className="sr-only">{status}. </span>
                              {detail.source ? <a href={detail.source}>{detail.text}</a> : detail.text}
                            </span>
                          )}
                        </span>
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
