import {
  AppWindow,
  Code2,
  FolderLock,
  Image,
  Monitor,
  Presentation,
  Video,
} from "lucide-react";
import { FaLinkedinIn } from "react-icons/fa";
import {
  SiDiscord,
  SiDuckduckgo,
  SiFacebook,
  SiGithub,
  SiGmail,
  SiGoogledrive,
  SiGooglesheets,
  SiInstagram,
  SiReddit,
  SiSlack,
  SiSupabase,
  SiVercel,
  SiWhatsapp,
  SiX,
  SiYoutube,
} from "react-icons/si";
// Keep the catalog aligned with the AI-OS desktop app's Plugins panel and built-in capabilities.
const pluginGroups = [
  {
    title: "Built into Aetheria",
    plugins: [
      { name: "PowerPoint", icon: Presentation },
      { name: "Browser", icon: AppWindow },
      { name: "Computer", icon: Monitor },
      { name: "DuckDuckGo", icon: SiDuckduckgo },
      { name: "Coding Workspace", icon: Code2 },
      { name: "File Vault", icon: FolderLock },
      { name: "Image Generation", icon: Image },
      { name: "Video Generation", icon: Video },
    ],
  },
  {
    title: "Third-party plugins",
    plugins: [
      { name: "GitHub", icon: SiGithub },
      { name: "Gmail", icon: SiGmail },
      { name: "Google Drive", icon: SiGoogledrive },
      { name: "Google Sheets", icon: SiGooglesheets },
      { name: "Vercel", icon: SiVercel },
      { name: "Supabase", icon: SiSupabase },
      { name: "Slack", icon: SiSlack },
      { name: "Discord", icon: SiDiscord },
      { name: "WhatsApp Business", icon: SiWhatsapp },
      { name: "Facebook", icon: SiFacebook },
      { name: "Instagram", icon: SiInstagram },
      { name: "YouTube", icon: SiYoutube },
      { name: "X (Twitter)", icon: SiX },
      { name: "Reddit", icon: SiReddit },
      { name: "LinkedIn", icon: FaLinkedinIn },
    ],
  },
];

export default function PluginCatalog() {
  return <section id="plugin-catalog">
    {pluginGroups.map(group => <section key={group.title}>
      <h2>{group.title}</h2>
      <ul className="catalog">{group.plugins.map(({name, icon: Icon}) =>
        <li key={name}><Icon aria-hidden="true" size={17} />{name}</li>)}</ul>
    </section>)}
  </section>;
}
