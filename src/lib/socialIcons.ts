import {
  Github,
  Instagram,
  Linkedin,
  Twitter,
  type LucideIcon,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  instagram: Instagram,
  github: Github,
  twitter: Twitter,
  linkedin: Linkedin,
};

export function getSocialIcon(key: string): LucideIcon {
  return iconMap[key.toLowerCase()] ?? Github;
}
