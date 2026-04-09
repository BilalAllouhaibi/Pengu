<template>
  <form class="app-search" @submit.prevent="$emit('submit')">
    <input
      type="search"
      :placeholder="placeholder"
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
    />
    <button type="submit" class="app-search__btn">
      <i class="fas fa-search"></i>
    </button>
  </form>
</template>

<script setup>
defineProps({
  modelValue:  { type: String, default: '' },
  placeholder: { type: String, default: 'Search…' },
})
defineEmits(['update:modelValue', 'submit'])
</script>

<style>
.app-search {
  display: flex;
  align-items: center;
  height: 2rem;
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  border-radius: var(--r-full);
  padding: 0 0.2rem 0 var(--sp-4);
  transition: border-color var(--transition), box-shadow var(--transition);
}

.app-search:focus-within {
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px var(--accent-glow);
}

.app-search input[type='search'] {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: var(--text-primary);
  font-family: var(--font);
  font-size: var(--fs-sm);
  min-width: 0;
}

.app-search input[type='search']::placeholder { color: var(--text-muted); }
.app-search [type='search']::-webkit-search-cancel-button { -webkit-appearance: none; }

.app-search__btn {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.6rem;
  height: 1.6rem;
  background: var(--accent-primary);
  border-radius: var(--r-full);
  border: none;
  cursor: pointer;
  transition: background var(--transition);
}

.app-search__btn i { font-size: 0.6rem; color: var(--text-on-accent); }
.app-search__btn:hover { background: var(--accent-hover); }
</style>
