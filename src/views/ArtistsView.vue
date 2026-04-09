<template>
  <div class="page">

    <div class="genre-chips">
      <button
        v-for="cat in categories"
        :key="cat.id"
        class="genre-chip"
        :class="{ active: activeGenre?.id === cat.id || (cat.id === 'all' && !activeGenre) }"
        @click="selectGenre(cat)"
      >
        {{ cat.label }}
      </button>
    </div>

    <ResultGrid>
      <template #info>
        <div v-for="artist in artists" :key="artist.browseId" :data-tooltip="artist.name" @click="router.push(`/artist/${artist.browseId}`)">
          <img :src="artist.thumbnails[1]?.url || artist.thumbnails[0]?.url" />
          <i>{{ artist.name }}</i>
        </div>
        <i v-if="artists?.length === 0">
          No results for "{{ route.query.results }}"
        </i>
      </template>
    </ResultGrid>
  </div>
</template>

<script setup>
import { computed, onMounted, watch } from 'vue'
import { useStore } from 'vuex'
import { useRoute, useRouter } from 'vue-router'
import ResultGrid from '@/components/ResultGrid.vue'

const store  = useStore()
const route  = useRoute()
const router = useRouter()

const artists     = computed(() => store.state.artists.results)
const activeGenre = computed(() => store.state.artists.activeGenre)

const categories = [
  { id: 'all',        label: 'All',        keyword: null },
  { id: 'pop',        label: 'Pop',        keyword: 'pop music' },
  { id: 'hiphop',     label: 'Hip-Hop',    keyword: 'hip hop music' },
  { id: 'rock',       label: 'Rock',       keyword: 'rock music' },
  { id: 'rnb',        label: 'R&B',        keyword: 'r&b soul music' },
  { id: 'electronic', label: 'Electronic', keyword: 'electronic music' },
  { id: 'classical',  label: 'Classical',  keyword: 'classical music' },
  { id: 'jazz',       label: 'Jazz',       keyword: 'jazz music' },
]

async function selectGenre(cat) {
  store.commit('artists/setGenre', cat.id === 'all' ? null : cat)
  if (route.query.results) {
    await store.dispatch('artists/search', route.query.results)
  } else {
    await store.dispatch('artists/loadTop')
  }
}

watch(() => route.query.results, async (q) => {
  if (q) {
    await store.dispatch('artists/search', q)
  } else {
    await store.dispatch('artists/loadTop')
  }
})

onMounted(async () => {
  if (route.query.results) {
    await store.dispatch('artists/search', route.query.results)
  } else {
    await store.dispatch('artists/loadTop')
  }
})
</script>
