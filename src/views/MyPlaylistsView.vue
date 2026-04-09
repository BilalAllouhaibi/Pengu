<template>
  <div class="page mpl-page">

    <div class="mpl-header">
      <h1 class="mpl-title">My Playlists</h1>
      <AppButton variant="primary" size="sm" @click="showCreate = true">
        <i class="fas fa-plus"></i> New playlist
      </AppButton>
    </div>

    <!-- Create dialog -->
    <Transition name="dialog-pop">
      <div v-if="showCreate" class="mpl-dialog-backdrop" @click.self="showCreate = false">
        <div class="mpl-dialog">
          <h2 class="mpl-dialog-title">New playlist</h2>
          <input
            ref="createInputRef"
            v-model="createName"
            class="mpl-dialog-input"
            placeholder="Playlist name…"
            maxlength="60"
            @keydown.enter="create"
            @keydown.esc="showCreate = false"
          />
          <div class="mpl-dialog-actions">
            <AppButton variant="ghost" size="sm" @click="showCreate = false">Cancel</AppButton>
            <AppButton variant="primary" size="sm" @click="create" :disabled="!createName.trim()">Create</AppButton>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Empty state -->
    <div v-if="!playlists.length" class="mpl-empty">
      <i class="fas fa-music"></i>
      <p>No playlists yet. Create one to get started.</p>
    </div>

    <!-- Grid -->
    <div v-else class="mpl-grid">
      <div
        v-for="pl in playlists"
        :key="pl.id"
        class="mpl-card"
        :data-tooltip="pl.name"
        @click="router.push(`/my-playlist/${pl.id}`)"
      >
        <!-- Thumbnail mosaic or placeholder -->
        <div class="mpl-thumb">
          <img v-if="pl.songs[0]" :src="pl.songs[0].thumbnails[1]?.url || pl.songs[0].thumbnails[0]?.url" />
          <div v-else class="mpl-thumb-placeholder"><i class="fas fa-music"></i></div>
        </div>

        <div class="mpl-card-info">
          <span class="mpl-card-name">{{ pl.name }}</span>
          <span class="mpl-card-count">{{ pl.songs.length }} song{{ pl.songs.length !== 1 ? 's' : '' }}</span>
        </div>

        <button
          class="mpl-delete"
          title="Delete playlist"
          @click.stop="confirmDelete(pl)"
        >
          <i class="fas fa-trash"></i>
        </button>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, nextTick, watch } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import AppButton from '@/components/ui/AppButton.vue'

const store  = useStore()
const router = useRouter()

const playlists     = computed(() => store.state.myplaylists.playlists)
const showCreate    = ref(false)
const createName    = ref('')
const createInputRef = ref(null)

watch(showCreate, async (val) => {
  if (val) {
    createName.value = ''
    await nextTick()
    createInputRef.value?.focus()
  }
})

function create() {
  const name = createName.value.trim()
  if (!name) return
  store.commit('myplaylists/create', name)
  showCreate.value = false
}

function confirmDelete(pl) {
  if (confirm(`Delete "${pl.name}"?`)) {
    store.commit('myplaylists/remove', pl.id)
  }
}
</script>

<style scoped>
.mpl-page {
  padding: var(--sp-8);
  max-width: 1100px;
  margin: 0 auto;
}

.mpl-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--sp-8);
}

.mpl-title {
  font-size: var(--fs-2xl);
  font-weight: var(--fw-bold);
  color: var(--text-primary);
  margin: 0;
  letter-spacing: -0.02em;
}

/* Empty */
.mpl-empty {
  text-align: center;
  padding: var(--sp-12) 0;
  color: var(--text-muted);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-4);
}

.mpl-empty i { font-size: 3rem; }
.mpl-empty p { font-size: var(--fs-base); margin: 0; }

/* Grid */
.mpl-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: var(--sp-5);
}

.mpl-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--r-xl);
  cursor: pointer;
  position: relative;
  transition: border-color var(--transition), transform var(--transition), box-shadow var(--transition);
}

.mpl-card:hover {
  border-color: var(--accent-primary);
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.mpl-thumb {
  width: 100%;
  aspect-ratio: 1;
  background: var(--bg-elevated);
  overflow: hidden;
  border-radius: var(--r-xl) var(--r-xl) 0 0;
}

.mpl-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.mpl-thumb-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  font-size: 2.5rem;
}

.mpl-card-info {
  padding: var(--sp-3) var(--sp-4) var(--sp-4);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.mpl-card-name {
  font-size: var(--fs-sm);
  font-weight: var(--fw-semibold);
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mpl-card-count {
  font-size: var(--fs-xs);
  color: var(--text-muted);
}

.mpl-delete {
  position: absolute;
  top: var(--sp-2);
  right: var(--sp-2);
  background: var(--bg-overlay);
  border: none;
  border-radius: var(--r-full);
  color: var(--text-on-danger);
  width: 1.8rem;
  height: 1.8rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  cursor: pointer;
  opacity: 0;
  transition: opacity var(--transition), background var(--transition);
}

.mpl-card:hover .mpl-delete { opacity: 1; }
.mpl-delete:hover { background: var(--color-danger); }

/* Dialog */
.mpl-dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 500;
  background: var(--bg-overlay);
  display: flex;
  align-items: center;
  justify-content: center;
}

.mpl-dialog {
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  border-radius: var(--r-xl);
  padding: var(--sp-6);
  width: min(360px, 90vw);
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  box-shadow: var(--shadow-2xl);
}

.mpl-dialog-title {
  font-size: var(--fs-lg);
  font-weight: var(--fw-bold);
  color: var(--text-primary);
  margin: 0;
}

.mpl-dialog-input {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--r-lg);
  color: var(--text-primary);
  font-family: var(--font);
  font-size: var(--fs-sm);
  padding: var(--sp-3) var(--sp-4);
  outline: none;
  width: 100%;
  box-sizing: border-box;
}

.mpl-dialog-input:focus { border-color: var(--accent-primary); }

.mpl-dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--sp-2);
}

.dialog-pop-enter-active { transition: opacity 0.15s, transform 0.15s; }
.dialog-pop-leave-active  { transition: opacity 0.12s, transform 0.12s; }
.dialog-pop-enter-from,
.dialog-pop-leave-to { opacity: 0; }
.dialog-pop-enter-from .mpl-dialog,
.dialog-pop-leave-to .mpl-dialog { transform: scale(0.95); }
</style>
