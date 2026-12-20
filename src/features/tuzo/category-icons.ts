import {
  Building2,
  Cpu,
  Factory,
  GraduationCap,
  HandHeart,
  HeartPulse,
  Landmark,
  Megaphone,
  Palette,
  Plane,
  Rocket,
  ShoppingBag,
  Sprout,
  Trophy,
  Workflow,
  BadgeCheck,
  BookOpen,
  Briefcase,
  Globe,
  Handshake,
  HeartHandshake,
  Infinity as InfinityIcon,
  Network,
  Newspaper,
  Star,
  TrendingUp,
  UsersRound,
} from "lucide-react";

/** One icon per award category, in the order of `categories`. */
export const categoryIcons = [
  Trophy,
  Cpu,
  Landmark,
  ShoppingBag,
  Sprout,
  Factory,
  Building2,
  Plane,
  HeartPulse,
  GraduationCap,
  Palette,
  HandHeart,
  Megaphone,
  Workflow,
  Rocket,
];

/** What winners receive: one icon a pillar, and four inside each. Same order as `pillars`. */
export const pillarIcons = [Megaphone, Network, Rocket, UsersRound];
export const itemIcons = [
  [Globe, Newspaper, BadgeCheck, Star],
  [UsersRound, TrendingUp, Handshake, Briefcase],
  [GraduationCap, BookOpen, Workflow, Rocket],
  [Sprout, HeartHandshake, Globe, InfinityIcon],
];
