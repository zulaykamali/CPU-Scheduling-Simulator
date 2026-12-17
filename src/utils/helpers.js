/**
 * Helper utilities
 * Tanggung jawab: Format angka, pewarnaan blok proses, dan generator preset data contoh.
 */

export const Helpers = {
  // Palet warna proses yang kontras dan elegan untuk tema dark mode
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
