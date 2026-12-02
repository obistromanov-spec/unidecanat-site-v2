import { motion } from "framer-motion";
import {
  Rocket, Library, GraduationCap, FileText, TableProperties, BookOpen,
  ChartColumn, ShieldAlert, BookMarked, Keyboard, MessageCircleQuestion,
  ListChecks, Target, Lightbulb, TriangleAlert, Layers, FlaskConical,
  CheckCircle2, Users, UserCheck, Calendar, ClipboardList, FileCheck,
  FileSpreadsheet, Award, Settings, Database, Building2, School, Briefcase,
  Stamp, Bell, Mail, Phone, MapPin, Clock, Flag, Info, CircleHelp, List,
  LayoutGrid, Folder, Archive, Send, Inbox, Pencil, Trash2, Plus, Check,
  Star, BadgeRussianRuble, RefreshCw, Search, Printer, Save, ListPlus,
  UserPlus, FolderPlus, Ellipsis, Lock, KeyRound, Monitor, Laptop, Globe,
  Sparkles, Book, Bookmark, CalendarDays, ClipboardCheck, FilePlus,
  Files, FolderOpen, NotebookPen, Presentation, Table, UserRound,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

export const iconMap: Record<string, LucideIcon> = {
  Rocket, Library, GraduationCap, FileText, TableProperties, BookOpen,
  ChartColumn, ShieldAlert, BookMarked, Keyboard, MessageCircleQuestion,
  ListChecks, Target, Lightbulb, TriangleAlert, Layers, FlaskConical,
  CheckCircle2, Users, UserCheck, Calendar, ClipboardList, FileCheck,
  FileSpreadsheet, Award, Settings, Database, Building2, School, Briefcase,
  Stamp, Bell, Mail, Phone, MapPin, Clock, Flag, Info, CircleHelp, List,
  LayoutGrid, Folder, Archive, Send, Inbox, Pencil, Trash2, Plus, Check,
  Star, BadgeRussianRuble, RefreshCw, Search, Printer, Save, ListPlus,
  UserPlus, FolderPlus, Ellipsis, Lock, KeyRound, Monitor, Laptop, Globe,
  Sparkles, Book, Bookmark, CalendarDays, ClipboardCheck, FilePlus,
  Files, FolderOpen, NotebookPen, Presentation, Table, UserRound,
};

/** Иконки, доступные для выбора в редакторе. */
export const iconOptions: string[] = [
  "Rocket", "GraduationCap", "FileText", "TableProperties", "BookOpen",
  "ChartColumn", "ShieldAlert", "Library", "Users", "UserCheck", "UserRound",
  "ClipboardList", "ClipboardCheck", "FileCheck", "FileSpreadsheet", "FilePlus",
  "Files", "Calendar", "CalendarDays", "Award", "Settings", "Database",
  "Building2", "School", "Briefcase", "Stamp", "Bell", "Mail", "Phone",
  "MapPin", "Clock", "Flag", "Info", "CircleHelp", "List", "LayoutGrid",
  "Folder", "FolderOpen", "Archive", "Send", "Inbox", "Pencil", "Trash2",
  "Plus", "Check", "Star", "BadgeRussianRuble", "RefreshCw", "Search",
  "Printer", "Save", "ListPlus", "UserPlus", "FolderPlus", "Ellipsis", "Lock",
  "KeyRound", "Monitor", "Laptop", "Globe", "Sparkles", "Lightbulb",
  "TriangleAlert", "Layers", "FlaskConical", "CheckCircle2", "Book",
  "Bookmark", "NotebookPen", "Presentation", "Table", "BookMarked",
  "Keyboard", "MessageCircleQuestion", "ListChecks", "Target",
];

export function Icon({ name, size = 18, className = "" }: { name: string; size?: number; className?: string }) {
  const Cmp = iconMap[name] ?? BookOpen;
  return <Cmp size={size} className={className} strokeWidth={2} />;
}

export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Kbd({ keys, dark = false }: { keys: string[]; dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1 align-middle">
      {keys.map((k, i) => (
        <span key={i} className="inline-flex items-center gap-1">
          {i > 0 && <span className="text-[0.65em] opacity-50">+</span>}
          <kbd className={`kbd ${dark ? "kbd-dark" : ""}`}>{k}</kbd>
        </span>
      ))}
    </span>
  );
}

export function Tip({ children }: { children: ReactNode }) {
  return (
    <div className="mt-3 flex gap-3 rounded-xl border border-brand-deep/30 bg-brand/15 px-4 py-3">
      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-brand text-onbrand">
        <Lightbulb size={13} strokeWidth={2.4} />
      </span>
      <p className="text-[13px] leading-relaxed text-ink/80">
        <span className="mr-1.5 font-bold text-ink">Совет.</span>
        {children}
      </p>
    </div>
  );
}

export function Warn({ children }: { children: ReactNode }) {
  return (
    <div className="mt-3 flex gap-3 rounded-xl border border-red-900/20 bg-red-50 px-4 py-3">
      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-red-600 text-white">
        <TriangleAlert size={13} strokeWidth={2.4} />
      </span>
      <p className="text-[13px] leading-relaxed text-red-950/85">
        <span className="mr-1.5 font-bold text-red-950">Важно.</span>
        {children}
      </p>
    </div>
  );
}

export function SectionLabel({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <div className={`flex items-center gap-3 ${dark ? "text-brand" : "text-ink/60"}`}>
      <span className={`h-2 w-2 rotate-45 ${dark ? "bg-brand" : "bg-brand-deep"}`} />
      <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em]">{children}</span>
      <span className={`h-px flex-1 ${dark ? "bg-card/10" : "bg-ink/10"}`} />
    </div>
  );
}
