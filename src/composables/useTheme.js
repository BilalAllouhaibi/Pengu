import { ref } from 'vue'

export const THEMES = {
  dark: {
    label: 'Antarctic Night',
    emoji: '🌑',
    preview: ['#0f0f0f', '#ff8c00', '#f0ece4', '#888880'],
    vars: {
      '--bg-primary': '#0f0f0f',
      '--bg-secondary': '#141414',
      '--bg-card': '#1a1a1a',
      '--bg-overlay': 'rgba(0,0,0,0.75)',
      '--text-primary': '#f0ece4',
      '--text-secondary': '#888880',
      '--accent-primary': '#ff8c00',
      '--accent-hover': '#ffaa33',
      '--accent-secondary': '#d4cfc6',
      '--accent-glow': 'rgba(255,140,0,0.5)',
      '--border-color': '#2a2a2a',
      '--shadow-color': 'rgba(0,0,0,0.6)',
    },
  },
  light: {
    label: 'Arctic Day',
    emoji: '☀️',
    preview: ['#f4f4f2', '#ff7700', '#e8e4dc', '#0a1628'],
    vars: {
      '--bg-primary': '#f4f4f2',
      '--bg-secondary': '#ebebea',
      '--bg-card': '#ffffff',
      '--bg-elevated': '#f9f9f8',
      '--bg-overlay': 'rgba(0,0,0,0.4)',
      '--text-primary': '#0a0a08',
      '--text-secondary': '#5a5a55',
      '--text-muted': '#9a9a95',
      '--accent-primary': '#ff7700',
      '--accent-hover': '#ff9933',
      '--accent-secondary': '#888880',
      '--accent-glow': 'rgba(255,119,0,0.25)',
      '--accent-glow-subtle': 'rgba(255,119,0,0.12)',
      '--accent-glow-light': 'rgba(255,119,0,0.08)',
      '--accent-glow-medium': 'rgba(255,119,0,0.25)',
      '--modal-backdrop': 'rgba(0,0,0,0.6)',
      '--shadow-2xl': '0 32px 80px rgba(0,0,0,0.2)',
      '--border-color': '#e0e0de',
      '--border-subtle': '#ebebea',
      '--shadow-color': 'rgba(0,0,0,0.08)',
    },
  },
}

export const DEFAULT_PALETTE = {
  bgPrimary: '#1a2f4a',
  bgCard: '#1e3a5a',
  accentPrimary: '#5b8dee',
  accentSecondary: '#00ccee',
  textPrimary: '#e8f4ff',
}

// Keep for backward compat with any code still importing this name
export const DEFAULT_CUSTOM_PALETTE = DEFAULT_PALETTE

function hexAlpha(hex, alpha) {
  const a = Math.round(alpha * 255).toString(16).padStart(2, '0')
  return hex + a
}

function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r},${g},${b},${alpha})`
}

function lightenHex(hex, amount) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  const lr = Math.min(255, Math.round(r + (255 - r) * amount))
  const lg = Math.min(255, Math.round(g + (255 - g) * amount))
  const lb = Math.min(255, Math.round(b + (255 - b) * amount))
  return `#${lr.toString(16).padStart(2, '0')}${lg.toString(16).padStart(2, '0')}${lb.toString(16).padStart(2, '0')}`
}

export function paletteToVars(p) {
  return {
    '--bg-primary': p.bgPrimary,
    '--bg-secondary': p.bgPrimary,
    '--bg-card': p.bgCard,
    '--bg-elevated': lightenHex(p.bgCard, 0.08),
    '--bg-overlay': 'rgba(0,0,0,0.6)',
    '--text-primary': p.textPrimary,
    '--text-secondary': hexAlpha(p.textPrimary, 0.65),
    '--text-muted': hexAlpha(p.textPrimary, 0.4),
    '--accent-primary': p.accentPrimary,
    '--accent-hover': lightenHex(p.accentPrimary, 0.2),
    '--accent-secondary': p.accentSecondary,
    '--accent-glow': hexToRgba(p.accentPrimary, 0.5),
    '--accent-glow-subtle': hexToRgba(p.accentPrimary, 0.12),
    '--accent-glow-light': hexToRgba(p.accentPrimary, 0.08),
    '--accent-glow-medium': hexToRgba(p.accentPrimary, 0.25),
    '--border-color': hexAlpha(p.accentSecondary, 0.3),
    '--shadow-color': 'rgba(0,0,0,0.4)',
  }
}

// ── Singleton state ──────────────────────────────────────────────────────────

const currentTheme = ref(localStorage.getItem('pengu-theme') || 'dark')

const savedThemes = ref(
  JSON.parse(localStorage.getItem('pengu-saved-themes') || '[]')
)

// Legacy single-custom-palette support
const customPalette = ref(
  JSON.parse(localStorage.getItem('pengu-custom-palette') || JSON.stringify(DEFAULT_PALETTE))
)

function _persistSavedThemes() {
  localStorage.setItem('pengu-saved-themes', JSON.stringify(savedThemes.value))
}

function applyTheme() {
  let vars
  if (THEMES[currentTheme.value]) {
    vars = THEMES[currentTheme.value].vars
  } else if (currentTheme.value === 'custom') {
    // legacy
    vars = paletteToVars(customPalette.value)
  } else {
    const saved = savedThemes.value.find(t => t.id === currentTheme.value)
    vars = saved ? paletteToVars(saved.palette) : THEMES.dark.vars
  }
  const root = document.documentElement
  Object.entries(vars).forEach(([key, val]) => root.style.setProperty(key, val))
}

function setTheme(id) {
  currentTheme.value = id
  localStorage.setItem('pengu-theme', id)
  applyTheme()
}

// ── Saved theme CRUD ─────────────────────────────────────────────────────────

function createTheme(name = 'My Theme') {
  const id = 'saved_' + Date.now()
  savedThemes.value.push({ id, name, palette: { ...DEFAULT_PALETTE } })
  _persistSavedThemes()
  setTheme(id)
  return id
}

function updateSavedTheme(id, key, value) {
  const theme = savedThemes.value.find(t => t.id === id)
  if (!theme) return
  theme.palette[key] = value
  _persistSavedThemes()
  if (currentTheme.value === id) applyTheme()
}

function renameSavedTheme(id, name) {
  const theme = savedThemes.value.find(t => t.id === id)
  if (!theme) return
  theme.name = name
  _persistSavedThemes()
}

function deleteSavedTheme(id) {
  savedThemes.value = savedThemes.value.filter(t => t.id !== id)
  _persistSavedThemes()
  if (currentTheme.value === id) setTheme('dark')
}

// Legacy single-palette updater
function updateCustomPalette(key, value) {
  customPalette.value[key] = value
  localStorage.setItem('pengu-custom-palette', JSON.stringify(customPalette.value))
  if (currentTheme.value === 'custom') applyTheme()
}

export function useTheme() {
  return {
    currentTheme,
    savedThemes,
    customPalette,
    DEFAULT_PALETTE,
    DEFAULT_CUSTOM_PALETTE: DEFAULT_PALETTE,
    setTheme,
    createTheme,
    updateSavedTheme,
    renameSavedTheme,
    deleteSavedTheme,
    updateCustomPalette,
    applyTheme,
  }
}
