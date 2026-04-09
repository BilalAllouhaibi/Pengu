import axios from 'axios'
import { YT_API, API_KEY, parseThumbnails } from '@/utils/youtube'

export default {
  namespaced: true,

  state: () => ({
    results: [],
    activeGenre: null, // { id, label, keyword } or null for All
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
        if (state.activeGenre) {
          // Genre selected — search for top songs in that genre
          const { data } = await axios.get(`${YT_API}/search`, {
            params: { part: 'snippet', q: state.activeGenre.keyword, type: 'video', maxResults: 50, key: API_KEY },
          })
          const results = data.items.map(item => ({
            videoId: item.id.videoId,
            name: item.snippet.title,
            artist: { name: item.snippet.channelTitle, id: item.snippet.channelId },
            thumbnails: parseThumbnails(item.snippet),
          }))
          commit('setResults', results)
        } else {
          // No genre — load overall top music chart
          const { data } = await axios.get(`${YT_API}/videos`, {
            params: { part: 'snippet', chart: 'mostPopular', videoCategoryId: 10, maxResults: 50, key: API_KEY },
          })
          const results = data.items.map(item => ({
            videoId: item.id,
            name: item.snippet.title,
            artist: { name: item.snippet.channelTitle, id: item.snippet.channelId },
            thumbnails: parseThumbnails(item.snippet),
          }))
          commit('setResults', results)
        }
      } catch {
        alert('Error loading songs. Check your API key.')
      }
    },

    async search({ commit, state }, searchTerm) {
      try {
        const q = state.activeGenre
          ? `${searchTerm} ${state.activeGenre.keyword}`
          : searchTerm
        const { data } = await axios.get(`${YT_API}/search`, {
          params: { part: 'snippet', q, type: 'video', maxResults: 50, key: API_KEY },
        })
        const results = data.items.map(item => ({
          videoId: item.id.videoId,
          name: item.snippet.title,
          artist: { name: item.snippet.channelTitle, id: item.snippet.channelId },
          thumbnails: parseThumbnails(item.snippet),
        }))
        commit('setResults', results)
      } catch {
        alert('Error searching songs. Check your API key.')
      }
    },
  },
}
