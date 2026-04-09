<template>
  <div class="music-page">

    <!-- Now Playing -->
    <section class="now-playing" v-if="currentSong">
      <h2>Now Playing</h2>
      <div class="now-playing-card">
        <img :src="currentSong.thumbnails[1]?.url" />
        <div class="now-playing-info" :data-tooltip="currentSong.name">
          <span class="np-title">{{ currentSong.name }}</span>
          <span class="np-artist">{{ currentSong.artist.name }}</span>
        </div>
      </div>
    </section>

    <section class="now-playing" v-else>
      <h2>Now Playing</h2>
      <p class="empty-text">Nothing playing. <a @click="router.push('/songs')">Browse songs →</a></p>
    </section>

    <!-- Queue -->
    <section class="queue-section">
      <div class="queue-header">
        <h2>Queue <span class="queue-count" v-if="queue.length">({{ queue.length }})</span></h2>
        <AppButton v-if="queue.length" variant="danger" size="sm" @click="store.commit('player/clearQueue')">
          Clear all
        </AppButton>
      </div>

      <div v-if="queue.length" class="queue-list">
        <div v-for="(song, i) in queue" :key="i" class="queue-item">
          <img :src="song.thumbnails[1]?.url" />
          <div class="queue-item-info" :data-tooltip="song.name">
            <span class="qi-title">{{ song.name }}</span>
            <span class="qi-artist">{{ song.artist.name }}</span>
          </div>
          <AppButton variant="icon" size="sm" @click="playFromQueue(song, i)" title="Play">
            <i class="fas fa-play"></i>
          </AppButton>
          <AppButton variant="icon" size="sm" class="app-btn--danger" @click="store.commit('player/removeFromQueue', i)" title="Remove">
            <i class="fas fa-times"></i>
          </AppButton>
        </div>
      </div>

      <p v-else class="empty-text">
        Queue is empty. <a @click="router.push('/songs')">Add songs →</a>
      </p>
    </section>

  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { usePlayer } from '@/composables/usePlayer'
import AppButton from '@/components/ui/AppButton.vue'

const store  = useStore()
const router = useRouter()
const player = usePlayer()

const currentSong = computed(() => store.state.player.currentSong)
const queue       = computed(() => store.state.player.queue)

function playFromQueue(song, index) {
  store.commit('player/setSong', song)
  store.commit('player/removeFromQueue', index)
  player.playSong(song.videoId)
}
</script>

<style scoped>
.music-page {
  padding: var(--sp-6) var(--sp-8);
  max-width: 720px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: var(--sp-8);
}

h2 {
  font-size: var(--fs-lg);
  font-weight: var(--fw-bold);
  color: var(--text-primary);
  margin-bottom: var(--sp-4);
}

/* Now Playing */
.now-playing-card {
  display: flex;
  align-items: center;
  gap: var(--sp-4);
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--r-xl);
  padding: var(--sp-4);
}

.now-playing-card img {
  width: 4rem;
  height: 4rem;
  border-radius: var(--r-md);
  object-fit: cover;
  flex-shrink: 0;
}

.now-playing-info {
  display: flex;
  flex-direction: column;
  gap: var(--sp-1);
  min-width: 0;
}

.np-title {
  font-size: var(--fs-md);
  font-weight: var(--fw-semibold);
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.np-artist {
  font-size: var(--fs-sm);
  color: var(--text-secondary);
}

/* Queue */
.queue-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--sp-4);
}

.queue-header h2 { margin-bottom: 0; }

.queue-count {
  color: var(--text-muted);
  font-weight: var(--fw-normal);
  font-size: var(--fs-base);
}


.queue-list {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}

.queue-item {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--r-lg);
  padding: var(--sp-3);
  transition: border-color var(--transition);
}

.queue-item:hover { border-color: var(--accent-primary); }

.queue-item img {
  width: 3rem;
  height: 3rem;
  border-radius: var(--r-md);
  object-fit: cover;
  flex-shrink: 0;
}

.queue-item-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.qi-title {
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.qi-artist {
  font-size: var(--fs-xs);
  color: var(--text-secondary);
}


.empty-text {
  color: var(--text-muted);
  font-size: var(--fs-sm);
}

.empty-text a {
  color: var(--accent-primary);
  cursor: pointer;
  text-decoration: underline;
}
</style>
