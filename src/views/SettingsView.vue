<template>
  <div class="settings page">
    <h1 class="settings-title">Settings</h1>

    <!-- ── Built-in themes ───────────────────────────────────────────────── -->
    <section class="section">
      <h2 class="section-label">Built-in Themes</h2>
      <div class="theme-grid">
        <button
          v-for="(theme, key) in THEMES"
          :key="key"
          class="theme-card"
          :class="{ active: currentTheme === key }"
          @click="pickBuiltin(key)"
        >
          <div class="theme-preview">
            <span
              v-for="color in theme.preview"
              :key="color"
              class="swatch"
              :style="{ background: color }"
            />
          </div>
          <div class="theme-card-label">
            <span class="theme-emoji">{{ theme.emoji }}</span>
            <span>{{ theme.label }}</span>
          </div>
          <div v-if="currentTheme === key" class="active-badge">Active</div>
        </button>
      </div>
    </section>

    <!-- ── My Themes ─────────────────────────────────────────────────────── -->
    <section class="section">
      <h2 class="section-label">My Themes</h2>

      <div class="theme-grid">
        <button
          v-for="theme in savedThemes"
          :key="theme.id"
          class="theme-card saved-card"
          :class="{ active: currentTheme === theme.id, editing: editingId === theme.id }"
          @click="selectSaved(theme.id)"
        >
          <div class="theme-preview">
            <span
              v-for="color in paletteSwatches(theme.palette)"
              :key="color"
              class="swatch"
              :style="{ background: color }"
            />
          </div>
          <div class="theme-card-label">
            <span class="theme-emoji">🎨</span>
            <span class="saved-name">{{ theme.name }}</span>
          </div>
          <div v-if="currentTheme === theme.id" class="active-badge">Active</div>
          <button
            class="card-delete"
            title="Delete theme"
            @click.stop="confirmDelete(theme)"
          >
            <i class="fas fa-trash"></i>
          </button>
        </button>

        <!-- New theme card -->
        <button class="theme-card new-card" @click="handleCreate">
          <div class="new-icon"><i class="fas fa-plus"></i></div>
          <div class="theme-card-label">New Theme</div>
        </button>
      </div>

      <!-- ── Editor panel ───────────────────────────────────────────────── -->
      <Transition name="editor-slide">
        <div v-if="editingTheme" class="editor-panel">

          <div class="editor-top">
            <div class="editor-name-row">
              <i class="fas fa-palette editor-icon"></i>
              <input
                ref="nameInputRef"
                class="editor-name"
                :value="editingTheme.name"
                maxlength="40"
                placeholder="Theme name…"
                @input="renameSavedTheme(editingTheme.id, $event.target.value)"
              />
            </div>
            <div class="editor-swatches">
              <span
                v-for="color in paletteSwatches(editingTheme.palette)"
                :key="color"
                class="swatch swatch--lg"
                :style="{ background: color }"
              />
            </div>
          </div>

          <div class="color-grid">
            <label
              v-for="picker in colorPickers"
              :key="picker.key"
              class="color-row"
            >
              <div class="color-info">
                <span class="color-name">{{ picker.label }}</span>
                <span class="color-desc">{{ picker.desc }}</span>
              </div>
              <div class="color-input-wrap">
                <div
                  class="color-swatch-btn"
                  :style="{ background: editingTheme.palette[picker.key] }"
                >
                  <input
                    type="color"
                    :value="editingTheme.palette[picker.key]"
                    @input="updateSavedTheme(editingTheme.id, picker.key, $event.target.value)"
                  />
                </div>
                <span class="hex-value">{{ editingTheme.palette[picker.key] }}</span>
              </div>
            </label>
          </div>

        </div>
      </Transition>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'
import { useTheme, THEMES } from '@/composables/useTheme'

const {
  currentTheme,
  savedThemes,
  setTheme,
  createTheme,
  updateSavedTheme,
  renameSavedTheme,
  deleteSavedTheme,
} = useTheme()

const editingId    = ref(null)
const nameInputRef = ref(null)

const editingTheme = computed(() =>
  editingId.value ? savedThemes.value.find(t => t.id === editingId.value) ?? null : null
)

const colorPickers = [
  { key: 'bgPrimary',       label: 'Background',  desc: 'Main page background' },
  { key: 'bgCard',          label: 'Surface',      desc: 'Cards & player background' },
  { key: 'accentPrimary',   label: 'Accent',       desc: 'Buttons, highlights & icons' },
  { key: 'accentSecondary', label: 'Accent 2',     desc: 'Borders & secondary highlights' },
  { key: 'textPrimary',     label: 'Text',         desc: 'Primary text color' },
]

function paletteSwatches(palette) {
  return [palette.bgPrimary, palette.accentPrimary, palette.accentSecondary, palette.textPrimary]
}

function pickBuiltin(key) {
  editingId.value = null
  setTheme(key)
}

function selectSaved(id) {
  setTheme(id)
  editingId.value = editingId.value === id ? null : id
}

async function handleCreate() {
  const count = savedThemes.value.length + 1
  const id = createTheme(`My Theme ${count}`)
  editingId.value = id
  await nextTick()
  nameInputRef.value?.focus()
  nameInputRef.value?.select()
}

function confirmDelete(theme) {
  if (confirm(`Delete "${theme.name}"?`)) {
    if (editingId.value === theme.id) editingId.value = null
    deleteSavedTheme(theme.id)
  }
}
</script>

<style scoped>
.settings {
  max-width: 700px;
  margin: 0 auto;
  padding: calc(56px + var(--sp-6)) var(--sp-8) var(--sp-12);
}

.settings-title {
  font-size: var(--fs-2xl);
  font-weight: var(--fw-bold);
  color: var(--text-primary);
  letter-spacing: -0.02em;
  margin-bottom: var(--sp-8);
}

/* ── Section ─────────────────────────────────────────────── */
.section {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--r-2xl);
  padding: var(--sp-6);
  margin-bottom: var(--sp-5);
  box-shadow: var(--shadow-md);
}

.section-label {
  font-size: var(--fs-xs);
  font-weight: var(--fw-semibold);
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  margin-bottom: var(--sp-4);
}

/* ── Theme grid ──────────────────────────────────────────── */
.theme-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: var(--sp-3);
}

.theme-card {
  position: relative;
  background: var(--bg-elevated);
  border: 2px solid var(--border-color);
  border-radius: var(--r-xl);
  padding: var(--sp-4) var(--sp-3);
  cursor: pointer;
  transition: border-color var(--transition), transform var(--transition), box-shadow var(--transition);
  text-align: center;
  color: var(--text-primary);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-3);
}

.theme-card:hover {
  border-color: var(--accent-secondary);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.theme-card.active {
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 1px var(--accent-primary), var(--shadow-md);
}

.theme-card.editing {
  border-color: var(--accent-primary);
  background: var(--bg-primary);
}

/* ── Swatches ────────────────────────────────────────────── */
.theme-preview {
  display: flex;
  gap: 4px;
  justify-content: center;
}

.swatch {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 1px solid var(--border-color);
  flex-shrink: 0;
}

.swatch--lg {
  width: 28px;
  height: 28px;
}

/* ── Card label ──────────────────────────────────────────── */
.theme-card-label {
  font-size: var(--fs-xs);
  font-weight: var(--fw-semibold);
  color: var(--text-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--sp-1);
  width: 100%;
}

.theme-emoji { font-size: 1rem; }

.saved-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ── Active badge ────────────────────────────────────────── */
.active-badge {
  position: absolute;
  top: var(--sp-1);
  right: var(--sp-1);
  background: var(--accent-primary);
  color: var(--text-on-accent);
  font-size: 0.6rem;
  font-weight: var(--fw-bold);
  padding: 0.15em 0.55em;
  border-radius: var(--r-full);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

/* ── Delete button ───────────────────────────────────────── */
.card-delete {
  position: absolute;
  bottom: var(--sp-2);
  right: var(--sp-2);
  width: 1.6rem;
  height: 1.6rem;
  border-radius: 50%;
  background: var(--bg-overlay);
  color: var(--text-on-danger);
  border: none;
  font-size: 0.6rem;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  cursor: pointer;
  transition: opacity var(--transition), background var(--transition);
}

.saved-card:hover .card-delete { opacity: 1; }
.card-delete:hover { background: var(--color-danger); }

/* ── New theme card ──────────────────────────────────────── */
.new-card {
  border-style: dashed;
  color: var(--text-muted);
  min-height: 100px;
  justify-content: center;
}

.new-card:hover {
  border-color: var(--accent-primary);
  color: var(--accent-primary);
  transform: translateY(-2px);
}

.new-icon {
  font-size: var(--fs-xl);
  line-height: 1;
}

/* ── Editor panel ────────────────────────────────────────── */
.editor-panel {
  margin-top: var(--sp-5);
  background: var(--bg-elevated);
  border: 1px solid var(--accent-primary);
  border-radius: var(--r-xl);
  padding: var(--sp-5);
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
}

.editor-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-4);
  flex-wrap: wrap;
}

.editor-name-row {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  flex: 1;
  min-width: 0;
}

.editor-icon {
  color: var(--accent-primary);
  font-size: var(--fs-base);
  flex-shrink: 0;
}

.editor-name {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--r-lg);
  color: var(--text-primary);
  font-family: var(--font);
  font-size: var(--fs-md);
  font-weight: var(--fw-semibold);
  padding: var(--sp-2) var(--sp-3);
  outline: none;
  flex: 1;
  min-width: 0;
  transition: border-color var(--transition);
}

.editor-name:focus { border-color: var(--accent-primary); }

.editor-swatches {
  display: flex;
  gap: var(--sp-1);
  flex-shrink: 0;
}

/* ── Color rows ──────────────────────────────────────────── */
.color-grid {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}

.color-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--r-lg);
  padding: var(--sp-3) var(--sp-4);
  cursor: pointer;
  transition: border-color var(--transition);
}

.color-row:hover { border-color: var(--accent-primary); }

.color-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.color-name {
  font-size: var(--fs-sm);
  font-weight: var(--fw-semibold);
  color: var(--text-primary);
}

.color-desc {
  font-size: var(--fs-xs);
  color: var(--text-muted);
}

.color-input-wrap {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
}

/* Swatch acts as the visible color picker trigger */
.color-swatch-btn {
  position: relative;
  width: 2.2rem;
  height: 2.2rem;
  border-radius: var(--r-md);
  border: 2px solid var(--border-color);
  cursor: pointer;
  transition: border-color var(--transition), transform var(--transition);
  overflow: hidden;
  flex-shrink: 0;
}

.color-swatch-btn:hover {
  border-color: var(--accent-primary);
  transform: scale(1.1);
}

.color-swatch-btn input[type='color'] {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
  border: none;
  padding: 0;
}

.hex-value {
  font-size: var(--fs-xs);
  font-family: monospace;
  color: var(--text-muted);
  min-width: 6ch;
}

/* ── Editor transition ───────────────────────────────────── */
.editor-slide-enter-active,
.editor-slide-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.editor-slide-enter-from,
.editor-slide-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* ── Responsive ──────────────────────────────────────────── */
@media (max-width: 500px) {
  .theme-grid { grid-template-columns: repeat(2, 1fr); }
  .editor-top { flex-direction: column; align-items: flex-start; }
}
</style>
