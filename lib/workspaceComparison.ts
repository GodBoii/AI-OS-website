export const products = [
  { key: "aetheria", name: "Aetheria" },
  { key: "chatgpt", name: "ChatGPT" },
  { key: "claude", name: "Claude Code" },
  { key: "gemini", name: "Gemini" },
  { key: "manus", name: "Manus" },
  { key: "perplexity", name: "Perplexity" },
] as const;

export const support = {
  builtIn: { symbol: "●", label: "Direct workflow" },
  related: { symbol: "◐", label: "Related workflow" },
  unverified: { symbol: "○", label: "Unverified" },
};

type Detail = { kind: "builtIn" | "related"; text: string; source?: string } | { kind: "unverified" };
type Product = (typeof products)[number]["key"];
type Capability = { label: string; details: Record<Product, Detail> };

const chatgptWork = "https://help.openai.com/en/articles/20001275-chatgpt-work-and-codex";
const chatgptSites = "https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites";
const claudeCode = "https://code.claude.com/docs/en/overview";
const claudeCloud = "https://code.claude.com/docs/en/claude-code-on-the-web";
const geminiCanvas = "https://support.google.com/gemini/answer/16047321?hl=en";
const geminiResearch = "https://support.google.com/gemini/answer/15719111?hl=en";
const manusFeatures = "https://manus.im/features";
const manusCloud = "https://help.manus.im/en/articles/15392111-what-is-the-cloud-computer";
const manusSlides = "https://manus.im/blog/manus-ppt-slides";
const manusWeb = "https://manus.im/tools/website-redesign";
const perplexityComputer = "https://www.perplexity.ai/products/computer";

const direct = (text: string, source?: string): Detail => ({ kind: "builtIn", text, source });
const related = (text: string, source: string): Detail => ({ kind: "related", text, source });
const unverified: Detail = { kind: "unverified" };

export const capabilities: Capability[] = [
  {
    label: "Work with local files or apps",
    details: {
      aetheria: direct("Choose a desktop project folder or enable Computer Use."),
      chatgpt: direct("Desktop Work can use local files and apps.", chatgptWork),
      claude: direct("CLI and desktop sessions work in local repositories.", claudeCode),
      gemini: related("Canvas works with files you attach.", geminiCanvas),
      manus: direct("My Computer connects to your local machine.", manusCloud),
      perplexity: direct("Personal Computer works with approved files and apps.", "https://www.perplexity.ai/en-GB/hub/products/computer-for-windows"),
    },
  },
  {
    label: "Run work in the cloud",
    details: {
      aetheria: direct("Switch the coder to an isolated cloud project sandbox."),
      chatgpt: direct("Use Cloud Work or a Codex cloud environment.", chatgptWork),
      claude: direct("Run cloud coding sessions or scheduled tasks.", claudeCloud),
      gemini: related("Deep Research runs in the background.", geminiResearch),
      manus: direct("Use a temporary sandbox or an always-on VM.", manusCloud),
      perplexity: direct("Computer runs background tasks and recurring monitors.", perplexityComputer),
    },
  },
  {
    label: "Build and publish a website",
    details: {
      aetheria: direct("Preview compatible project changes and redeploy from the workspace."),
      chatgpt: direct("Build, preview, and publish with ChatGPT Sites.", chatgptSites),
      claude: related("Edit and test the repo, then use your deployment pipeline.", claudeCode),
      gemini: related("Build and share an interactive app from Canvas.", geminiCanvas),
      manus: direct("Build, preview, and publish with Manus Website Builder.", manusWeb),
      perplexity: direct("Use Computer to build and deploy a site.", "https://www.perplexity.ai/en-GB/changelog/what-we-shipped---march-13-2026"),
    },
  },
  {
    label: "Edit UI in a visual preview",
    details: {
      aetheria: direct("Select an element and edit styles in Design Mode for supported projects."),
      chatgpt: related("Request changes in chat and review the Site preview.", chatgptSites),
      claude: related("Iterate on source and inspect the app in Chrome.", claudeCode),
      gemini: related("Update app code and review the live Canvas preview.", geminiCanvas),
      manus: direct("Select elements in the website preview to change styles.", manusWeb),
      perplexity: related("Request revisions in Computer’s task conversation.", perplexityComputer),
    },
  },
  {
    label: "Create editable slide decks",
    details: {
      aetheria: direct("Preview slides, check layout, and export editable PPTX."),
      chatgpt: direct("Work creates editable presentations from prompts or templates.", "https://help.openai.com/en/articles/20001278-creating-and-editing-documents-spreadsheets-and-presentations-with-chatgpt-work"),
      claude: related("Claude chat creates PowerPoint files with file creation enabled.", "https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude"),
      gemini: direct("Create an editable deck and export it to Google Slides.", geminiCanvas),
      manus: direct("Generate native PPTX with editable charts and tables.", manusSlides),
      perplexity: direct("Generate or rewrite slides with Computer for PowerPoint.", "https://www.perplexity.ai/en-GB/hub/products/integrations/microsoft"),
    },
  },
  {
    label: "Research with source links",
    details: {
      aetheria: direct("Research with web search and get links to sources."),
      chatgpt: direct("Review a research plan and get a cited report.", "https://help.openai.com/en/articles/10500283-deep-research"),
      claude: related("Use web search alongside code and connected tools.", "https://code.claude.com/docs/en/how-claude-code-works"),
      gemini: direct("Create Deep Research reports from selected sources.", geminiResearch),
      manus: direct("Use Wide Research to investigate topics in parallel.", manusFeatures),
      perplexity: direct("Search with citations or run parallel research in Computer.", "https://www.perplexity.ai/en-GB/hub/getting-started"),
    },
  },
  {
    label: "Connect work apps",
    details: {
      aetheria: direct("Connect Gmail, Drive, GitHub, Slack, and Vercel.", "/for-you"),
      chatgpt: direct("Use app connectors or add custom MCP apps.", "https://help.openai.com/en/articles/11487775-apps-in-chatgpt"),
      claude: direct("Use MCP to connect Drive, Jira, Slack, and custom tools.", claudeCode),
      gemini: direct("Connect Google Workspace and supported Google services.", "https://support.google.com/gemini/answer/13695044?hl=en"),
      manus: direct("Connect services including Slack through Manus integrations.", manusFeatures),
      perplexity: direct("Connect Gmail, Slack, Notion, and other services in Computer.", perplexityComputer),
    },
  },
  {
    label: "Use an Android system assistant",
    details: {
      aetheria: direct("Launch from Android, open apps, set timers, or circle on-screen content."),
      chatgpt: related("Use Voice and supported connected apps in mobile chat.", "https://help.openai.com/en/articles/20001274-chatgpt-voice"),
      claude: related("Start or continue coding sessions from the Claude app.", claudeCloud),
      gemini: direct("Set Gemini as the assistant for apps, alarms, and device controls.", "https://support.google.com/gemini/answer/15235441?hl=en"),
      manus: related("Use the Manus Android app for agent tasks.", "https://manus.im/download"),
      perplexity: direct("Set a default assistant and draw on screen to search.", "https://www.perplexity.ai/changelog/april-11th-2025-product-update"),
    },
  },
  {
    label: "Run Android chat offline",
    details: {
      aetheria: direct("Download a model for on-device text chat."),
      chatgpt: unverified,
      claude: unverified,
      gemini: unverified,
      manus: unverified,
      perplexity: unverified,
    },
  },
];
