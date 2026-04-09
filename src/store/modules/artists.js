import axios from 'axios'
import { YT_API, API_KEY, parseThumbnails } from '@/utils/youtube'

export default {
  namespaced: true,

  state: () => ({
    results: [],
    selected: null,
    activeGenre: null,
  }),

  mutations: {
    setResults(state, results) {
      state.results = results
    },
    setSelected(state, artist) {
      state.selected = artist
    },
    setGenre(state, genre) {
      state.activeGenre = genre
    },
  },

  actions: {
    async loadTop({ commit, state }) {
      try {
        const q = state.activeGenre
          ? `${state.activeGenre.keyword} artists`
          : 'popular music artists'
        const { data } = await axios.get(`${YT_API}/search`, {
          params: { part: 'snippet', q, type: 'channel', maxResults: 50, key: API_KEY },
        })
        const results = data.items.map(item => ({
          browseId: item.id.channelId,
          name: item.snippet.channelTitle,
          thumbnails: parseThumbnails(item.snippet),
        }))
        commit('setResults', results)
      } catch {
        alert('Error loading top artists. Check your API key.')
      }
    },

    async search({ commit, state }, searchTerm) {
      try {
        const q = state.activeGenre
          ? `${searchTerm} ${state.activeGenre.keyword}`
          : searchTerm
        const { data } = await axios.get(`${YT_API}/search`, {
          params: { part: 'snippet', q, type: 'channel', maxResults: 50, key: API_KEY },
        })
        const results = data.items.map(item => ({
          browseId: item.id.channelId,
          name: item.snippet.channelTitle,
          thumbnails: parseThumbnails(item.snippet),
        }))
        commit('setResults', results)
      } catch {
        alert('Error searching artists. Check your API key.')
      }
    },

    async getById({ commit }, channelId) {
      try {
        const { data } = await axios.get(`${YT_API}/channels`, {
          params: { part: 'snippet', id: channelId, key: API_KEY },
        })
        const channel = data.items[0]
        commit('setSelected', {
          browseId: channelId,
          name: channel.snippet.title,
          description: channel.snippet.description,
          thumbnails: parseThumbnails(channel.snippet),
        })
      } catch {
        alert('Error loading artist. Check your API key.')
      }
    },
  },
}
