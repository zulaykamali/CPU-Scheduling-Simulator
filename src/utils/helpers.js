/**
 * Helper utilities
 * Tanggung jawab: Pewarnaan blok proses dan inisialisasi ikon Lucide lokal (tree-shaken).
 */

import {
  createIcons,
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  ArrowUpNarrowWide,
  ArrowUpRight,
  Award,
  BarChart,
  BarChart2,
  BarChart3,
  BarChartHorizontal,
  BookOpen,
  BookOpenCheck,
  Calculator,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Cpu,
  Download,
  Edit,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Footprints,
  GitCompare,
  GraduationCap,
  HelpCircle,
  Image,
  Info,
  Layers,
  LayoutDashboard,
  Lightbulb,
  ListChecks,
  ListPlus,
  Menu,
  Pause,
  Play,
  PlayCircle,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  Share2,
  Shuffle,
  Sigma,
  SkipBack,
  SkipForward,
  Sliders,
  Sparkles,
  Table,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  TrendingUp,
  Upload,
  Workflow,
  X,
  Zap
} from 'lucide';

const BUNDLED_ICONS = {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  ArrowUpNarrowWide,
  ArrowUpRight,
  Award,
  BarChart,
  BarChart2,
  BarChart3,
  BarChartHorizontal,
  BookOpen,
  BookOpenCheck,
  Calculator,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Cpu,
  Download,
  Edit,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Footprints,
  GitCompare,
  GraduationCap,
  HelpCircle,
  Image,
  Info,
  Layers,
  LayoutDashboard,
  Lightbulb,
  ListChecks,
  ListPlus,
  Menu,
  Pause,
  Play,
  PlayCircle,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  Share2,
  Shuffle,
  Sigma,
  SkipBack,
  SkipForward,
  Sliders,
  Sparkles,
  Table,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  TrendingUp,
  Upload,
  Workflow,
  X,
  Zap
};

export const PROCESS_COLORS = [
  '#3B82F6', // Blue
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#EC4899', // Pink
  '#8B5CF6', // Purple
  '#06B6D4', // Cyan
  '#F97316', // Orange
  '#14B8A6'  // Teal
];

const NAMED_PID_COLORS = {
  P1: '#3B82F6',
  P2: '#10B981',
  P3: '#F59E0B',
  P4: '#EC4899',
  P5: '#8B5CF6',
  P6: '#06B6D4',
  P7: '#F97316',
  P8: '#14B8A6'
};

/**
 * Mengembalikan warna konsisten untuk sebuah PID di seluruh komponen
 * (Input Table, Gantt Chart, Timeline Player, Results Table, Comparison).
 */
export function getProcessColor(pid = '') {
  const key = String(pid).trim().toUpperCase();
  if (!key) return PROCESS_COLORS[0];
  if (key === 'IDLE') return '#475569';
  if (NAMED_PID_COLORS[key]) return NAMED_PID_COLORS[key];

  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = key.charCodeAt(i) + ((hash << 5) - hash);
  }
  return PROCESS_COLORS[Math.abs(hash) % PROCESS_COLORS.length];
}

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const Helpers = {
  processColors: PROCESS_COLORS,

  getColorForPID: (indexOrPid) => {
    if (typeof indexOrPid === 'number' && Number.isFinite(indexOrPid)) {
      return PROCESS_COLORS[Math.abs(Math.trunc(indexOrPid)) % PROCESS_COLORS.length];
    }
    return getProcessColor(indexOrPid);
  }
};

/**
 * Merender ulang ikon Lucide secara aman pada DOM (menggunakan bundel lokal Vite)
 */
export function refreshIcons() {
  try {
    if (typeof document !== 'undefined') {
      createIcons({ icons: BUNDLED_ICONS });
    }
  } catch (err) {
    console.warn('Lucide icons initialization warning:', err);
  }
}

export default Helpers;
