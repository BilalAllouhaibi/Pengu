const KEY = 'pengu-my-playlists'

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] }
}

function persist(playlists) {
  localStorage.setItem(KEY, JSON.stringify(playlists))
}

export default {
  namespaced: true,
  state: () => ({ playlists: load() }),
  mutations: {
    create(state, name) {
      state.playlists.push({ id: Date.now().toString(), name, createdAt: Date.now(), songs: [] })
      persist(state.playlists)
    },
    remove(state, id) {
      state.playlists = state.playlists.filter(p => p.id !== id)
      persist(state.playlists)
    },
    rename(state, { id, name }) {
      const pl = state.playlists.find(p => p.id === id)
      if (pl) { pl.name = name; persist(state.playlists) }
    },
    addSong(state, { playlistId, song }) {
      const pl = state.playlists.find(p => p.id === playlistId)
      if (!pl || pl.songs.some(s => s.videoId === song.videoId)) return
      pl.songs.push(song)
      persist(state.playlists)
    },
    removeSong(state, { playlistId, videoId }) {
      const pl = state.playlists.find(p => p.id === playlistId)
      if (!pl) return
      pl.songs = pl.songs.filter(s => s.videoId !== videoId)
      persist(state.playlists)
    },
  },
}
