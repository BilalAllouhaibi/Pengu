<template>
  <div>
    <!-- Top bar -->
    <div class="topbar">
      <button class="penguin-btn" @click="router.push('/')" title="Home">
        <img id="penguin" src="./assets/penguin.png" />
      </button>

      <AppSearchBar
        v-if="currentSearch"
        class="topbar-search"
        v-model="searchTerm"
        :placeholder="currentSearch.placeholder"
        @submit="onSearch"
      />
    </div>

    <!-- Overlay to close sidebar when clicking outside -->
    <div v-if="showNav" class="nav-overlay" @click="showNav = false"></div>

    <!-- Sidebar: always visible, expands on toggle -->
    <nav class="side-nav" :class="{ expanded: showNav }">
      <!-- Hamburger -->
      <button class="nav-hamburger" @click="showNav = !showNav" title="Menu">
        <i class="fas fa-bars"></i>
      </button>

      <div class="nav-items">
        <button
          v-for="item in navItems"
          :key="item.path"
          class="nav-btn"
          :class="{ active: route.path === item.path }"
          :title="!showNav ? item.label : ''"
          @click="router.push(item.path)"
        >
          <i :class="item.icon"></i>
          <span class="nav-label">{{ item.label }}</span>
        </button>
      </div>
    </nav>

    <div class="app-content">
      <router-view></router-view>
    </div>

    <!-- Global floating MusicPlayer -->
    <teleport to="#popup">
      <MusicPlayer
        v-if="currentSong"
        :video-id="currentSong.videoId"
        :show-video="showVideo"
        @close="store.commit('player/clearSong')"
        @open-video="showVideo = true"
        @close-video="showVideo = false"
        @video-ended="nextSong"
      >
        <template #info>
          <div class="player-thumb" @click="router.push(`/song/${currentSong.videoId}`)" title="Go to song">
            <img :src="currentSong.thumbnails[1]?.url" />
          </div>
          <div :data-tooltip="currentSong.name">
            <a>{{ currentSong.name }}</a>
            <a
              class="player-artist-link"
              @click="router.push('/artist/' + currentSong.artist.id)"
            >{{ currentSong.artist.name }}</a>
          </div>
        </template>
        <template #extra>
          <AppButton variant="ghost" size="md" @click="prevSong" title="Previous">
            <i class="fas fa-backward"></i>
          </AppButton>
          <AppButton variant="ghost" size="md" @click="nextSong" title="Next">
            <i class="fas fa-forward"></i>
          </AppButton>
          <SharePopup
            v-if="currentSong"
            :url="`https://www.youtube.com/watch?v=${currentSong.videoId}`"
            :title="currentSong.name"
            align="right"
          >
            <template #default="{ toggle }">
              <AppButton variant="ghost" size="md" @click="toggle" title="Share">
                <i class="fas fa-share-alt"></i>
              </AppButton>
            </template>
          </SharePopup>
          <AppButton variant="ghost" size="md" @click="router.push('/music')" title="View queue">
            <i class="fas fa-list"></i>
          </AppButton>
        </template>
      </MusicPlayer>
    </teleport>

    <!-- Toast -->
    <Transition name="toast-pop">
      <div v-if="toast" class="toast">{{ toast }}</div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import { useTheme } from '@/composables/useTheme'
import MusicPlayer from '@/components/MusicPlayer.vue'
import AppSearchBar from '@/components/ui/AppSearchBar.vue'
import AppButton from '@/components/ui/AppButton.vue'
import SharePopup from '@/components/SharePopup.vue'

const router = useRouter()
const route = useRoute()
const store = useStore()
const showNav   = ref(false)
const showVideo = ref(false)
const searchTerm = ref('')
const { applyTheme } = useTheme()

const currentSong = computed(() => store.state.player.currentSong)
const toast       = computed(() => store.state.player.toast)

async function nextSong() {
  const next = await store.dispatch('player/playNext')
  if (next) window.player?.loadVideoById(next.videoId)
}

async function prevSong() {
  const prev = await store.dispatch('player/playPrev')
  if (prev) window.player?.loadVideoById(prev.videoId)
}

let advanceInterval = null
let songEnded = false

onMounted(() => {
  applyTheme()
  advanceInterval = setInterval(() => {
    const state = window.player?.getPlayerState()
    if (state === 0 && store.state.player.queue.length && !songEnded) {
      songEnded = true
      nextSong()
    } else if (state !== 0) {
      songEnded = false
    }
  }, 500)
})

onUnmounted(() => clearInterval(advanceInterval))

const navItems = [
  { path: '/songs',        icon: 'fas fa-music',        label: 'Songs'        },
  { path: '/music',        icon: 'fas fa-headphones',   label: 'Music'        },
  { path: '/my-playlists', icon: 'fas fa-heart',        label: 'My Playlists' },
  { path: '/playlists',    icon: 'fas fa-list',         label: 'Playlists'    },
  { path: '/artists',      icon: 'fas fa-microphone',   label: 'Artists'      },
  { path: '/settings',     icon: 'fas fa-cog',          label: 'Settings'     },
]

const searchRoutes = {
  '/songs':     { placeholder: 'Search music...',     action: 'songs/search',     name: 'Songs'     },
  '/playlists': { placeholder: 'Search playlists...', action: 'playlists/search', name: 'Playlists' },
  '/artists':   { placeholder: 'Search artists...',   action: 'artists/search',   name: 'Artists'   },
}

const currentSearch = computed(() => searchRoutes[route.path] ?? null)

// Sync search bar from URL (path or query changes)
watch(() => route.fullPath, () => {
  searchTerm.value = route.query.results || ''
})

function onSearch() {
  const s = currentSearch.value
  if (!s || !searchTerm.value.trim()) return
  router.push({ path: route.path, query: { results: searchTerm.value.trim() } })
}
</script>

<style scoped>
.topbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 56px;
  display: flex;
  align-items: center;
  padding: 0 var(--sp-5);
  gap: var(--sp-4);
  background: var(--bg-card);
  border-bottom: 1px solid var(--border-color);
  z-index: 100;
}

.player-thumb {
  flex-shrink: 0;
  border-radius: var(--r-md);
  overflow: hidden;
  width: 3rem;
  height: 3rem;
  cursor: pointer;
}

.player-artist-link {
  cursor: pointer;
  transition: color var(--transition);
}

.player-artist-link:hover { color: var(--accent-primary) !important; }

.player-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.penguin-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
}

#penguin {
  width: 2.5rem;
  display: block;
  transition: transform var(--transition), opacity var(--transition);
}

.penguin-btn:hover #penguin { transform: scale(1.08); }

.topbar-search {
  width: 320px;
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
}

/* Sidebar overlay */
.nav-overlay {
  position: fixed;
  inset: 0;
  z-index: 98;
}

/* Sidebar */
.side-nav {
  position: fixed;
  top: 56px;
  left: 0;
  bottom: 0;
  width: 56px;
  z-index: 99;
  background: var(--bg-card);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: width 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.side-nav.expanded {
  width: 220px;
}

.nav-hamburger {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 48px;
  flex-shrink: 0;
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  font-size: 1rem;
  transition: color var(--transition);
}

.nav-hamburger:hover { color: var(--text-primary); }

.nav-items {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: var(--sp-2);
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
}

.nav-btn {
  display: flex;
  align-items: center;
  width: 100%;
  height: 40px;
  padding: 0;
  border-radius: var(--r-lg);
  border: none;
  background: none;
  color: var(--text-secondary);
  font-family: var(--font);
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  cursor: pointer;
  white-space: nowrap;
  transition: background var(--transition), color var(--transition);
}

.nav-btn i {
  font-size: 1.05rem;
  width: 40px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-label {
  opacity: 0;
  transition: opacity 0.12s ease;
  pointer-events: none;
  padding-right: var(--sp-3);
}

.side-nav.expanded .nav-label {
  opacity: 1;
}

.nav-btn:hover {
  background: var(--bg-elevated);
  color: var(--text-primary);
}

.nav-btn:hover i { color: var(--accent-primary); }

.nav-btn.active {
  background: var(--bg-elevated);
  color: var(--text-primary);
  font-weight: var(--fw-semibold);
}

.nav-btn.active i { color: var(--accent-primary); }

/* Content offset */
.app-content {
  margin-left: 56px;
}
</style>

<style>
body { padding-top: 56px; margin-left: 0; }

.toast {
  position: fixed;
  bottom: 6rem;
  left: 50%;
  transform: translateX(-50%);
  background: var(--accent-primary);
  color: var(--text-on-accent);
  font-family: var(--font);
  font-size: var(--fs-base);
  font-weight: var(--fw-semibold);
  padding: var(--sp-3) var(--sp-6);
  border-radius: var(--r-full);
  box-shadow: 0 6px 24px var(--accent-glow);
  z-index: 9999;
  white-space: nowrap;
  pointer-events: none;
  letter-spacing: 0.01em;
}

.toast-pop-enter-active { transition: opacity 0.2s, transform 0.2s; }
.toast-pop-leave-active { transition: opacity 0.2s, transform 0.2s; }
.toast-pop-enter-from, .toast-pop-leave-to { opacity: 0; transform: translateX(-50%) translateY(12px); }
</style>
