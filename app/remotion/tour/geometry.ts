export const L = {
  window: { x: 120, y: 60, w: 1040, h: 680, r: 18 },
  chrome: { h: 44 },
  sidebar: { x: 120, y: 104, w: 200, h: 636 },
  main:    { x: 320, y: 104, w: 840, h: 636 },

  // Sidebar nav items — 3 items matching the 3 narrative scenes
  sidebarItems: [
    { label: 'Resume',  icon: 'FileText',  y: 185 },
    { label: 'Matches', icon: 'LayoutList', y: 233 },
    { label: 'Letters', icon: 'PenLine',   y: 281 },
  ],

  // Drop zone inside main panel
  dropZone: { x: 400, y: 220, w: 480, h: 300, cx: 640, cy: 370 },

  // Job card slots (top-left of each card)
  jobCard: (i: number) => ({ x: 320, y: 170 + i * 118, w: 840, h: 108 }),

  // Drawer (company intel)
  drawer: { x: 740, y: 104, w: 420, h: 636 },

  // Cover letter editor
  editor: { x: 320, y: 104, w: 840, h: 636 },

  // Callout positions — in the bottom 80px of the content panel (y:660–720).
  // That zone is empty in all 3 scenes, so callouts float without overlapping content.
  // side='right': left = x+18, width=160 → right=x+178.
  // side='left':  left = x-178, width=160 → right=x-18.
  callout: {
    topLeft:    { x: 340, y: 118, side: 'right' as const },   // unused, kept for compat
    topRight:   { x: 950, y: 118, side: 'left'  as const },   // unused, kept for compat
    bottomLeft: { x: 350, y: 698, side: 'right' as const },   // left=368..528 ✓
    bottomRight:{ x: 850, y: 698, side: 'left'  as const },   // left=672..832 ✓
  },
} as const
