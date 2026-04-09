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
        <div v-for="playlist in playlists" :key="playlist.browseId" :data-tooltip="playlist.title">
          <img
            :src="playlist.thumbnails[1]?.url || playlist.thumbnails[0]?.url"
            @click="selectPlaylist(playlist)"
            style="cursor:pointer"
          />
          <a @click="selectPlaylist(playlist)">{{ playlist.title }}</a>
        </div>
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

const playlists   = computed(() => store.state.playlists.results)
const activeGenre = computed(() => store.state.playlists.activeGenre)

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
  store.commit('playlists/setGenre', cat.id === 'all' ? null : cat)
  if (route.query.results) {
    await store.dispatch('playlists/search', route.query.results)
  } else {
    await store.dispatch('playlists/loadTop')
  }
}

watch(() => route.query.results, async (q) => {
  if (q) {
    await store.dispatch('playlists/search', q)
  } else {
    await store.dispatch('playlists/loadTop')
  }
})

onMounted(async () => {
  if (route.query.results) {
    await store.dispatch('playlists/search', route.query.results)
  } else {
    await store.dispatch('playlists/loadTop')
  }
})

function selectPlaylist(playlist) {
  router.push({ name: 'PlaylistDetail', params: { playlistId: playlist.browseId }, query: { title: playlist.title } })
}
</script>
