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

export const Helpers = {
  processColors: [
    '#3B82F6', // Blue
    '#10B981', // Emerald
    '#F59E0B', // Amber
    '#EC4899', // Pink
    '#8B5CF6', // Purple
    '#06B6D4', // Cyan
    '#F97316', // Orange
    '#14B8A6'  // Teal
  ],

  getColorForPID: (index) => {
    return Helpers.processColors[index % Helpers.processColors.length];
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
