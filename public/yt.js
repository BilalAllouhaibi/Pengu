function onYouTubeIframeAPIReady() {
  window.player = new YT.Player('yt-player', {
    height: '0',
    width: '0',
    events: {
      'onStateChange': onPlayerStateChange
    }
  });
}

function onPlayerStateChange(event) {
  if (event.data === YT.PlayerState.ENDED) {
    playNextFromQueue()
  }
}

function playNextFromQueue() {
  var store = window.__store__
  if (!store) return
  var queue = store.state.player.queue
  if (!queue.length) return
  var current = store.state.player.currentSong
  var next = queue[0]
  if (current) store.commit('player/pushHistory', current)
  store.commit('player/removeFromQueue', 0)
  store.commit('player/setSong', next)
  window.player.loadVideoById(next.videoId)
}
