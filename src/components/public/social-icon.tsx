import {
  Dribbble,
  Github,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  Twitter,
  Youtube,
} from "lucide-react";

export function SocialIcon({
  iconKey,
  className = "h-4 w-4",
}: {
  iconKey: string;
  className?: string;
}) {
  switch (iconKey.toLowerCase()) {
    case "github":
      return <Github className={className} />;
    case "linkedin":
      return <Linkedin className={className} />;
    case "twitter":
    case "x":
      return <Twitter className={className} />;
    case "instagram":
      return <Instagram className={className} />;
    case "youtube":
      return <Youtube className={className} />;
    case "dribbble":
      return <Dribbble className={className} />;
    case "mail":
    case "email":
      return <Mail className={className} />;
    default:
      return <Globe className={className} />;
  }
}

