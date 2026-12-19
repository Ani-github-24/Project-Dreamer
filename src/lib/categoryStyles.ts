import type { NodeCategory } from '@/types/taxonomy';

export interface CategoryVisualTheme {
  label: string;
  shortLabel: string;
  accentHex: string;
  secondaryHex: string;
  dotBackground: string;
  dotGlow: string;
  borderClass: string;
  centerBorderColor: string;
  badgeClass: string;
  connectorStroke: string;
  pillShadow: string;
}

export const CATEGORY_THEMES: Record<NodeCategory, CategoryVisualTheme> = {
  mainstream: {
    label: 'Mainstream Core',
    shortLabel: 'Mainstream',
    accentHex: '#2563EB',
    secondaryHex: '#3B82F6',
    dotBackground: '#2563EB',
    dotGlow: '0 0 10px 2px rgba(37, 99, 235, 0.48)',
    borderClass: 'border-blue-500/35 hover:border-blue-600/65 dark:border-blue-500/45 dark:hover:border-blue-400/80',
    centerBorderColor: 'rgba(37, 99, 235, 0.42)',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200/90 dark:bg-blue-950/75 dark:text-blue-300 dark:border-blue-700/75',
    connectorStroke: 'rgba(37, 99, 235, 0.26)',
    pillShadow:
      '0 10px 30px -10px rgba(37, 99, 235, 0.16), 0 4px 12px -4px rgba(15, 23, 42, 0.06)',
  },
  frontier: {
    label: 'Frontier Research',
    shortLabel: 'Frontier',
    accentHex: '#10B981',
    secondaryHex: '#059669',
    dotBackground: '#10B981',
    dotGlow: '0 0 10px 2px rgba(16, 185, 129, 0.48)',
    borderClass: 'border-emerald-500/35 hover:border-emerald-600/65 dark:border-emerald-500/45 dark:hover:border-emerald-400/80',
    centerBorderColor: 'rgba(16, 185, 129, 0.45)',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200/90 dark:bg-emerald-950/75 dark:text-emerald-300 dark:border-emerald-700/75',
    connectorStroke: 'rgba(16, 185, 129, 0.28)',
    pillShadow:
      '0 10px 30px -10px rgba(16, 185, 129, 0.18), 0 4px 12px -4px rgba(15, 23, 42, 0.06)',
  },
  'hardware-codesign': {
    label: 'Hardware Co-Design',
    shortLabel: 'HW Co-Design',
    accentHex: '#D97706',
    secondaryHex: '#7C3AED',
    dotBackground: 'linear-gradient(135deg, #D97706 0%, #7C3AED 100%)',
    dotGlow: '0 0 10px 2px rgba(124, 58, 237, 0.36), 0 0 6px 1px rgba(217, 119, 6, 0.42)',
    borderClass: 'border-violet-500/35 hover:border-amber-600/65 dark:border-violet-500/45 dark:hover:border-amber-400/80',
    centerBorderColor: 'rgba(124, 58, 237, 0.38)',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200/90 dark:bg-amber-950/75 dark:text-amber-300 dark:border-amber-700/75',
    connectorStroke: 'rgba(124, 58, 237, 0.24)',
    pillShadow:
      '0 10px 30px -10px rgba(124, 58, 237, 0.16), 0 4px 12px -4px rgba(217, 119, 6, 0.1)',
  },
};
