let toastTimer = null

export default {
  namespaced: true,
  state: () => ({
    currentSong: null,
    queue: [],
    history: [],
    toast: '',
  }),
  mutations: {
    setSong(state, song) {
      state.currentSong = song
    },
    clearSong(state) {
      state.currentSong = null
    },
    addToQueue(state, song) {
      state.queue.push(song)
    },
    removeFromQueue(state, index) {
      state.queue.splice(index, 1)
    },
    clearQueue(state) {
      state.queue = []
    },
    unshiftQueue(state, song) {
      state.queue.unshift(song)
    },
    pushHistory(state, song) {
      state.history.push(song)
      if (state.history.length > 50) state.history.shift()
    },
    popHistory(state) {
      state.history.pop()
    },
    setToast(state, msg) {
      state.toast = msg
    },
  },
  actions: {
    showToast({ commit }, msg) {
      commit('setToast', msg)
      clearTimeout(toastTimer)
      toastTimer = setTimeout(() => commit('setToast', ''), 2500)
    },
    playNext({ state, commit }) {
      if (!state.queue.length) return null
      const next = state.queue[0]
      if (state.currentSong) commit('pushHistory', state.currentSong)
      commit('removeFromQueue', 0)
      commit('setSong', next)
      return next
    },
    playPrev({ state, commit }) {
      if (!state.history.length) return null
      const prev = state.history[state.history.length - 1]
      if (state.currentSong) commit('unshiftQueue', state.currentSong)
      commit('popHistory')
      commit('setSong', prev)
      return prev
    },
  },
}
