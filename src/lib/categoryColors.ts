export const CATEGORY_COLORS: Record<string, { hex: string; label: string }> = {
  cyan:     { hex: '#00f5ff', label: 'Neon Cyan'    },
  sky:      { hex: '#00aaff', label: 'Elektrik Mavi' },
  blue:     { hex: '#0055ff', label: 'Derin Mavi'   },
  violet:   { hex: '#7700ff', label: 'Derin Mor'    },
  purple:   { hex: '#bf00ff', label: 'Neon Mor'     },
  lavender: { hex: '#aa66ff', label: 'Lavanta'      },
  pink:     { hex: '#ff00aa', label: 'Hot Pink'     },
  rose:     { hex: '#ff3377', label: 'Gül Kırmızı'  },
  red:      { hex: '#ff003c', label: 'Neon Kırmızı' },
  crimson:  { hex: '#cc0033', label: 'Crimson'      },
  coral:    { hex: '#ff5533', label: 'Mercan'       },
  orange:   { hex: '#ff6600', label: 'Neon Turuncu' },
  gold:     { hex: '#ffaa00', label: 'Altın'        },
  yellow:   { hex: '#ffee00', label: 'Siber Sarı'   },
  lime:     { hex: '#aaff00', label: 'Neon Lime'    },
  green:    { hex: '#00ff88', label: 'Neon Yeşil'   },
  teal:     { hex: '#00ffcc', label: 'Teal'         },
  slate:    { hex: '#7788aa', label: 'Gri Mavi'     },
}

export const COLOR_KEYS = Object.keys(CATEGORY_COLORS)

export function getCategoryColor(color: string): { hex: string; label: string } {
  return CATEGORY_COLORS[color] ?? CATEGORY_COLORS['slate']
}
