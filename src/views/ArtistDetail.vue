<template>
  <div class="artist-detail">

    <AppButton variant="ghost" class="back-btn" @click="router.back()">
      <i class="fas fa-arrow-left"></i> Back
    </AppButton>

    <div v-if="loading" class="ad-loading">Loading…</div>

    <template v-else-if="artist">
      <!-- Hero -->
      <div class="artist-hero">
        <img :src="artist.thumbnails[1]?.url || artist.thumbnails[0]?.url" class="artist-avatar" />
        <div class="artist-hero-info">
          <h1 class="artist-name">{{ artist.name }}</h1>
          <p v-if="artist.description" class="artist-desc" :class="{ collapsed: !showFull }">
            {{ artist.description }}
          </p>
          <button v-if="artist.description" class="show-more" @click="showFull = !showFull">
            {{ showFull ? 'Show less' : 'Show more' }}
          </button>
          <div class="artist-actions">
            <SharePopup
              :url="`https://www.youtube.com/channel/${route.params.id}`"
              :title="artist.name"
            >
              <template #default="{ toggle }">
                <AppButton variant="secondary" size="sm" @click="toggle">
                  <i class="fas fa-share-alt"></i> Share
                </AppButton>
              </template>
            </SharePopup>
          </div>
        </div>
      </div>

      <!-- Songs -->
      <div class="artist-songs">
        <div class="songs-header">
          <h2 class="section-title">Songs</h2>
          <AppSearchBar
            v-model="searchTerm"
            placeholder="Search this artist…"
            @submit="searchSongs"
          />
        </div>
        <ResultGrid>
          <template #info>
            <div v-for="song in songs" :key="song.videoId" class="song-card">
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

    <div v-else class="ad-loading">Artist not found.</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import axios from 'axios'
import ResultGrid from '@/components/ResultGrid.vue'
import AppButton from '@/components/ui/AppButton.vue'
import SharePopup from '@/components/SharePopup.vue'
import AddToPlaylist from '@/components/AddToPlaylist.vue'
import AppSearchBar from '@/components/ui/AppSearchBar.vue'
import { usePlayer } from '@/composables/usePlayer'
import { YT_API, API_KEY, parseThumbnails } from '@/utils/youtube'

const route  = useRoute()
const router = useRouter()
const store  = useStore()
const player = usePlayer()

const artist     = ref(null)
const songs      = ref([])
const loading    = ref(true)
const showFull   = ref(false)
const searchTerm = ref('')

onMounted(async () => {
  const channelId = route.params.id
  try {
    const [channelRes, videosRes] = await Promise.all([
      axios.get(`${YT_API}/channels`, {
        params: { part: 'snippet', id: channelId, key: API_KEY },
      }),
      axios.get(`${YT_API}/search`, {
        params: { part: 'snippet', channelId, type: 'video', maxResults: 50, order: 'viewCount', key: API_KEY },
      }),
    ])

    const ch = channelRes.data.items[0]
    if (ch) {
      artist.value = {
        name:        ch.snippet.title,
        description: ch.snippet.description,
        thumbnails:  parseThumbnails(ch.snippet),
      }
    }

    songs.value = videosRes.data.items.map(item => ({
      videoId:    item.id.videoId,
      name:       item.snippet.title,
      artist:     { name: item.snippet.channelTitle, id: route.params.id },
      thumbnails: parseThumbnails(item.snippet),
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

async function searchSongs() {
  if (!searchTerm.value.trim()) return
  const channelId = route.params.id
  const { data } = await axios.get(`${YT_API}/search`, {
    params: { part: 'snippet', channelId, q: searchTerm.value, type: 'video', maxResults: 50, key: API_KEY },
  })
  songs.value = data.items.map(item => ({
    videoId:    item.id.videoId,
    name:       item.snippet.title,
    artist:     { name: item.snippet.channelTitle, id: route.params.id },
    thumbnails: parseThumbnails(item.snippet),
  }))
}

</script>

<style scoped>
.artist-detail {
  padding: calc(56px + var(--sp-6)) var(--sp-8) var(--sp-12);
  max-width: 1100px;
  margin: 0 auto;
}

.back-btn {
  padding: 0;
  margin-bottom: var(--sp-6);
}

.ad-loading {
  color: var(--text-muted);
  text-align: center;
  padding: var(--sp-10);
}

/* Hero */
.artist-hero {
  display: flex;
  gap: var(--sp-8);
  align-items: flex-start;
  margin-bottom: var(--sp-10);
}

.artist-avatar {
  width: 180px;
  height: 180px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
  box-shadow: var(--shadow-xl);
}

.artist-hero-info {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  min-width: 0;
  padding-top: var(--sp-2);
}

.artist-name {
  font-size: var(--fs-2xl);
  font-weight: var(--fw-bold);
  color: var(--text-primary);
  margin: 0;
  letter-spacing: -0.02em;
  line-height: 1.1;
}

.artist-desc {
  font-size: var(--fs-sm);
  color: var(--text-secondary);
  line-height: 1.7;
  margin: 0;
  white-space: pre-line;
}

.artist-desc.collapsed {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.show-more {
  background: none;
  border: none;
  color: var(--accent-primary);
  font-family: var(--font);
  font-size: var(--fs-xs);
  cursor: pointer;
  padding: 0;
  text-align: left;
}

.artist-actions {
  display: flex;
  gap: var(--sp-2);
  margin-top: var(--sp-1);
}

/* Songs section */
.songs-header {
  display: flex;
  align-items: center;
  gap: var(--sp-4);
  padding: 0 var(--sp-8) var(--sp-4);
}

.section-title {
  font-size: var(--fs-lg);
  font-weight: var(--fw-bold);
  color: var(--text-primary);
  margin: 0;
  flex-shrink: 0;
}

@media (max-width: 600px) {
  .artist-hero { flex-direction: column; }
  .artist-avatar { width: 120px; height: 120px; }
}
</style>
