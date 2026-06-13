// Mobile responsive utilities for QMS

export const RESPONSIVE_CLASSES = {
  // Container
  container: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8',
  
  // Grid layouts
  gridCols1: 'grid grid-cols-1',
  gridCols2: 'grid grid-cols-1 sm:grid-cols-2',
  gridCols3: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  gridCols4: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  
  // Table responsive
  tableWrapper: 'overflow-x-auto',
  table: 'min-w-full divide-y divide-gray-200',
  
  // Form responsive
  formGrid: 'grid grid-cols-1 gap-4 sm:grid-cols-2',
  formActions: 'flex flex-col sm:flex-row gap-2',
  
  // Card responsive
  card: 'bg-white rounded-lg shadow p-4 sm:p-6',
  
  // Button responsive
  button: 'w-full sm:w-auto px-4 py-2',
  buttonGroup: 'flex flex-col sm:flex-row gap-2',
  
  // Text responsive
  heading: 'text-xl sm:text-2xl font-bold',
  subheading: 'text-lg sm:text-xl font-semibold',
  
  // Navigation
  nav: 'flex flex-col sm:flex-row gap-2',
  sidebar: 'w-full sm:w-64',
  
  // Modal responsive
  modal: 'fixed inset-0 z-50 flex items-center justify-center p-4',
  modalContent: 'bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto',
} as const;

// Breakpoint detection hook for client components
export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
} as const;
