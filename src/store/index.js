import { createStore } from 'vuex'
import songs from './modules/songs'
import artists from './modules/artists'
import playlists from './modules/playlists'
import player from './modules/player'
import myplaylists from './modules/myplaylists'

export default createStore({
  modules: {
    songs,
    artists,
    playlists,
    player,
    myplaylists,
  },
})
