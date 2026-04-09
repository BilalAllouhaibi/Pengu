<template>
  <div class="music-player" :class="{ 'music-player--maximized': maximized }">
    <div class="player-card">

      <!-- Toggle video button — center top border -->
      <button class="player-video-close" @click="showVideo ? $emit('close-video') : $emit('open-video')" :title="showVideo ? 'Collapse video' : 'Open video'">
        <i class="fas" :class="showVideo ? 'fa-chevron-down' : 'fa-chevron-up'"></i>
      </button>

      <!-- Maximize + Close — right top border -->
      <button class="player-maximize" @click="maximized = !maximized" :title="maximized ? 'Minimize' : 'Maximize'">
        <i :class="maximized ? 'fas fa-compress' : 'fas fa-expand'"></i>
      </button>
      <button class="player-close-border" @click="$emit('close')" title="Close">
        <i class="fas fa-times"></i>
      </button>

      <!-- Inline video — grid-collapse so border grows with content -->
      <div class="player-video-clip" :class="{ 'player-video-clip--visible': showVideoSection }">
        <div class="player-video-inner">
          <Transition name="player-scroll">
            <div v-if="showVideoSection" class="player-video">
              <div id="yt-player-inline"></div>
            </div>
          </Transition>
        </div>
      </div>

      <!-- Info: video slides under this -->
      <div class="player-info">
        <slot name="info"></slot>
      </div>

      <!-- Progress + controls — grid-collapse so the card reacts -->
      <div class="player-body-clip" :class="{ 'player-body-clip--hidden': !showControls }">
        <div class="player-body">

          <!-- Progress bar -->
          <div class="player-progress">
            <div class="progress-track" @click="onSeekClick" ref="trackRef">
              <div class="progress-fill" :style="{ width: progressPct + '%' }"></div>
              <div class="progress-thumb" :style="{ left: progressPct + '%' }"></div>
            </div>
            <div class="progress-times">
              <span>{{ formatTime(currentTime) }}</span>
              <span>{{ formatTime(duration) }}</span>
            </div>
          </div>

          <!-- Controls -->
          <div class="player-controls">
            <AppButton variant="ghost" class="skip-btn" @click="skip(-10)" title="Back 10s">
              <i class="fas fa-undo"></i><span>10</span>
            </AppButton>

            <AppButton variant="icon" size="lg" class="play-btn app-btn--primary" @click="togglePlay()">
              <i :class="isPlaying ? 'fas fa-pause' : 'fas fa-play'"></i>
            </AppButton>

            <AppButton variant="ghost" class="skip-btn" @click="skip(10)" title="Forward 10s">
              <i class="fas fa-redo"></i><span>10</span>
            </AppButton>

            <div class="volume-row">
              <i class="fas fa-volume-up"></i>
              <input
                type="range"
                v-model="volume"
                min="0"
                max="100"
                @input="onVolumeInput(Number(volume))"
              />
            </div>
          </div>

        </div>
      </div>

      <!-- Extra buttons row — always visible, controls slide under this -->
      <div class="player-extra" v-if="$slots.extra">
        <slot name="extra"></slot>
      </div>

    </div>
  </div>
</template>


<script setup>
import { ref, watch, onMounted, onUnmounted, nextTick } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'

const props = defineProps({
  videoId:   { type: String, default: null },
  showVideo: { type: Boolean, default: false },
})

const emit = defineEmits(['close', 'open-video', 'close-video', 'video-ended'])

const trackRef  = ref(null)
const maximized = ref(false)

const currentTime = ref(0)
const duration    = ref(0)
const isPlaying   = ref(false)
const volume      = ref(50)
const progressPct = ref(0)

// Sequenced visibility: controls hide first, then video appears (and reverse on close)
const showControls    = ref(true)
const showVideoSection = ref(false)

const SLIDE_MS = 580 // must match CSS transition duration

let interval     = null
let inlinePlayer = null
let startSeconds = 0

// Returns whichever player is currently "active"
function active() {
  return (props.showVideo && inlinePlayer) ? inlinePlayer : window.player
}

watch(() => props.showVideo, (val) => {
  if (val) {
    // 1. Slide controls down
    startSeconds = Math.floor(window.player?.getCurrentTime() ?? 0)
    window.player?.pauseVideo()
    showControls.value = false

    // 2. After controls finish, slide video up and create player
    setTimeout(async () => {
      showVideoSection.value = true
      await nextTick()
      inlinePlayer = new YT.Player('yt-player-inline', {
        videoId: props.videoId,
        playerVars: { autoplay: 1, start: startSeconds, rel: 0 },
        width: '100%',
        height: '100%',
        events: {
          onReady: (e) => {
            e.target.setVolume(volume.value)
          },
          onStateChange: (e) => {
            if (e.data === 0) emit('video-ended')
          },
        },
      })
    }, SLIDE_MS)
  } else {
    // 1. Capture time and slide video down
    const resumeAt = inlinePlayer?.getCurrentTime?.() ?? startSeconds
    const playerRef = inlinePlayer
    inlinePlayer = null
    showVideoSection.value = false

    // 2. After video finishes, restore audio and slide controls up
    setTimeout(() => {
      window.player?.seekTo(resumeAt, true)
      window.player?.playVideo()
      playerRef?.destroy()
      showControls.value = true
    }, SLIDE_MS)
  }
})

// When the song changes while the video is open, switch the inline video too
watch(() => props.videoId, (newId, oldId) => {
  if (!newId || newId === oldId || !props.showVideo || !inlinePlayer) return
  inlinePlayer.loadVideoById(newId)
  // window.player also loaded the new video via playSong() — keep it paused
  setTimeout(() => window.player?.pauseVideo(), 100)
})

onMounted(() => {
  interval = setInterval(() => {
    const ap = active()
    currentTime.value = ap?.getCurrentTime() ?? 0
    duration.value    = ap?.getDuration()    ?? 0
    isPlaying.value   = ap?.getPlayerState() === 1
    progressPct.value = duration.value > 0
      ? (currentTime.value / duration.value) * 100
      : 0
    const vol = window.player?.getVolume()
    if (vol != null) volume.value = vol
  }, 500)
})

onUnmounted(() => {
  clearInterval(interval)
  if (inlinePlayer) {
    inlinePlayer.destroy()
    inlinePlayer = null
  }
})

function togglePlay() {
  const ap = active()
  if (!ap) return
  ap.getPlayerState() === 1 ? ap.pauseVideo() : ap.playVideo()
}

function skip(seconds) {
  const ap = active()
  if (!ap) return
  ap.seekTo((ap.getCurrentTime() ?? 0) + seconds, true)
}

function onSeekClick(e) {
  const rect = trackRef.value.getBoundingClientRect()
  const pct  = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
  active()?.seekTo(pct * duration.value, true)
}

function onVolumeInput(val) {
  window.player?.setVolume(val)
  inlinePlayer?.setVolume(val)
}

function formatTime(s) {
  if (!s || isNaN(s)) return '0:00'
  const m   = Math.floor(s / 60)
  const sec = Math.floor(s % 60).toString().padStart(2, '0')
  return `${m}:${sec}`
}
</script>

<style>
.music-player {
  position: fixed;
  bottom: var(--sp-5);
  right: var(--sp-5);
  z-index: 200;
}

.music-player--maximized {
  right: var(--sp-5);
  bottom: var(--sp-5);
}

.player-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--r-xl);
  padding: var(--sp-4) var(--sp-5);
  width: min(36rem, calc(100vw - 2rem));
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  box-shadow: var(--shadow-xl);
  position: relative;
  transition: width 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}

.music-player--maximized .player-card {
  width: min(900px, calc(100vw - 2rem));
}

/* Inline video clip — grid-collapse so height grows with the slide */
.player-video-clip {
  display: grid;
  grid-template-rows: 0fr;
  margin-bottom: calc(-1 * var(--sp-3));
  transition: grid-template-rows 0.58s cubic-bezier(0.76, 0, 0.24, 1),
              margin-bottom      0.58s cubic-bezier(0.76, 0, 0.24, 1);
}

.player-video-clip--visible {
  grid-template-rows: 1fr;
  margin-bottom: 0;
}

.player-video-inner {
  overflow: hidden;
  min-height: 0;
}

/* Inline video */
.player-video {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: var(--r-md);
  overflow: hidden;
  background: var(--bg-video);
}

.player-video > div,
.player-video iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}

.player-video-close {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translate(-50%, -50%);
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--r-full);
  color: var(--text-muted);
  width: 1.75rem;
  height: 1.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  cursor: pointer;
  z-index: 10;
  transition: color var(--transition), border-color var(--transition);
  box-shadow: var(--shadow-sm);
}

.player-video-close:hover {
  color: var(--text-primary);
  border-color: var(--accent-primary);
}

.player-maximize,
.player-close-border {
  position: absolute;
  top: 0;
  transform: translateY(-50%);
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--r-full);
  color: var(--text-muted);
  width: 1.75rem;
  height: 1.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.65rem;
  cursor: pointer;
  z-index: 10;
  transition: color var(--transition), border-color var(--transition);
  box-shadow: var(--shadow-sm);
}

.player-close-border { right: var(--sp-4); }
.player-maximize     { right: calc(var(--sp-4) + 2.1rem); }

.player-maximize:hover,
.player-close-border:hover {
  color: var(--text-primary);
  border-color: var(--accent-primary);
}

/* Info row — sits on top so video slides under it */
.player-info {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  min-width: 0;
  position: relative;
  z-index: 20;
  background: var(--bg-card);
}

.player-info img {
  width: 3rem;
  height: 3rem;
  object-fit: cover;
  border-radius: var(--r-md);
  flex-shrink: 0;
}

.player-info a {
  display: block;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--fs-sm);
  color: var(--text-primary);
  font-weight: var(--fw-medium);
  line-height: 1.4;
}

.player-info a + a {
  font-size: var(--fs-xs);
  font-weight: var(--fw-normal);
  color: var(--text-secondary);
}

.player-info > div {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

/* Controls: grid-collapse so height + slide animate together */
.player-body-clip {
  display: grid;
  grid-template-rows: 1fr;
  transition: grid-template-rows 0.58s cubic-bezier(0.76, 0, 0.24, 1),
              margin-bottom      0.58s cubic-bezier(0.76, 0, 0.24, 1);
}

.player-body-clip--hidden {
  grid-template-rows: 0fr;
  margin-bottom: calc(-1 * var(--sp-3)); /* cancel the flex gap */
}

.player-body {
  overflow: hidden;      /* required for grid-row collapse */
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  transition: transform 0.58s cubic-bezier(0.76, 0, 0.24, 1);
}

.player-body-clip--hidden .player-body {
  transform: translateY(100%);
}

/* Video clip slide transition */
.player-scroll-leave-active,
.player-scroll-enter-active {
  transition: transform 0.58s cubic-bezier(0.76, 0, 0.24, 1);
  overflow: hidden;
}
.player-scroll-leave-to,
.player-scroll-enter-from {
  transform: translateY(100%);
}

/* Progress bar */
.player-progress {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.progress-track {
  position: relative;
  height: 6px;
  background: var(--border-color);
  border-radius: var(--r-full);
  cursor: pointer;
  overflow: visible;
  transition: height var(--transition);
}

.progress-track:hover { height: 8px; }

.progress-track:hover .progress-thumb { opacity: 1; }

.progress-fill {
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  background: var(--accent-primary);
  border-radius: var(--r-full);
  pointer-events: none;
}

.progress-thumb {
  position: absolute;
  top: 50%;
  width: 14px;
  height: 14px;
  background: var(--progress-thumb-bg);
  border: 2px solid var(--accent-primary);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--transition), transform var(--transition);
  box-shadow: var(--shadow-sm);
}

.progress-track:hover .progress-thumb {
  opacity: 1;
  transform: translate(-50%, -50%) scale(1.15);
}

.progress-times {
  display: flex;
  justify-content: space-between;
  font-size: 0.7rem;
  color: var(--text-muted);
}

/* Controls */
.player-controls {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
}

.player-extra {
  display: flex;
  align-items: center;
  gap: var(--sp-1);
  padding-top: var(--sp-1);
  border-top: 1px solid var(--border-subtle);
  position: relative;
  z-index: 1;
  background: var(--bg-card);
}

.skip-btn {
  position: relative;
  width: 2.2rem;
  height: 2.2rem;
  flex-direction: column;
  gap: 1px;
}

.skip-btn i    { font-size: 0.85rem; }

.skip-btn span {
  font-size: 0.55rem;
  font-weight: 700;
  color: var(--text-muted);
  line-height: 1;
}

.volume-row {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  flex: 1;
  min-width: 0;
}

.volume-row i {
  font-size: 0.75rem;
  color: var(--text-muted);
  flex-shrink: 0;
}

.volume-row input[type='range'] {
  flex: 1;
  -webkit-appearance: none;
  appearance: none;
  height: 3px;
  background: var(--border-color);
  border-radius: var(--r-full);
  outline: none;
  cursor: pointer;
  accent-color: var(--accent-primary);
  min-width: 0;
}

.volume-row input[type='range']::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--accent-primary);
  cursor: pointer;
}
</style>
