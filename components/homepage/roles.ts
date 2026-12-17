export const roles = [
  {
    name: "Aetheria",
    color: "#ff3159",
    sky: "#ffabb9",
    ink: "#500d24",
    description:
      "Bring your chats, code, and desktop tasks into one AI workspace.",
  },
  {
    name: "Writer",
    color: "#ff7621",
    sky: "#ffc28c",
    ink: "#531e0a",
    description:
      "Turn a rough idea into a first draft, then fine-tune the wording together.",
  },
  {
    name: "Coder",
    color: "#167aff",
    sky: "#99d5ff",
    ink: "#062d57",
    description:
      "Explore a GitHub repository, trace a bug, and review the changes before you push.",
  },
  {
    name: "Organizer",
    color: "#00be96",
    sky: "#8ce6ce",
    ink: "#053f38",
    description:
      "Find the brief in Drive and match it with the latest feedback in Gmail.",
  },
  {
    name: "Operator",
    color: "#ffad10",
    sky: "#ffdd82",
    ink: "#502409",
    description:
      "Pick a folder, set the limits, and let Aetheria handle a desktop task.",
  },
] as const;
export type Role = (typeof roles)[number];
export const [star, writer, coder, organizer, operator] = roles;

export function matchRole(text: string) {
  const query = text.trim().toLowerCase();
  if (
    /code|codin|program|build|develop|debug|github|engineer|website|repo|bug/.test(
      query,
    )
  )
    return coder;
  if (
    /organ|research|file|search|find|gmail|drive|mail|summar|plan/.test(query)
  )
    return organizer;
  if (/operat|computer|desktop|rename|move|sort|autom/.test(query))
    return operator;
  if (/star|aetheria|assistant|reset/.test(query)) return star;
  return writer;
}
