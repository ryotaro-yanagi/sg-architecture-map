export type NeutralColorTokens = {
  canvas: string
  surface: string
  subtleSurface: string
  border: string
}

export type TypographyColorTokens = {
  primary: string
  secondary: string
  geographicPrimary: string
  geographicSecondary: string
  geographicWater: string
  geographicHalo: string
  architectureLabel: string
}

export type InteractionColorTokens = {
  identity: string
  primaryAction: string
  hover: string
  pressed: string
  selectedBackground: string
  selectedIndicator: string
  focus: string
}

export type ArchitectureColorTokens = {
  cultureCivic: string
  mixedUse: string
  commercial: string
  education: string
  hospitality: string
  residential: string
  genericFill: string
  categoryGlyph: string
  genericGlyph: string
  markerOutline: string
}

export type GeographicColorTokens = {
  background: string
  residential: string
  park: string
  wood: string
  grass: string
  water: string
  waterway: string
  roadMinor: string
  roadMajor: string
  roadMotorway: string
  roadCasing: string
  building: string
  buildingOutline: string
}

export type ColorSchemeTokens = {
  neutral: NeutralColorTokens
  typography: TypographyColorTokens
  interaction: InteractionColorTokens
  architecture: ArchitectureColorTokens
  geographic: GeographicColorTokens
}

export type ColorTokens = {
  day: ColorSchemeTokens
  night: ColorSchemeTokens
}

export type CoreUiColors = {
  background: string
  foreground: string
  accent: string
}

// The only independent production UI colors. All UI aliases and states below
// are derived from these values; map and architecture colors stay independent.
export const coreUiColorDefaults: Record<keyof ColorTokens, CoreUiColors> = {
  day: { background: '#FAFAFA', foreground: '#0A0A0A', accent: '#FF463A' },
  night: { background: '#1B211F', foreground: '#F2F4F0', accent: '#FF463A' },
}

const parseHex = (hex: string): [number, number, number] => [
  Number.parseInt(hex.slice(1, 3), 16),
  Number.parseInt(hex.slice(3, 5), 16),
  Number.parseInt(hex.slice(5, 7), 16),
]

const toHex = (value: number) => Math.round(value).toString(16).padStart(2, '0')

// Equivalent to placing foreground over background at the given opacity.
export const blendHex = (foreground: string, background: string, opacity: number): string => {
  const foregroundRgb = parseHex(foreground)
  const backgroundRgb = parseHex(background)
  return `#${foregroundRgb.map((channel, index) => (
    toHex(channel * opacity + backgroundRgb[index] * (1 - opacity))
  )).join('')}`.toUpperCase()
}

const relativeLuminance = (hex: string): number => {
  const channels = parseHex(hex).map(channel => {
    const value = channel / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

export const contrastRatio = (first: string, second: string): number => {
  const firstLuminance = relativeLuminance(first)
  const secondLuminance = relativeLuminance(second)
  return (Math.max(firstLuminance, secondLuminance) + 0.05) /
    (Math.min(firstLuminance, secondLuminance) + 0.05)
}

export const coreUiColorsFromTokens = (tokens: ColorSchemeTokens): CoreUiColors => ({
  background: tokens.neutral.canvas,
  foreground: tokens.typography.primary,
  accent: tokens.interaction.identity,
})

export const deriveUiColorScheme = (tokens: ColorSchemeTokens): ColorSchemeTokens => {
  const { background, foreground, accent } = coreUiColorsFromTokens(tokens)
  return {
    ...tokens,
    neutral: {
      canvas: background,
      surface: background,
      subtleSurface: blendHex(foreground, background, 0.06),
      border: blendHex(foreground, background, 0.20),
    },
    typography: {
      ...tokens.typography,
      primary: foreground,
      secondary: blendHex(foreground, background, 0.68),
    },
    interaction: {
      identity: accent,
      primaryAction: accent,
      hover: blendHex(foreground, background, 0.07),
      pressed: blendHex(foreground, background, 0.12),
      selectedBackground: blendHex(accent, background, 0.12),
      selectedIndicator: accent,
      focus: accent,
    },
  }
}

export const deriveUiColorTokens = (tokens: ColorTokens): ColorTokens => ({
  day: deriveUiColorScheme(tokens.day),
  night: deriveUiColorScheme(tokens.night),
})

const createColorScheme = (
  core: CoreUiColors,
  mapTypography: Omit<TypographyColorTokens, 'primary' | 'secondary'>,
  architecture: ArchitectureColorTokens,
  geographic: GeographicColorTokens,
): ColorSchemeTokens => deriveUiColorScheme({
  neutral: {
    canvas: core.background,
    surface: core.background,
    subtleSurface: core.background,
    border: core.foreground,
  },
  typography: {
    primary: core.foreground,
    secondary: core.foreground,
    ...mapTypography,
  },
  interaction: {
    identity: core.accent,
    primaryAction: core.accent,
    hover: core.background,
    pressed: core.background,
    selectedBackground: core.background,
    selectedIndicator: core.accent,
    focus: core.accent,
  },
  architecture,
  geographic,
})

// Shared defaults are authored once; semantic keys remain independent in
// Color Lab v1 and its JSON contract until the symbol study is complete.
const sharedCategoryDefaults = {
  cultureCivic: '#FF3B32',
  mixedUse: '#A5E3E8',
  commercial: '#51A0D9',
  education: '#FFE030',
  hospitality: '#9550A8',
  residential: '#F59A36',
} as const

const dayMapBase = {
  land: '#F2F0ED',
  green: '#97E5A6',
  water: '#E1E8EE',
  building: '#E4E2DF',
  road: '#FEFEFE',
  label: '#515552',
} as const

const nightMapBase = {
  land: '#25271F',
  green: '#3B4630',
  building: '#71505A',
} as const

// Color Lab starts from these shared defaults; preview edits do not modify source.
export const defaultColorTokens: ColorTokens = {
  day: createColorScheme(
    coreUiColorDefaults.day,
    {
      geographicPrimary: dayMapBase.label,
      geographicSecondary: dayMapBase.label,
      geographicWater: '#85C8E1',
      geographicHalo: '#EAEAEA',
      architectureLabel: dayMapBase.label
    },
    {
      ...sharedCategoryDefaults,
      genericFill: '#52AE54',
      categoryGlyph: '#FFFFFF',
      genericGlyph: '#FFFFFF',
      markerOutline: '#FFFFFF'
    },
    {
      background: dayMapBase.land,
      residential: dayMapBase.land,
      park: dayMapBase.green,
      wood: '#9CDF9D',
      grass: dayMapBase.green,
      water: dayMapBase.water,
      waterway: dayMapBase.water,
      roadMinor: '#ECEBE1',
      roadMajor: dayMapBase.road,
      roadMotorway: '#B6B5B8',
      roadCasing: dayMapBase.road,
      building: dayMapBase.building,
      buildingOutline: dayMapBase.building
    },
  ),
  night: createColorScheme(
    coreUiColorDefaults.night,
    {
      geographicPrimary: '#E6DECD',
      geographicSecondary: '#C5B9A0',
      geographicWater: '#C2DBD2',
      geographicHalo: nightMapBase.land,
      architectureLabel: '#F2F4F0'
    },
    {
      ...sharedCategoryDefaults,
      genericFill: '#35946B',
      categoryGlyph: '#000000',
      genericGlyph: '#000000',
      markerOutline: '#000000'
    },
    {
      background: nightMapBase.land,
      residential: '#292B22',
      park: nightMapBase.green,
      wood: '#525333',
      grass: nightMapBase.green,
      water: '#344D4A',
      waterway: '#54746C',
      roadMinor: '#35382D',
      roadMajor: '#45483B',
      roadMotorway: '#515346',
      roadCasing: nightMapBase.land,
      building: nightMapBase.building,
      buildingOutline: nightMapBase.building
    },
  ),
}

export const cloneColorTokens = (tokens: ColorTokens = defaultColorTokens): ColorTokens =>
  structuredClone(tokens)

// Adopted study direction: four authored colors per appearance. All neutral
// cartographic surfaces are derived from the same paper / ink pair.
export const interactionBaseColors = {
  day: { paper: '#FAFAFA', ink: '#454545', nature: '#B9D69E', key: '#B9444C' },
  night: { paper: '#202020', ink: '#D5D5D5', nature: '#42563C', key: '#FF8589' },
} as const

export const createInteractionStudyTokens = (): ColorTokens => {
  const result = cloneColorTokens()
  for (const scheme of ['day', 'night'] as const) {
    const day = scheme === 'day'
    const { paper, ink, nature, key } = interactionBaseColors[scheme]
    const neutral = (amount: number) => blendHex(ink, paper, amount)
    const land = neutral(day ? 0.07 : 0.05)
    const water = neutral(day ? 0.15 : 0.116)
    const building = neutral(day ? 0.17 : 0.265)
    const label = neutral(day ? 0.82 : 0.92)
    result[scheme] = createColorScheme(
      { background: paper, foreground: ink, accent: key },
      {
        geographicPrimary: label, geographicSecondary: label,
        geographicWater: label, geographicHalo: land, architectureLabel: ink,
      },
      {
        cultureCivic: ink, mixedUse: ink, commercial: ink,
        education: ink, hospitality: ink, residential: ink, genericFill: ink,
        categoryGlyph: paper, genericGlyph: paper, markerOutline: paper,
      },
      {
        background: land, residential: land, park: nature, grass: nature,
        wood: blendHex(ink, nature, 0.08),
        water, waterway: water, building, buildingOutline: building,
        roadMinor: neutral(day ? 0.035 : 0.12),
        roadMajor: neutral(day ? 0 : 0.20),
        roadMotorway: neutral(day ? 0.31 : 0.29), roadCasing: land,
      },
    )
  }
  return result
}

// Preserve the Color Lab v1 envelope and every legacy token key. Older v1
// exports that predate interaction.identity continue to use the default accent.
export const parseColorPaletteV1 = (raw: string): ColorTokens => {
  const value: unknown = JSON.parse(raw)
  if (!value || typeof value !== 'object') throw new Error('Invalid JSON palette.')
  const record = value as Record<string, unknown>
  if (record.schemaVersion !== 1) throw new Error('Unsupported palette version (expected 1).')
  const result = {} as ColorTokens

  for (const scheme of ['day', 'night'] as const) {
    const schemeData = record[scheme]
    if (!schemeData || typeof schemeData !== 'object') throw new Error(`Missing ${scheme} palette.`)
    const schemeRecord = schemeData as Record<string, unknown>
    const next = {} as ColorSchemeTokens

    for (const group of Object.keys(defaultColorTokens[scheme]) as (keyof ColorSchemeTokens)[]) {
      const groupData = schemeRecord[group]
      if (!groupData || typeof groupData !== 'object') throw new Error(`Missing ${scheme}.${group}.`)
      const groupRecord = groupData as Record<string, unknown>
      const validated: Record<string, string> = {}

      for (const token of Object.keys(defaultColorTokens[scheme][group])) {
        const color = group === 'interaction' && token === 'identity' && groupRecord[token] === undefined
          ? defaultColorTokens[scheme].interaction.identity
          : groupRecord[token]
        if (typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color)) {
          throw new Error(`Invalid color at ${scheme}.${group}.${token}`)
        }
        validated[token] = color.toUpperCase()
      }
      Object.assign(next, { [group]: validated })
    }
    result[scheme] = next
  }

  return deriveUiColorTokens(result)
}

// Developer Color Lab draft. Keep independent from production appearance preferences.
const draftStorageKey = 'sgm-color-lab-draft-v1'
export const readColorLabDraft = (): ColorTokens => {
  try {
    const raw = window.localStorage.getItem(draftStorageKey)
    if (!raw) return cloneColorTokens()
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return cloneColorTokens()
    const candidate = parsed as Record<string, unknown>
    for (const scheme of ['day', 'night'] as const) {
      const schemeData = candidate[scheme] as Record<string, unknown> | undefined
      if (!schemeData || typeof schemeData !== 'object') return cloneColorTokens()
      for (const group of Object.keys(defaultColorTokens[scheme]) as (keyof ColorSchemeTokens)[]) {
        const groupData = schemeData[group] as Record<string, unknown> | undefined
        if (!groupData || typeof groupData !== 'object') return cloneColorTokens()
        for (const token of Object.keys(defaultColorTokens[scheme][group])) {
          const color = groupData[token]
          if (typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color)) return cloneColorTokens()
        }
      }
    }
    return deriveUiColorTokens(candidate as unknown as ColorTokens)
  } catch { return cloneColorTokens() }
}
export const saveColorLabDraft = (tokens: ColorTokens): void => {
  try { window.localStorage.setItem(draftStorageKey, JSON.stringify(deriveUiColorTokens(tokens))) }
  catch { /* Storage may be unavailable in private browsing. Export JSON remains available. */ }
}

export const colorTokenCssVariables = (tokens: ColorSchemeTokens): Record<`--${string}`, string> => {
  const derived = deriveUiColorScheme(tokens)
  const { background, foreground, accent } = coreUiColorsFromTokens(derived)
  const onAccent = contrastRatio(foreground, accent) >= contrastRatio(background, accent)
    ? foreground
    : background
  return {
    '--ui-background': background,
    '--ui-foreground': foreground,
    '--ui-accent': accent,
    '--on-accent': onAccent,
    '--accent-hover': blendHex(onAccent, accent, 0.10),
    '--accent-pressed': blendHex(onAccent, accent, 0.18),
    '--paper': background,
    '--paper-strong': derived.neutral.surface,
    '--system-soft': derived.neutral.subtleSurface,
    '--line': derived.neutral.border,
    '--ink': foreground,
    '--muted': derived.typography.secondary,
    '--accent': accent,
    '--identity': accent,
    '--interaction-hover': derived.interaction.hover,
    '--interaction-pressed': derived.interaction.pressed,
    '--interaction-selected-background': derived.interaction.selectedBackground,
    '--interaction-selected-indicator': derived.interaction.selectedIndicator,
    '--focus-ring': accent,
  }
}
