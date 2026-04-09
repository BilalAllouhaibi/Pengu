<template>
  <div class="songs-page">

    <!-- Genre chips -->
    <div class="genre-chips">
      <button
        v-for="cat in categories"
        :key="cat.id"
        class="genre-chip"
        :class="{ active: activeGenre?.id === cat.id || (cat.id === 'all' && !activeGenre) }"
        @click="selectGenre(cat)"
      >
        {{ cat.label }}
      </button>
    </div>

    <ResultGrid>
      <template #info>
        <div v-for="song in songs" :key="song.videoId" class="song-card" :data-tooltip="song.name">
          <img :src="song.thumbnails[1].url" @click="router.push(`/song/${song.videoId}`)" style="cursor:pointer" />
          <i @click="router.push(`/song/${song.videoId}`)" style="cursor:pointer">{{ song.name }}</i>
          <i class="artist-link" @click="router.push('/artist/' + song.artist.id)">{{ song.artist.name }}</i>
          <div class="song-actions">
            <AppButton variant="icon" size="md" class="app-btn--primary" @click="playSong(song)" title="Play">
              <i class="fas fa-play"></i>
            </AppButton>
            <AppButton variant="icon" size="md" @click="addToQueue(song)" title="Add to queue">
              <i class="fas fa-plus"></i>
            </AppButton>
            <AddToPlaylist :song="song">
              <template #default="{ toggle }">
                <AppButton variant="icon" size="md" @click="toggle" title="Save to playlist">
                  <i class="fas fa-heart"></i>
                </AppButton>
              </template>
            </AddToPlaylist>
          </div>
        </div>
      </template>
    </ResultGrid>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useStore } from 'vuex'
import { useRoute, useRouter } from 'vue-router'
import ResultGrid from '@/components/ResultGrid.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AddToPlaylist from '@/components/AddToPlaylist.vue'
import { usePlayer } from '@/composables/usePlayer'

const store  = useStore()
const route  = useRoute()
const router = useRouter()
const player = usePlayer()

const songs       = computed(() => store.state.songs.results)
const activeGenre = computed(() => store.state.songs.activeGenre)

const categories = [
  { id: 'all',        label: 'All',        keyword: null },
  { id: 'pop',        label: 'Pop',        keyword: 'pop music' },
  { id: 'hiphop',     label: 'Hip-Hop',    keyword: 'hip hop music' },
  { id: 'rock',       label: 'Rock',       keyword: 'rock music' },
  { id: 'rnb',        label: 'R&B',        keyword: 'r&b soul music' },
  { id: 'electronic', label: 'Electronic', keyword: 'electronic music' },
  { id: 'classical',  label: 'Classical',  keyword: 'classical music' },
  { id: 'jazz',       label: 'Jazz',       keyword: 'jazz music' },
]

async function selectGenre(cat) {
  const genre = cat.id === 'all' ? null : cat
  store.commit('songs/setGenre', genre)
  if (route.query.results) {
    await store.dispatch('songs/search', route.query.results)
  } else {
    await store.dispatch('songs/loadTop')
  }
}

function playSong(song) {
  store.commit('player/setSong', song)
  player.playSong(song.videoId)
}

function addToQueue(song) {
  store.commit('player/addToQueue', song)
  store.dispatch('player/showToast', `"${song.name}" added to queue`)
}

watch(() => route.query.results, async (q) => {
  if (q) {
    await store.dispatch('songs/search', q)
  } else {
    await store.dispatch('songs/loadTop')
  }
})

onMounted(async () => {
  if (route.query.results) {
    await store.dispatch('songs/search', route.query.results)
  } else {
    await store.dispatch('songs/loadTop')
  }
})
</script>

<style>
.songs-page { padding-top: var(--sp-4); }

.song-card { position: relative; }

.result-grid > div i.artist-link { cursor: pointer; transition: color var(--transition); }
.result-grid > div i.artist-link:hover { color: var(--accent-primary); }

.song-actions {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: var(--sp-2);
  margin-top: var(--sp-3);
  cursor: default;
}

/* Genre chips */
.genre-chips {
  display: flex;
  gap: var(--sp-2);
  padding: 0 var(--sp-8) var(--sp-4);
  flex-wrap: wrap;
}

.genre-chip {
  padding: var(--sp-1) var(--sp-4);
  border-radius: var(--r-full);
  border: 1px solid var(--border-color);
  background: var(--bg-elevated);
  color: var(--text-secondary);
  font-family: var(--font);
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  cursor: pointer;
  white-space: nowrap;
  transition: background var(--transition), color var(--transition), border-color var(--transition);
}

.genre-chip:hover {
  background: var(--bg-card);
  color: var(--text-primary);
  border-color: var(--accent-primary);
}

.genre-chip.active {
  background: var(--accent-primary);
  color: var(--text-on-accent);
  border-color: var(--accent-primary);
}
</style>
