export const colors = {
  chocolate: '#2D1810',
  ink: '#22140F',
  walnut: '#8B684B',
  cream: '#F5EDE3',
  ivory: '#FAF8F4',
  beige: '#E9DCCB',
  gold: '#C49A5A',
  goldLight: '#E3C591',
  goldText: '#9A7230', // gold for text on light backgrounds (readable contrast)
  goldDeep: '#A87E3F',
  muted: '#6E5645',
  line: '#DCCDB8',
  white: '#FFFFFF',
  danger: '#9B2C2C',
  success: '#2F6B3F',
} as const;

export const fonts = {
  display: 'PlayfairDisplay_400Regular',
  displayBold: 'PlayfairDisplay_500Medium',
  displayItalic: 'PlayfairDisplay_400Regular_Italic',
  body: 'DMSans_400Regular',
  bodyMedium: 'DMSans_500Medium',
  bodySemi: 'DMSans_600SemiBold',
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const radius = { sm: 2, md: 4, lg: 6, pill: 999 } as const;
