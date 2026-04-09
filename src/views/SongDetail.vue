<template>
  <div class="song-detail">

    <AppButton variant="ghost" class="back-btn" @click="router.back()">
      <i class="fas fa-arrow-left"></i> Back
    </AppButton>

    <div v-if="loading" class="loading">Loading…</div>

    <div v-else-if="song" class="detail-content">

      <!-- Thumbnail -->
      <div class="detail-art">
        <img :src="song.thumbnails.maxres || song.thumbnails.high || song.thumbnails.medium" />
      </div>

      <!-- Info -->
      <div class="detail-info">
        <h1 class="detail-title">{{ song.title }}</h1>
        <p class="detail-channel artist-link" @click="router.push('/artist/' + song.channelId)">{{ song.channelTitle }}</p>

        <div class="detail-meta">
          <span v-if="song.publishedAt">{{ formatDate(song.publishedAt) }}</span>
          <span v-if="song.viewCount">{{ formatViews(song.viewCount) }} views</span>
          <span v-if="song.likeCount">{{ formatViews(song.likeCount) }} likes</span>
        </div>

        <!-- Actions -->
        <div class="detail-actions">
          <AppButton variant="primary" size="sm" @click="playSong">
            <i class="fas fa-play"></i> Play now
          </AppButton>
          <AppButton variant="secondary" size="sm" @click="addToQueue">
            <i class="fas fa-plus"></i> Add to queue
          </AppButton>
          <SharePopup
            :url="`https://www.youtube.com/watch?v=${song.videoId}`"
            :title="song.title"
          >
            <template #default="{ toggle }">
              <AppButton variant="secondary" size="sm" @click="toggle">
                <i class="fas fa-share-alt"></i> Share
              </AppButton>
            </template>
          </SharePopup>
          <AddToPlaylist :song="toStoreSong()">
            <template #default="{ toggle }">
              <AppButton variant="secondary" size="sm" @click="toggle">
                <i class="fas fa-heart"></i> Save
              </AppButton>
            </template>
          </AddToPlaylist>
        </div>

        <!-- Description -->
        <div v-if="song.description" class="detail-desc">
          <p :class="{ collapsed: !showFull }">{{ song.description }}</p>
          <button class="show-more" @click="showFull = !showFull">
            {{ showFull ? 'Show less' : 'Show more' }}
          </button>
        </div>
      </div>

    </div>

    <div v-else class="loading">Song not found.</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import axios from 'axios'
import { usePlayer } from '@/composables/usePlayer'
import { YT_API, API_KEY } from '@/utils/youtube'
import AppButton from '@/components/ui/AppButton.vue'
import SharePopup from '@/components/SharePopup.vue'
import AddToPlaylist from '@/components/AddToPlaylist.vue'

const route  = useRoute()
const router = useRouter()
const store  = useStore()
const player = usePlayer()

const song     = ref(null)
const loading  = ref(true)
const showFull = ref(false)

onMounted(async () => {
  try {
    const { data } = await axios.get(`${YT_API}/videos`, {
      params: { part: 'snippet,statistics', id: route.params.videoId, key: API_KEY },
    })
    const item = data.items[0]
    if (!item) return
    const s = item.snippet
    song.value = {
      videoId:      item.id,
      title:        s.title,
      channelTitle: s.channelTitle,
      channelId:    s.channelId,
      description:  s.description,
      publishedAt:  s.publishedAt,
      viewCount:    item.statistics?.viewCount,
      likeCount:    item.statistics?.likeCount,
      thumbnails: {
        medium:  s.thumbnails.medium?.url  || '',
        high:    s.thumbnails.high?.url    || '',
        maxres:  s.thumbnails.maxres?.url  || '',
      },
    }
  } catch {
    // leave song as null
  } finally {
    loading.value = false
  }
})

function toStoreSong() {
  return {
    videoId:    song.value.videoId,
    name:       song.value.title,
    artist:     { name: song.value.channelTitle, id: song.value.channelId },
    thumbnails: [
      { url: song.value.thumbnails.medium },
      { url: song.value.thumbnails.high || song.value.thumbnails.medium },
    ],
  }
}

function playSong() {
  const s = toStoreSong()
  store.commit('player/setSong', s)
  player.playSong(s.videoId)
}

function addToQueue() {
  const s = toStoreSong()
  store.commit('player/addToQueue', s)
  store.dispatch('player/showToast', `"${s.name}" added to queue`)
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
}

function formatViews(n) {
  const num = parseInt(n)
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M'
  if (num >= 1_000)     return (num / 1_000).toFixed(1) + 'K'
  return num.toString()
}
</script>

<style scoped>
.song-detail {
  min-height: 100vh;
  padding-top: calc(56px + var(--sp-6));
  padding-bottom: var(--sp-12);
}

.back-btn {
  margin: 0 var(--sp-8) var(--sp-6);
  padding: 0;
}

.loading {
  color: var(--text-muted);
  text-align: center;
  padding: var(--sp-10);
}

.detail-content {
  display: grid;
  grid-template-columns: 55% 1fr;
  gap: var(--sp-10);
  align-items: start;
  padding: 0 var(--sp-8);
}

@media (max-width: 800px) {
  .detail-content { grid-template-columns: 1fr; }
}

.detail-art {
  border-radius: var(--r-xl);
  overflow: hidden;
  box-shadow: var(--shadow-2xl);
  aspect-ratio: 16/9;
  position: sticky;
  top: calc(56px + var(--sp-4));
}

.detail-art img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.detail-info {
  display: flex;
  flex-direction: column;
  gap: var(--sp-5);
  padding-top: var(--sp-2);
}

.detail-title {
  font-size: var(--fs-2xl);
  font-weight: var(--fw-bold);
  color: var(--text-primary);
  line-height: 1.15;
  margin: 0;
  letter-spacing: -0.02em;
}

.detail-channel {
  font-size: var(--fs-sm);
  color: var(--accent-primary);
  margin: 0;
  font-weight: var(--fw-semibold);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  cursor: pointer;
  transition: opacity var(--transition);
}

.detail-channel:hover { opacity: 0.75; }

.detail-meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-1) var(--sp-4);
  font-size: var(--fs-xs);
  color: var(--text-muted);
}

.detail-meta span::before {
  content: '·';
  margin-right: var(--sp-4);
}

.detail-meta span:first-child::before { content: ''; margin: 0; }

.detail-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
}

.detail-desc {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  border-top: 1px solid var(--border-subtle);
  padding-top: var(--sp-4);
}

.detail-desc p {
  font-size: var(--fs-sm);
  color: var(--text-secondary);
  line-height: 1.7;
  white-space: pre-line;
  margin: 0;
}

.detail-desc p.collapsed {
  display: -webkit-box;
  -webkit-line-clamp: 4;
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
</style>
