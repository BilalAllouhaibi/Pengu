<template>
  <div class="artist-overlay" @click="$emit('close')">
    <div class="artist-card" @click.stop>
      <AppButton variant="icon" size="sm" class="artist-close" @click="$emit('close')">
        <i class="fas fa-times"></i>
      </AppButton>
      <div class="artist-body">
        <slot name="info"></slot>
      </div>
    </div>
  </div>
</template>

<script setup>
import AppButton from '@/components/ui/AppButton.vue'
defineEmits(['close'])
</script>

<style>
.artist-overlay {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-overlay);
  z-index: 300;
  backdrop-filter: blur(6px);
  padding: var(--sp-4);
}

.artist-card {
  position: relative;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--r-2xl);
  padding: var(--sp-8);
  width: min(26rem, 100%);
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: var(--shadow-xl);
}

.artist-close {
  position: absolute;
  top: var(--sp-4);
  right: var(--sp-4);
}

.artist-body {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
}

.artist-body img {
  width: 5rem;
  height: 5rem;
  object-fit: cover;
  border-radius: var(--r-md);
}

.artist-body h3 {
  font-size: var(--fs-sm);
  font-weight: var(--fw-normal);
  color: var(--text-secondary);
  line-height: 1.6;
}

.artist-body input[type='text'] {
  width: 100%;
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  border-radius: var(--r-md);
  color: var(--text-primary);
  font-family: var(--font);
  font-size: var(--fs-sm);
  padding: var(--sp-2) var(--sp-3);
  outline: none;
  transition: border-color var(--transition);
}

.artist-body input[type='text']:focus {
  border-color: var(--accent-primary);
}

.artist-body button {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  font-size: var(--fs-sm);
  color: var(--text-secondary);
  padding: var(--sp-2) 0;
  transition: color var(--transition);
}

.artist-body button:hover {
  color: var(--accent-primary);
}

.artist-body button i {
  font-size: var(--fs-base);
}
</style>
