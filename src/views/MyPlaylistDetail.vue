<template>
  <div class="page mpd-page">

    <div class="mpd-header">
      <AppButton variant="ghost" class="back-btn" @click="router.back()">
        <i class="fas fa-arrow-left"></i> Back
      </AppButton>

      <!-- Editable title -->
      <div class="mpd-title-row" v-if="playlist">
        <h1 v-if="!editingName" class="mpd-title" @dblclick="startRename">{{ playlist.name }}</h1>
        <input
          v-else
          ref="renameInputRef"
          v-model="editName"
          class="mpd-title-input"
          @keydown.enter="saveRename"
          @keydown.esc="editingName = false"
          @blur="saveRename"
        />
        <button class="mpd-rename-btn" @click="startRename" title="Rename">
          <i class="fas fa-pencil-alt"></i>
        </button>
      </div>

      <div class="mpd-actions" v-if="playlist?.songs.length">
        <AppButton variant="primary" size="sm" @click="playAll">
          <i class="fas fa-play"></i> Play all
        </AppButton>
        <AppButton variant="secondary" size="sm" @click="queueAll">
          <i class="fas fa-plus"></i> Queue all
        </AppButton>
      </div>
    </div>

    <div v-if="!playlist" class="mpd-empty">Playlist not found.</div>

    <div v-else-if="!playlist.songs.length" class="mpd-empty">
      <i class="fas fa-music"></i>
      <p>No songs yet. Add songs from the Songs or Artists pages.</p>
    </div>

    <div v-else class="mpd-list">
      <div v-for="(song, idx) in playlist.songs" :key="song.videoId" class="mpd-row">
        <span class="mpd-idx">{{ idx + 1 }}</span>
        <img
          class="mpd-thumb"
          :src="song.thumbnails[1]?.url || song.thumbnails[0]?.url"
          @click="router.push(`/song/${song.videoId}`)"
        />
        <div class="mpd-info" :data-tooltip="song.name" @click="router.push(`/song/${song.videoId}`)">
          <span class="mpd-song-name">{{ song.name }}</span>
          <span class="mpd-artist">{{ song.artist.name }}</span>
        </div>
        <div class="mpd-row-actions">
          <AppButton variant="primary" size="sm" @click="playSong(song)">
            <i class="fas fa-play"></i>
          </AppButton>
          <AppButton variant="secondary" size="sm" @click="addToQueue(song)">
            <i class="fas fa-plus"></i>
          </AppButton>
          <AppButton variant="danger" size="sm" @click="removeSong(song.videoId)" title="Remove">
            <i class="fas fa-times"></i>
          </AppButton>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import AppButton from '@/components/ui/AppButton.vue'
import { usePlayer } from '@/composables/usePlayer'

const route  = useRoute()
const router = useRouter()
const store  = useStore()
const player = usePlayer()

const playlist = computed(() =>
  store.state.myplaylists.playlists.find(p => p.id === route.params.id)
)

const editingName    = ref(false)
const editName       = ref('')
const renameInputRef = ref(null)

async function startRename() {
  editName.value = playlist.value.name
  editingName.value = true
  await nextTick()
  renameInputRef.value?.focus()
  renameInputRef.value?.select()
}

function saveRename() {
  const name = editName.value.trim()
  if (name && name !== playlist.value.name) {
    store.commit('myplaylists/rename', { id: playlist.value.id, name })
  }
  editingName.value = false
}

function playSong(song) {
  store.commit('player/setSong', song)
  player.playSong(song.videoId)
}

function addToQueue(song) {
  store.commit('player/addToQueue', song)
  store.dispatch('player/showToast', `"${song.name}" added to queue`)
}

function removeSong(videoId) {
  store.commit('myplaylists/removeSong', { playlistId: playlist.value.id, videoId })
}

function playAll() {
  const songs = playlist.value.songs
  if (!songs.length) return
  store.commit('player/setSong', songs[0])
  player.playSong(songs[0].videoId)
  store.commit('player/clearQueue')
  songs.slice(1).forEach(s => store.commit('player/addToQueue', s))
  store.dispatch('player/showToast', `${songs.length} songs loaded`)
}

function queueAll() {
  playlist.value.songs.forEach(s => store.commit('player/addToQueue', s))
  store.dispatch('player/showToast', `${playlist.value.songs.length} songs added to queue`)
}
</script>

<style scoped>
.mpd-page {
  padding: var(--sp-8);
  max-width: 860px;
  margin: 0 auto;
}

.back-btn { padding: 0; margin-bottom: var(--sp-6); }

.mpd-header {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  margin-bottom: var(--sp-8);
}

.mpd-title-row {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
}

.mpd-title {
  font-size: var(--fs-2xl);
  font-weight: var(--fw-bold);
  color: var(--text-primary);
  margin: 0;
  letter-spacing: -0.02em;
  cursor: default;
}

.mpd-title-input {
  font-size: var(--fs-2xl);
  font-weight: var(--fw-bold);
  color: var(--text-primary);
  background: none;
  border: none;
  border-bottom: 2px solid var(--accent-primary);
  outline: none;
  font-family: var(--font);
  letter-spacing: -0.02em;
  width: 100%;
  padding: 0;
}

.mpd-rename-btn {
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  font-size: var(--fs-sm);
  padding: var(--sp-1);
  border-radius: var(--r-sm);
  transition: color var(--transition);
  flex-shrink: 0;
}

.mpd-rename-btn:hover { color: var(--accent-primary); }

.mpd-actions {
  display: flex;
  gap: var(--sp-2);
}

.mpd-empty {
  text-align: center;
  padding: var(--sp-12) 0;
  color: var(--text-muted);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-4);
}

.mpd-empty i { font-size: 3rem; }
.mpd-empty p { font-size: var(--fs-base); margin: 0; }

/* Song list */
.mpd-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.mpd-row {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  padding: var(--sp-2) var(--sp-3);
  border-radius: var(--r-lg);
  transition: background var(--transition);
}

.mpd-row:hover { background: var(--bg-elevated); }

.mpd-idx {
  font-size: var(--fs-xs);
  color: var(--text-muted);
  width: 1.5rem;
  text-align: right;
  flex-shrink: 0;
}

.mpd-thumb {
  width: 3rem;
  height: 3rem;
  object-fit: cover;
  border-radius: var(--r-sm);
  flex-shrink: 0;
  cursor: pointer;
}

.mpd-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  cursor: pointer;
}

.mpd-song-name {
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mpd-artist {
  font-size: var(--fs-xs);
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mpd-row-actions {
  display: flex;
  gap: var(--sp-1);
  flex-shrink: 0;
  opacity: 0;
  transition: opacity var(--transition);
}

.mpd-row:hover .mpd-row-actions { opacity: 1; }
</style>
