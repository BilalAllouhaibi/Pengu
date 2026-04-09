export function usePlayer() {
  function playSong(videoId) {
    window.player?.loadVideoById(videoId)
  }

  function pauseSong() {
    window.player?.pauseVideo()
  }

  function resumeSong() {
    window.player?.playVideo()
  }

  function togglePlay() {
    const state = window.player?.getPlayerState()
    if (state === 1) {
      window.player?.pauseVideo()
    } else {
      window.player?.playVideo()
    }
  }

  function setVolume(volume) {
    window.player?.setVolume(volume)
  }

  function skip(seconds) {
    const current = window.player?.getCurrentTime() ?? 0
    window.player?.seekTo(current + seconds, true)
  }

  function seekTo(seconds) {
    window.player?.seekTo(seconds, true)
  }

  function getCurrentTime() {
    return window.player?.getCurrentTime() ?? 0
  }

  function getDuration() {
    return window.player?.getDuration() ?? 0
  }

  function getState() {
    return window.player?.getPlayerState() ?? -1
  }

  function loadPlaylist(videoIds) {
    window.player?.loadPlaylist(videoIds)
  }

  function nextVideo() {
    window.player?.nextVideo()
  }

  function prevVideo() {
    window.player?.previousVideo()
  }

  function getPlaylistIndex() {
    return window.player?.getPlaylistIndex() ?? 0
  }

  return {
    playSong, pauseSong, resumeSong, togglePlay,
    setVolume, skip, seekTo, getCurrentTime, getDuration, getState,
    loadPlaylist, nextVideo, prevVideo, getPlaylistIndex,
  }
}
