import {
  BarChart3,
  BookOpenCheck,
  Building2,
  Code2,
  Cpu,
  Database,
  FileCheck2,
  FileSpreadsheet,
  Globe,
  Layers,
  Megaphone,
  MessageSquare,
  Palette,
  Share2,
  ShieldCheck,
  Sparkles,
  Table2,
  Workflow,
  Wrench,
} from 'lucide-react';

export const SERVICE_ICON_OPTIONS = [
  'Globe',
  'Share2',
  'Megaphone',
  'MessageSquare',
  'Palette',
  'FileSpreadsheet',
  'Table2',
  'Code2',
  'Workflow',
  'Cpu',
  'BookOpenCheck',
  'FileCheck2',
  'Building2',
  'Layers',
  'Database',
  'BarChart3',
  'ShieldCheck',
  'Wrench',
  'Sparkles',
] as const;

export function ServiceIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case 'Globe':
      return <Globe className={className} />;
    case 'Share2':
      return <Share2 className={className} />;
    case 'Megaphone':
      return <Megaphone className={className} />;
    case 'MessageSquare':
      return <MessageSquare className={className} />;
    case 'Palette':
      return <Palette className={className} />;
    case 'FileSpreadsheet':
      return <FileSpreadsheet className={className} />;
    case 'Table2':
      return <Table2 className={className} />;
    case 'Code2':
      return <Code2 className={className} />;
    case 'Workflow':
      return <Workflow className={className} />;
    case 'Cpu':
      return <Cpu className={className} />;
    case 'BookOpenCheck':
      return <BookOpenCheck className={className} />;
    case 'FileCheck2':
      return <FileCheck2 className={className} />;
    case 'Building2':
      return <Building2 className={className} />;
    case 'Database':
      return <Database className={className} />;
    case 'BarChart3':
      return <BarChart3 className={className} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    case 'Wrench':
      return <Wrench className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'Layers':
    default:
      return <Layers className={className} />;
  }
}
