<template>
  <div class="atp-wrapper" ref="wrapperRef">
    <slot :toggle="toggle" />

    <Teleport to="body">
      <Transition name="atp-pop">
        <div v-if="open" class="atp-menu" :style="menuStyle" ref="menuRef">
          <div class="atp-title">Add to playlist</div>

          <!-- Existing playlists -->
          <div class="atp-list">
            <button
              v-for="pl in playlists"
              :key="pl.id"
              class="atp-item"
              :class="{ added: isAdded(pl) }"
              @click="toggle_playlist(pl)"
            >
              <i :class="isAdded(pl) ? 'fas fa-check-circle' : 'far fa-circle'"></i>
              <span>{{ pl.name }}</span>
              <span class="atp-count">{{ pl.songs.length }}</span>
            </button>

            <p v-if="!playlists.length" class="atp-empty">No playlists yet</p>
          </div>

          <div class="atp-divider" />

          <!-- Create new -->
          <div v-if="!creating" class="atp-new-btn" @click="creating = true">
            <i class="fas fa-plus"></i>
            <span>New playlist</span>
          </div>

          <div v-else class="atp-create-row">
            <input
              ref="inputRef"
              v-model="newName"
              class="atp-input"
              placeholder="Playlist name…"
              maxlength="60"
              @keydown.enter="create"
              @keydown.esc="creating = false"
            />
            <button class="atp-create-confirm" @click="create" :disabled="!newName.trim()">
              <i class="fas fa-check"></i>
            </button>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { useStore } from 'vuex'

const props = defineProps({
  song: { type: Object, required: true },
})

const store      = useStore()
const open       = ref(false)
const creating   = ref(false)
const newName    = ref('')
const wrapperRef = ref(null)
const menuRef    = ref(null)
const inputRef   = ref(null)
const menuStyle  = ref({})

const playlists = computed(() => store.state.myplaylists.playlists)

function isAdded(pl) {
  return pl.songs.some(s => s.videoId === props.song.videoId)
}

function toggle_playlist(pl) {
  if (isAdded(pl)) {
    store.commit('myplaylists/removeSong', { playlistId: pl.id, videoId: props.song.videoId })
  } else {
    store.commit('myplaylists/addSong', { playlistId: pl.id, song: props.song })
  }
}

async function create() {
  const name = newName.value.trim()
  if (!name) return
  store.commit('myplaylists/create', name)
  const pl = store.state.myplaylists.playlists.at(-1)
  store.commit('myplaylists/addSong', { playlistId: pl.id, song: props.song })
  newName.value = ''
  creating.value = false
}

async function toggle() {
  open.value = !open.value
  if (open.value) {
    creating.value = false
    newName.value = ''
    await nextTick()
    const rect = wrapperRef.value.getBoundingClientRect()
    menuStyle.value = {
      position: 'fixed',
      bottom: `${window.innerHeight - rect.top + 8}px`,
      left: `${rect.left}px`,
      zIndex: 9999,
    }
  }
}

function onClickOutside(e) {
  if (!open.value) return
  const inWrapper = wrapperRef.value?.contains(e.target)
  const inMenu    = menuRef.value?.contains(e.target)
  if (!inWrapper && !inMenu) {
    open.value = false
    creating.value = false
  }
}

onMounted(() => document.addEventListener('mousedown', onClickOutside))
onUnmounted(() => document.removeEventListener('mousedown', onClickOutside))
</script>

<style scoped>
.atp-wrapper {
  position: relative;
  display: inline-flex;
}

.atp-menu {
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  border-radius: var(--r-xl);
  padding: var(--sp-2);
  min-width: 210px;
  max-width: 260px;
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  gap: var(--sp-1);
}

.atp-title {
  font-size: var(--fs-xs);
  font-weight: var(--fw-semibold);
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  padding: var(--sp-1) var(--sp-3) var(--sp-2);
}

.atp-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 200px;
  overflow-y: auto;
}

.atp-item {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  padding: var(--sp-2) var(--sp-3);
  border-radius: var(--r-md);
  border: none;
  background: none;
  color: var(--text-secondary);
  font-family: var(--font);
  font-size: var(--fs-sm);
  cursor: pointer;
  text-align: left;
  transition: background var(--transition), color var(--transition);
}

.atp-item:hover { background: var(--bg-card); color: var(--text-primary); }

.atp-item.added { color: var(--accent-primary); }

.atp-item i { font-size: 0.9rem; flex-shrink: 0; }

.atp-item span:nth-child(2) { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.atp-count {
  font-size: var(--fs-xs);
  color: var(--text-muted);
  flex-shrink: 0;
}

.atp-empty {
  font-size: var(--fs-xs);
  color: var(--text-muted);
  padding: var(--sp-2) var(--sp-3);
  margin: 0;
}

.atp-divider {
  height: 1px;
  background: var(--border-subtle);
  margin: var(--sp-1) 0;
}

.atp-new-btn {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  padding: var(--sp-2) var(--sp-3);
  border-radius: var(--r-md);
  color: var(--text-secondary);
  font-size: var(--fs-sm);
  cursor: pointer;
  transition: background var(--transition), color var(--transition);
}

.atp-new-btn:hover { background: var(--bg-card); color: var(--accent-primary); }

.atp-new-btn i { font-size: 0.85rem; }

.atp-create-row {
  display: flex;
  gap: var(--sp-2);
  padding: var(--sp-1) var(--sp-2);
}

.atp-input {
  flex: 1;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--r-md);
  color: var(--text-primary);
  font-family: var(--font);
  font-size: var(--fs-sm);
  padding: var(--sp-2) var(--sp-3);
  outline: none;
  min-width: 0;
}

.atp-input:focus { border-color: var(--accent-primary); }

.atp-create-confirm {
  background: var(--accent-primary);
  border: none;
  border-radius: var(--r-md);
  color: var(--text-on-accent);
  padding: var(--sp-2) var(--sp-3);
  cursor: pointer;
  font-size: var(--fs-sm);
  transition: background var(--transition);
}

.atp-create-confirm:disabled { opacity: 0.4; cursor: default; }
.atp-create-confirm:not(:disabled):hover { background: var(--accent-hover); }

/* Transition */
.atp-pop-enter-active { transition: opacity 0.15s, transform 0.15s; }
.atp-pop-leave-active  { transition: opacity 0.1s,  transform 0.1s; }
.atp-pop-enter-from,
.atp-pop-leave-to { opacity: 0; transform: translateY(6px); }
</style>
