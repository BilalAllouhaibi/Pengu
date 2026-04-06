import {createStore} from 'vuex'
import axios from "axios";

const API_KEY = process.env.VUE_APP_YOUTUBE_API_KEY
const YT_API = "https://www.googleapis.com/youtube/v3"

function thumbnails(snippet) {
    const t = snippet.thumbnails
    return [
        t.default || { url: "" },
        t.medium || t.default || { url: "" }
    ]
}

const store = createStore({
    state:{
        playlistIndex: 0,
        song:{
            type: "",
            videoId: "",
            name: "",
            artist:{
                name: "",
                description: "",
                views: 0,
                products: {
                    songs: { content: [], videoId: "", params: "" },
                    albums: { content: [], browseId: "", params: "" },
                    singles: { content: [], browseId: "", params: "" },
                    videos: { content: [], videoId: "", params: "" }
                },
                thumbnails: [{ url: "", width: 0, height: 0 }]
            },
            album: { name: "", browseId: "" },
            duration: 0,
            thumbnails: [{ url: "", width: 0, height: 0 }, { url: "", width: 0, height: 0 }],
            params: "",
        },
        artists: [],
        songs: [],
        playlists: []
    },

    mutations:{
        setSongs(state, data){
            state.songs = data
        },
        setArtists(state, data){
            state.artists = data
        },
        setArtist(state, data){
            state.artist = data
        },
        setPlaylistIndex(state, data){
            state.playlistIndex = data
        },
        setPlaylists(state, data){
            state.playlists = data
        }
    },

    actions:{
        async searchSong(context, searchTerm){
            try {
                const response = await axios.get(`${YT_API}/search`, {
                    params: { part: "snippet", q: searchTerm, type: "video", maxResults: 20, key: API_KEY }
                })
                const content = response.data.items.map(item => ({
                    videoId: item.id.videoId,
                    name: item.snippet.title,
                    artist: { name: item.snippet.channelTitle },
                    thumbnails: thumbnails(item.snippet)
                }))
                context.commit("setSongs", { content })
            } catch(error) {
                alert("Error searching songs. Check your API key.")
            }
        },

        async searchArtist(context, searchTerm){
            try {
                const response = await axios.get(`${YT_API}/search`, {
                    params: { part: "snippet", q: searchTerm, type: "channel", maxResults: 20, key: API_KEY }
                })
                const content = response.data.items.map(item => ({
                    browseId: item.id.channelId,
                    name: item.snippet.channelTitle,
                    thumbnails: thumbnails(item.snippet)
                }))
                context.commit("setArtists", { content })
            } catch(error) {
                alert("Error searching artists. Check your API key.")
            }
        },

        async getArtistById(context, channelId){
            try {
                const response = await axios.get(`${YT_API}/channels`, {
                    params: { part: "snippet", id: channelId, key: API_KEY }
                })
                const channel = response.data.items[0]
                context.commit("setArtist", {
                    browseId: channelId,
                    name: channel.snippet.title,
                    description: channel.snippet.description,
                    thumbnails: thumbnails(channel.snippet),
                    products: {
                        songs: { content: [] },
                        albums: { content: [] },
                        singles: { content: [] },
                        videos: { content: [] }
                    }
                })
            } catch(error) {
                alert("Error loading artist. Check your API key.")
            }
        },

        async searchPlaylist(context, searchTerm){
            try {
                const response = await axios.get(`${YT_API}/search`, {
                    params: { part: "snippet", q: searchTerm, type: "playlist", maxResults: 20, key: API_KEY }
                })
                const content = response.data.items.map(item => ({
                    browseId: item.id.playlistId,
                    title: item.snippet.title,
                    thumbnails: thumbnails(item.snippet)
                }))
                context.commit("setPlaylists", { content })
            } catch(error) {
                alert("Error searching playlists. Check your API key.")
            }
        },

        async playSong(context, videoId){
            await window.player.loadVideoById(videoId)
        },
        playPausedSong(){
            window.player.playVideo()
        },
        pauseSong(){
            window.player.pauseVideo()
        },
        changeVolume(context, volume){
            window.player.setVolume(volume)
        },
        getPlaylistIndex(context){
            let data = window.player.getPlaylistIndex()
            context.commit("setPlaylistIndex", data)
        }
    },

    getters:{}
});

export default store
