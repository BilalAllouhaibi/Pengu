<template>
  <div class="songs-page">
    <div class="playlist-header">
      <AppButton variant="ghost" class="back-btn" @click="router.back()">
        <i class="fas fa-arrow-left"></i> Back
      </AppButton>
      <div v-if="title" class="playlist-title">{{ title }}</div>
      <AppButton v-if="songs.length" variant="primary" @click="playAll">
        <i class="fas fa-play"></i> Play all
      </AppButton>
    </div>

    <div v-if="loading" class="pl-loading">Loading…</div>

    <ResultGrid v-else>
      <template #info>
        <div v-for="song in songs" :key="song.videoId" class="song-card" :data-tooltip="song.name">
          <img :src="song.thumbnails[1].url" @click="router.push(`/song/${song.videoId}`)" style="cursor:pointer" />
          <i @click="router.push(`/song/${song.videoId}`)" style="cursor:pointer">{{ song.name }}</i>
          <i>{{ song.artist.name }}</i>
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
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import axios from 'axios'
import ResultGrid from '@/components/ResultGrid.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AddToPlaylist from '@/components/AddToPlaylist.vue'
import { usePlayer } from '@/composables/usePlayer'
import { YT_API, API_KEY } from '@/utils/youtube'

const route  = useRoute()
const router = useRouter()
const store  = useStore()
const player = usePlayer()

const songs   = ref([])
const loading = ref(true)
const title   = ref(route.query.title || '')

onMounted(async () => {
  try {
    const { data } = await axios.get(`${YT_API}/playlistItems`, {
      params: { part: 'snippet', playlistId: route.params.playlistId, maxResults: 50, key: API_KEY },
    })
    songs.value = data.items.map(item => ({
      videoId:    item.snippet.resourceId.videoId,
      name:       item.snippet.title,
      artist:     { name: item.snippet.videoOwnerChannelTitle || '', id: item.snippet.videoOwnerChannelId || '' },
      thumbnails: [
        { url: item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url || '' },
        { url: item.snippet.thumbnails?.high?.url   || item.snippet.thumbnails?.medium?.url  || '' },
      ],
    }))
  } catch {
    // leave empty
  } finally {
    loading.value = false
  }
})

function playSong(song) {
  store.commit('player/setSong', song)
  player.playSong(song.videoId)
}

function addToQueue(song) {
  store.commit('player/addToQueue', song)
  store.dispatch('player/showToast', `"${song.name}" added to queue`)
}

function playAll() {
  if (!songs.value.length) return
  store.commit('player/setSong', songs.value[0])
  player.playSong(songs.value[0].videoId)
  store.commit('player/clearQueue')
  songs.value.slice(1).forEach(s => store.commit('player/addToQueue', s))
  store.dispatch('player/showToast', `${songs.value.length} songs loaded`)
}
</script>

<style>
.playlist-header {
  display: flex;
  align-items: center;
  gap: var(--sp-4);
  padding: var(--sp-4) var(--sp-8) 0;
}

.playlist-title {
  font-size: var(--fs-lg);
  font-weight: var(--fw-bold);
  color: var(--text-primary);
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pl-loading {
  color: var(--text-muted);
  text-align: center;
  padding: var(--sp-10);
}
</style>
