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

// Soft Polychromy: the user's preferred seven-color reference, adapted by
// appearance and surface area. A darker red shade is used for thin controls.
export const softPolychromy = {
  day: { paper: '#F2F0E8', ink: '#354C4D', nature: '#B5D49B', forest: '#86BBA5', water: '#A4CAD9', red: '#E65B4D', sun: '#EACB65' },
  night: { paper: '#202D2E', ink: '#DCE7DD', nature: '#3E5540', forest: '#35594F', water: '#30494F', red: '#FF9385', sun: '#EACB65' },
} as const
export const interactionBaseColors = {
  day: { ...softPolychromy.day, key: blendHex('#000000', softPolychromy.day.red, 0.34) },
  night: { ...softPolychromy.night, key: softPolychromy.night.red },
} as const

export const createInteractionStudyTokens = (): ColorTokens => {
  const result = cloneColorTokens()
  for (const scheme of ['day', 'night'] as const) {
    const day = scheme === 'day'
    const { paper, ink, nature, forest, water: blue, key } = interactionBaseColors[scheme]
    const neutral = (amount: number) => blendHex(ink, paper, amount)
    const land = neutral(day ? 0.04 : 0.05)
    const water = day ? blendHex(blue, paper, 0.5) : blue
    const building = neutral(day ? 0.13 : 0.20)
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
        wood: forest,
        water, waterway: water, building, buildingOutline: building,
        roadMinor: neutral(day ? 0.015 : 0.12),
        roadMajor: neutral(day ? 0 : 0.20),
        roadMotorway: neutral(day ? 0.24 : 0.25), roadCasing: land,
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

// Opt-in colour proofs on the integrated map. A tool and the mark it leaves
// share one ink. Land cover and user records never share a colour key.
export type MapInks = {
  explore: string; trace: string; voices: string; location: string
}
type Proof = MapInks & {
  paper: string; water: string; park: string; wood: string
  ink: string; label: string; road: string
}
const printPairs = {
  coast: {
    day: {
      paper:'#F8F5EB', water:'#C2DEE6', park:'#DCE9BF', wood:'#BBDAC8',
      ink:'#252D39', label:'#505961', road:'#DBDCD4',
      explore:'#244CC7', trace:'#CE3B22', voices:'#007467', location:'#98520B',
    },
    night: {
      paper:'#1E2430', water:'#253C4C', park:'#353F36', wood:'#2C493F',
      ink:'#FBF3D9', label:'#C6CECA', road:'#3F4652',
      explore:'#9CBFFF', trace:'#FF9474', voices:'#6FE2BE', location:'#FFD064',
    },
  },
  tint: {
    day: {
      paper:'#FFF6D9', water:'#F0D3D9', park:'#E4EBAD', wood:'#C2DAA7',
      ink:'#2F302C', label:'#55534C', road:'#E3DABF',
      explore:'#006046', trace:'#C51B59', voices:'#5842BC', location:'#995109',
    },
    night: {
      paper:'#292429', water:'#49313F', park:'#404228', wood:'#324638',
      ink:'#FFF5DC', label:'#D8CABC', road:'#4A4341',
      explore:'#77E3B9', trace:'#FF90AD', voices:'#C4ACFF', location:'#FFD363',
    },
  },
  signal: {
    day: {
      paper:'#F6F5F4', water:'#D4D4F1', park:'#E6E6EE', wood:'#D8DAE6',
      ink:'#25233B', label:'#595769', road:'#DDDBE0',
      explore:'#C53813', trace:'#4033CA', voices:'#922373', location:'#006F76',
    },
    night: {
      paper:'#211F30', water:'#353356', park:'#383845', wood:'#404257',
      ink:'#FAF5EA', label:'#CDC9E5', road:'#474455',
      explore:'#FF9366', trace:'#B2ABFF', voices:'#FFA2D8', location:'#63DFC6',
    },
  },
} satisfies Record<string, Record<keyof ColorTokens, Proof>>

export const previewPrint = (key: string | null) => {
  if (key !== 'coast' && key !== 'tint' && key !== 'signal') return null
  const inks = printPairs[key]
  const tokens = createInteractionStudyTokens()
  for (const scheme of ['day', 'night'] as const) {
    const {paper, ink, label, road, park, wood, water, explore} = inks[scheme]
    const building = blendHex(ink, paper, scheme === 'day' ? .085 : .105)
    const minor = blendHex(ink, paper, scheme === 'day' ? .032 : .055)
    tokens[scheme] = createColorScheme(
      {background:paper, foreground:ink, accent:explore},
      {geographicPrimary:label, geographicSecondary:label, geographicWater:label,
       geographicHalo:paper, architectureLabel:ink},
      {...tokens[scheme].architecture, cultureCivic:explore, mixedUse:explore,
       commercial:explore, education:explore, hospitality:explore, residential:explore,
       genericFill:explore, categoryGlyph:paper, genericGlyph:paper, markerOutline:paper},
      {background:paper, residential:paper, park, grass:park, wood, water, waterway:water,
       roadMinor:minor, roadMajor:scheme === 'day' ? '#FFFEFA' : road, roadMotorway:road,
       roadCasing:paper, building, buildingOutline:building},
    )
  }
  return { key, inks, tokens }
}
