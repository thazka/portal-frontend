import { ArrowDown, ArrowUp, CalendarDays, Check, ChevronDown, Download, ExternalLink, FileText, Globe, Images, LayoutGrid, LogOut, Menu, Plus, Search, Settings, Sparkles, Star, Tag, Trash2, User, Users, type LucideIcon } from "lucide-react";

const ICONS = {
  articles: FileText,
  image: Images,
  users: Users,
  user: User,
  grid: LayoutGrid,
  globe: Globe,
  calendar: CalendarDays,
  up: ArrowUp,
  down: ArrowDown,
  trash: Trash2,
  tag: Tag,
  download: Download,
  settings: Settings,
  sparkles: Sparkles,
  external: ExternalLink,
  logout: LogOut,
  plus: Plus,
  star: Star,
  search: Search,
  check: Check,
  chevron: ChevronDown,
  menu: Menu,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;

/** Decorative stroke icon (the text next to it carries the meaning). */
export function Icon({ name, className = "size-4" }: { name: IconName; className?: string }) {
  const Glyph = ICONS[name];
  return <Glyph aria-hidden="true" className={className} />;
}
