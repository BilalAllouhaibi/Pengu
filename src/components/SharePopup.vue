<template>
  <div class="share-wrapper" ref="wrapperRef">
    <slot :toggle="toggle" />

    <Transition name="share-pop">
      <div v-if="open" class="share-menu" :style="menuStyle">
        <div class="share-title">Share</div>

        <button class="share-item" @click="copyLink">
          <i class="fas fa-link"></i>
          <span>{{ copied ? 'Copied!' : 'Copy link' }}</span>
        </button>

        <a class="share-item" :href="twitterUrl" target="_blank" rel="noopener" @click="close">
          <i class="fab fa-x-twitter"></i>
          <span>Post on X</span>
        </a>

        <a class="share-item" :href="whatsappUrl" target="_blank" rel="noopener" @click="close">
          <i class="fab fa-whatsapp"></i>
          <span>WhatsApp</span>
        </a>

        <button class="share-item" @click="shareDiscord">
          <i class="fab fa-discord"></i>
          <span>Discord</span>
        </button>

        <a class="share-item" :href="emailUrl" target="_blank" rel="noopener" @click="close">
          <i class="fas fa-envelope"></i>
          <span>Email</span>
        </a>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  url:   { type: String, required: true },
  title: { type: String, default: '' },
  align: { type: String, default: 'left' }, // 'left' | 'right'
})

const open      = ref(false)
const copied    = ref(false)
const wrapperRef = ref(null)

const menuStyle = computed(() =>
  props.align === 'right' ? { right: '0', left: 'auto' } : {}
)

const encodedUrl   = computed(() => encodeURIComponent(props.url))
const encodedTitle = computed(() => encodeURIComponent(props.title))

const twitterUrl  = computed(() =>
  `https://twitter.com/intent/tweet?text=${encodedTitle.value}&url=${encodedUrl.value}`
)
const whatsappUrl = computed(() =>
  `https://wa.me/?text=${encodedTitle.value}%20${encodedUrl.value}`
)
const emailUrl    = computed(() =>
  `mailto:?subject=${encodedTitle.value}&body=${encodedUrl.value}`
)

function toggle() {
  open.value = !open.value
  copied.value = false
}

function close() {
  open.value = false
}

async function shareDiscord() {
  await navigator.clipboard.writeText(props.url)
  window.open('https://discord.com/channels/@me', '_blank', 'noopener')
  close()
}

async function copyLink() {
  await navigator.clipboard.writeText(props.url)
  copied.value = true
  setTimeout(() => {
    copied.value = false
    close()
  }, 1500)
}

function onClickOutside(e) {
  if (open.value && wrapperRef.value && !wrapperRef.value.contains(e.target)) {
    close()
  }
}

onMounted(() => document.addEventListener('mousedown', onClickOutside))
onUnmounted(() => document.removeEventListener('mousedown', onClickOutside))
</script>

<style scoped>
.share-wrapper {
  position: relative;
  display: inline-flex;
}

.share-menu {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 0;
  z-index: 999;
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  border-radius: var(--r-xl);
  padding: var(--sp-2);
  min-width: 180px;
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  gap: var(--sp-1);
}

.share-title {
  font-size: var(--fs-xs);
  font-weight: var(--fw-semibold);
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  padding: var(--sp-1) var(--sp-3) var(--sp-2);
}

.share-item {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  padding: var(--sp-2) var(--sp-3);
  border-radius: var(--r-lg);
  border: none;
  background: none;
  color: var(--text-primary);
  font-family: var(--font);
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  cursor: pointer;
  text-decoration: none;
  transition: background var(--transition), color var(--transition);
}

.share-item:hover {
  background: var(--bg-card);
  color: var(--accent-primary);
}

.share-item i {
  width: 1.1em;
  text-align: center;
  flex-shrink: 0;
  font-size: var(--fs-base);
}

/* Transition */
.share-pop-enter-active { transition: opacity 0.15s, transform 0.15s; }
.share-pop-leave-active  { transition: opacity 0.1s,  transform 0.1s; }
.share-pop-enter-from,
.share-pop-leave-to { opacity: 0; transform: translateY(6px); }
</style>
