import axios from 'axios'
import { YT_API, API_KEY, parseThumbnails } from '@/utils/youtube'

export default {
  namespaced: true,

  state: () => ({
    results: [],
    activeGenre: null,
  }),

  mutations: {
    setResults(state, results) {
      state.results = results
    },
    setGenre(state, genre) {
      state.activeGenre = genre
    },
  },

  actions: {
    async loadTop({ commit, state }) {
      try {
        const q = state.activeGenre
          ? `${state.activeGenre.keyword} playlists`
          : 'top music playlists'
        const { data } = await axios.get(`${YT_API}/search`, {
          params: { part: 'snippet', q, type: 'playlist', maxResults: 50, key: API_KEY },
        })
        const results = data.items.map(item => ({
          browseId: item.id.playlistId,
          title: item.snippet.title,
          thumbnails: parseThumbnails(item.snippet),
        }))
        commit('setResults', results)
      } catch {
        alert('Error loading top playlists. Check your API key.')
      }
    },

    async search({ commit, state }, searchTerm) {
      try {
        const q = state.activeGenre
          ? `${searchTerm} ${state.activeGenre.keyword}`
          : searchTerm
        const { data } = await axios.get(`${YT_API}/search`, {
          params: { part: 'snippet', q, type: 'playlist', maxResults: 50, key: API_KEY },
        })
        const results = data.items.map(item => ({
          browseId: item.id.playlistId,
          title: item.snippet.title,
          thumbnails: parseThumbnails(item.snippet),
        }))
        commit('setResults', results)
      } catch {
        alert('Error searching playlists. Check your API key.')
      }
    },
  },
}
