<template>
  <button :class="['app-btn', `app-btn--${variant}`, `app-btn--${size}`]" v-bind="$attrs">
    <slot />
  </button>
</template>

<script setup>
defineProps({
  variant: { type: String, default: 'secondary' }, // primary | secondary | ghost | danger | icon
  size:    { type: String, default: 'md' },         // sm | md | lg
})
</script>

<style>
.app-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.35em;
  font-family: var(--font);
  font-weight: var(--fw-medium);
  border-radius: var(--r-full);
  cursor: pointer;
  transition: background var(--transition), color var(--transition),
              border-color var(--transition), transform var(--transition),
              box-shadow var(--transition);
  white-space: nowrap;
  border: 1px solid transparent;
  line-height: 1;
}

.app-btn:hover  { transform: scale(1.04); }
.app-btn:active { transform: scale(0.97); }

/* ── Sizes ───────────────────────────────── */
.app-btn--sm { font-size: var(--fs-xs);  padding: 0.4rem 1rem;    }
.app-btn--md { font-size: var(--fs-sm);  padding: 0.55rem 1.25rem; }
.app-btn--lg { font-size: var(--fs-base);padding: 0.7rem 1.6rem;  }

/* ── Variants ────────────────────────────── */
.app-btn--primary {
  background: var(--accent-primary);
  color: var(--text-on-accent);
  border-color: var(--accent-primary);
}
.app-btn--primary:hover {
  background: var(--accent-hover);
  border-color: var(--accent-hover);
}

.app-btn--secondary {
  background: var(--bg-elevated);
  color: var(--text-primary);
  border-color: var(--border-color);
}
.app-btn--secondary:hover {
  border-color: var(--accent-primary);
}

.app-btn--ghost {
  background: transparent;
  color: var(--text-secondary);
  border-color: transparent;
}
.app-btn--ghost:hover {
  background: var(--bg-elevated);
  color: var(--text-primary);
}

.app-btn--danger {
  background: transparent;
  color: var(--text-secondary);
  border-color: var(--border-color);
}
.app-btn--danger:hover {
  background: var(--color-danger);
  color: var(--text-on-danger);
  border-color: var(--color-danger);
}

/* Icon — circle, no text, fixed dimensions */
.app-btn--icon {
  background: transparent;
  color: var(--text-secondary);
  border-color: var(--border-color);
  border-radius: 50%;
  padding: 0;
}
.app-btn--icon.app-btn--sm { width: 1.8rem; height: 1.8rem; font-size: 0.65rem; }
.app-btn--icon.app-btn--md { width: 2.1rem; height: 2.1rem; font-size: 0.75rem; }
.app-btn--icon.app-btn--lg { width: 2.6rem; height: 2.6rem; font-size: 1rem;    }
.app-btn--icon:hover {
  background: var(--bg-elevated);
  color: var(--text-primary);
  border-color: var(--accent-primary);
}

/* Primary icon (orange circle — play button in player) */
.app-btn--icon.app-btn--primary {
  background: var(--accent-primary);
  color: var(--text-on-accent);
  border-color: var(--accent-primary);
}
.app-btn--icon.app-btn--primary:hover {
  background: var(--accent-hover);
  border-color: var(--accent-hover);
}

/* Danger icon (red circle — remove button) */
.app-btn--icon.app-btn--danger {
  background: transparent;
  color: var(--text-secondary);
  border-color: var(--border-color);
}
.app-btn--icon.app-btn--danger:hover {
  background: var(--color-danger);
  color: var(--text-on-danger);
  border-color: var(--color-danger);
}
</style>
