const violet = { color: "#8034ff", sky: "#c4a6ff", ink: "#290e55" };
const lemon = { color: "#ffb300", sky: "#ffdc70", ink: "#492608" };
const grape = { color: "#992cec", sky: "#d6aaff", ink: "#370954" };
const orange = { color: "#ff7618", sky: "#ffb574", ink: "#541d05" };
const mint = { color: "#00b9a1", sky: "#87e6d7", ink: "#003f36" };
const lime = { color: "#83d712", sky: "#b6e968", ink: "#253c08" };
const blue = { color: "#2387ff", sky: "#9cd3ff", ink: "#082c57" };
const coral = { color: "#f82650", sky: "#ffa6af", ink: "#550b21" };
const cocoa = { color: "#b45a2f", sky: "#e5aa83", ink: "#411c0c" };

export const roles = [
  {
    name: "Aetheria",
    ...violet,
    description: "Bring chats, code, and desktop tasks into one AI workspace.",
    match: /\bstar\b|aetheria|reset/,
  },
  {
    name: "Writer",
    ...lemon,
    description:
      "Turn a rough idea into a first draft, then fine-tune the wording together.",
    match: /writ|author|draft|blog|copy|poem|pencil/,
  },
  {
    name: "Designer",
    ...grape,
    description:
      "Sketch a page layout and try out a different typeface or color scheme.",
    match: /design|nib|ux|layout|logo/,
  },
  {
    name: "Researcher",
    ...orange,
    description:
      "Compare reports and pull out the points where the sources disagree.",
    match: /research|search|summar|study|magnif/,
  },
  {
    name: "Coder",
    ...lime,
    description:
      "Trace a bug through your GitHub repo and review the changes before you push.",
    match: /cod|program|build|develop|debug|github|engineer|website|repo|bug/,
  },
  {
    name: "Support",
    ...blue,
    description:
      "Draft a helpful answer from the customer’s message and your support notes.",
    match: /support|helpdesk|headset|customer service/,
  },
  {
    name: "Marketer",
    ...coral,
    description:
      "Turn a product brief into launch posts for different audiences.",
    match: /market|advert|campaign|megaphone/,
  },
  {
    name: "Analyst",
    ...mint,
    description:
      "Find the change behind a spike in your spreadsheet and explain it in a chart.",
    match: /analy|data|chart|spreadsheet/,
  },
  {
    name: "Lawyer",
    ...cocoa,
    description: "Highlight contract terms to discuss with a qualified lawyer.",
    match: /law|legal|contract|scale/,
  },
  {
    name: "Teacher",
    ...lemon,
    description:
      "Work through a tricky topic using examples and practice questions.",
    match: /teach|tutor|learn|homework|school/,
  },
  {
    name: "Sales",
    ...grape,
    description:
      "Turn call notes into a follow-up with the next steps for a prospect.",
    match: /sales|lead|phone|sell/,
  },
  {
    name: "HR",
    ...orange,
    description:
      "Prepare an interview outline and a welcome checklist for a new hire.",
    match: /\bhr\b|human|recruit|hiring|people/,
  },
  {
    name: "Accountant",
    ...lime,
    description:
      "Group receipts by project and spot duplicate entries before you reconcile.",
    match: /account|financ|budget|receipt|tax|calculat/,
  },
  {
    name: "Founder",
    ...mint,
    description:
      "Outline a pitch deck and test the assumptions behind a new product.",
    match: /found|rocket|startup|entrepreneur/,
  },
  {
    name: "Painter",
    ...coral,
    description:
      "Explore palettes and turn a visual idea into a detailed illustration brief.",
    match: /paint|brush|artist|draw/,
  },
  {
    name: "Assistant",
    ...blue,
    description:
      "Turn your meeting notes into a schedule with owners and due dates.",
    match: /assist|calendar|schedul|meeting/,
  },
  {
    name: "Coach",
    ...orange,
    description:
      "Break a goal into small steps and plan the first week of practice.",
    match: /coach|whistle|mentor|goal/,
  },
  {
    name: "Organizer",
    ...mint,
    description:
      "Find the brief in Drive and match it with the latest feedback in Gmail.",
    match: /organ|file|find|gmail|drive|mail|plan/,
  },
  {
    name: "Operator",
    ...lemon,
    description:
      "Pick a folder, set the limits, and let Aetheria handle a desktop task.",
    match: /operat|computer|desktop|rename|move|sort|autom/,
  },
] as const;
export const [
  star,
  writer,
  designer,
  researcher,
  coder,
  support,
  marketer,
  analyst,
  lawyer,
  teacher,
  sales,
  hr,
  accountant,
  founder,
  painter,
  assistant,
  coach,
  organizer,
  operator,
] = roles;
export const question = {
  name: "Questions",
  ...orange,
  description: "Questions about Aetheria.",
} as const;
export const forms = [...roles, question];
export type Role = (typeof forms)[number];
export function adjacent(role: Role, offset = 1): Role {
  const i = roles.findIndex((item) => item.name === role.name);
  return roles[(i + offset + roles.length) % roles.length];
}
export function matchRole(text: string): Role {
  const key = text.trim().toLowerCase();
  return (
    roles.find((role) => role.name.toLowerCase() === key) ??
    roles.find((role) => role.match.test(key)) ??
    writer
  );
}
