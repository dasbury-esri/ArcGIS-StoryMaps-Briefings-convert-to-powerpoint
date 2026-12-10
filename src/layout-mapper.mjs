export const SLIDE = {
  width: 13.333,
  height: 7.5,
  margin: 0.48,
};

export const COLORS = {
  bg: '111417',
  panel: '1F2529',
  panelAlt: 'E8ECEF',
  text: 'F7F4ED',
  muted: 'C7CED3',
  ink: '111417',
  accent: '7BC6A4',
  warning: 'F1B85B',
};

export function layoutRegions(layout) {
  if (layout === 'cover') {
    return {
      media: { x: 0, y: 0, w: SLIDE.width, h: SLIDE.height },
      panel: { x: 0.6, y: 0.65, w: 5.25, h: 2.35 },
    };
  }

  if (layout === 'double') {
    return {
      title: { x: SLIDE.margin, y: 0.35, w: 12.35, h: 0.75 },
      left: { x: SLIDE.margin, y: 1.25, w: 5.95, h: 5.85 },
      right: { x: 6.9, y: 1.25, w: 5.95, h: 5.85 },
    };
  }

  if (layout === 'section-single') {
    return {
      title: { x: 0.95, y: 2.2, w: 11.4, h: 1.25 },
      subtitle: { x: 1.05, y: 3.65, w: 10.8, h: 1.55 },
    };
  }

  return {
    full: { x: 0.65, y: 0.55, w: 12.05, h: 6.4 },
    title: { x: 0.85, y: 0.55, w: 11.65, h: 0.6 },
  };
}