<template>
  <Teleport to="body">
    <div ref="backdropRef" class="vmodal-backdrop" @click.self="handleClose">
      <div ref="cardRef" class="vmodal-card">

        <!-- Header -->
        <div class="vmodal-header">
          <span class="vmodal-title">{{ title }}</span>
          <button class="vmodal-close" @click="handleClose">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <!-- Video embed (YT.Player mounts here) -->
        <div class="vmodal-video">
          <div id="yt-modal-player"></div>
        </div>

      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  videoId: { type: String, required: true },
  title:   { type: String, default: '' },
  origin:  { type: Object, default: null }, // { x, y, w, h } of the source thumbnail
})

const emit = defineEmits(['close'])

const backdropRef = ref(null)
const cardRef     = ref(null)
const closing     = ref(false)

const startSeconds = Math.floor(window.player?.getCurrentTime() ?? 0)
let modalPlayer = null

// Stored transform values so close animation can mirror open
let snapTx = 0, snapTy = 0, snapSx = 0.05, snapSy = 0.05

function computeSnap() {
  if (!props.origin || !cardRef.value) return
  const cardRect = cardRef.value.getBoundingClientRect()
  const thumbCX  = props.origin.x + props.origin.w / 2
  const thumbCY  = props.origin.y + props.origin.h / 2
  const cardCX   = cardRect.left + cardRect.width  / 2
  const cardCY   = cardRect.top  + cardRect.height / 2
  snapTx = thumbCX - cardCX
  snapTy = thumbCY - cardCY
  snapSx = props.origin.w / cardRect.width
  snapSy = props.origin.h / cardRect.height
}

function animateOpen() {
  computeSnap()
  const { tx, ty, sx, sy } = { tx: snapTx, ty: snapTy, sx: snapSx, sy: snapSy }

  // Backdrop fades in
  backdropRef.value.animate(
    [{ opacity: 0 }, { opacity: 1 }],
    { duration: 320, easing: 'ease', fill: 'both' }
  )

  // Card: snatched up from the thumbnail with a swirl
  cardRef.value.animate([
    // 0% — sitting at thumbnail, tiny, spun 200deg
    {
      transform: `translate(${tx}px, ${ty}px) scale(${sx}, ${sy}) rotate(200deg)`,
      opacity: 0,
      borderRadius: '10px',
    },
    // 28% — corkscrewing up, elongated
    {
      transform: `translate(${tx * 0.18}px, ${ty * 0.28}px) scale(0.82, 1.55) rotate(60deg)`,
      opacity: 1,
      borderRadius: '16px',
      offset: 0.28,
    },
    // 55% — spinning through center, nearly full size
    {
      transform: `translate(0, -12px) scale(1.04, 0.93) rotate(-12deg)`,
      offset: 0.55,
    },
    // 75% — overshoots slightly, almost settled
    {
      transform: `translate(0, 4px) scale(0.98, 1.02) rotate(4deg)`,
      offset: 0.75,
    },
    // 88% — tiny counter-swing
    {
      transform: `translate(0, -2px) scale(1.005, 0.997) rotate(-1deg)`,
      offset: 0.88,
    },
    // 100% — locked in
    {
      transform: 'translate(0, 0) scale(1) rotate(0deg)',
      opacity: 1,
      borderRadius: '20px',
    },
  ], { duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' })
}

async function animateClose() {
  const { tx, ty, sx, sy } = { tx: snapTx, ty: snapTy, sx: snapSx, sy: snapSy }

  // Backdrop fades out
  backdropRef.value.animate(
    [{ opacity: 1 }, { opacity: 0 }],
    { duration: 380, easing: 'ease-in', fill: 'both' }
  )

  // Card: swirled back into thumbnail
  const anim = cardRef.value.animate([
    // 0% — full size, no rotation
    {
      transform: 'translate(0, 0) scale(1) rotate(0deg)',
      opacity: 1,
      borderRadius: '20px',
    },
    // 30% — starts spinning and elongating as it gets pulled
    {
      transform: `translate(${tx * 0.2}px, ${ty * 0.28}px) scale(0.84, 1.6) rotate(-55deg)`,
      opacity: 0.85,
      borderRadius: '14px',
      offset: 0.3,
    },
    // 100% — snapped back into thumbnail, fully spun
    {
      transform: `translate(${tx}px, ${ty}px) scale(${sx}, ${sy}) rotate(-200deg)`,
      opacity: 0,
      borderRadius: '8px',
    },
  ], { duration: 420, easing: 'cubic-bezier(0.64, 0, 0.78, 0)', fill: 'both' })

  await anim.finished
}

async function handleClose() {
  if (closing.value) return
  closing.value = true
  await animateClose()
  emit('close')
}

function onKeydown(e) {
  if (e.key === 'Escape') handleClose()
}

onMounted(() => {
  window.player?.pauseVideo()
  document.addEventListener('keydown', onKeydown)

  animateOpen()

  modalPlayer = new YT.Player('yt-modal-player', {
    videoId: props.videoId,
    playerVars: { autoplay: 1, start: startSeconds, rel: 0 },
    width: '100%',
    height: '100%',
  })
})

onUnmounted(() => {
  const resumeAt = modalPlayer?.getCurrentTime() ?? startSeconds
  window.player?.seekTo(resumeAt, true)
  window.player?.playVideo()
  modalPlayer?.destroy()
  modalPlayer = null
  document.removeEventListener('keydown', onKeydown)
})
</script>

<style scoped>
.vmodal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 10000;
  background: var(--modal-backdrop);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--sp-4);
  opacity: 0; /* start hidden; animation takes over */
}

.vmodal-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--r-xl);
  overflow: hidden;
  width: min(860px, 92vw);
  box-shadow: var(--shadow-2xl);
  display: flex;
  flex-direction: column;
  opacity: 0; /* start hidden; animation takes over */
  will-change: transform, opacity;
}

.vmodal-header {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  padding: var(--sp-4) var(--sp-5);
  border-bottom: 1px solid var(--border-color);
  flex-shrink: 0;
}

.vmodal-title {
  flex: 1;
  font-size: var(--fs-sm);
  font-weight: var(--fw-semibold);
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

.vmodal-close {
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  font-size: var(--fs-base);
  padding: var(--sp-1);
  border-radius: var(--r-sm);
  flex-shrink: 0;
  transition: color var(--transition);
  line-height: 1;
}

.vmodal-close:hover { color: var(--text-primary); }

.vmodal-video {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
}

.vmodal-video > div,
.vmodal-video iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}
</style>
