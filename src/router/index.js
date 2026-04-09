import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import ArtistsView from '@/views/ArtistsView.vue'
import SongsView from '@/views/SongsView.vue'
import PlaylistsView from '@/views/PlaylistsView.vue'
import SettingsView from '@/views/SettingsView.vue'
import MusicPage from '@/views/MusicPage.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomeView,
  },
  {
    path: '/artists',
    name: 'Artists',
    component: ArtistsView,
  },
  {
    path: '/artist/:id',
    name: 'ArtistDetail',
    component: () => import('@/views/ArtistDetail.vue'),
  },
  {
    path: '/songs',
    name: 'Songs',
    component: SongsView,
  },
  {
    path: '/song',
    name: 'Song',
    component: SongsView,
  },
  {
    path: '/playlists',
    name: 'Playlists',
    component: PlaylistsView,
  },
  {
    path: '/settings',
    name: 'Settings',
    component: SettingsView,
  },
  {
    path: '/music',
    name: 'Music',
    component: MusicPage,
  },
  {
    path: '/song/:videoId',
    name: 'SongDetail',
    component: () => import('@/views/SongDetail.vue'),
  },
  {
    path: '/playlist/:playlistId',
    name: 'PlaylistDetail',
    component: () => import('@/views/PlaylistDetail.vue'),
  },
  {
    path: '/my-playlists',
    name: 'MyPlaylists',
    component: () => import('@/views/MyPlaylistsView.vue'),
  },
  {
    path: '/my-playlist/:id',
    name: 'MyPlaylistDetail',
    component: () => import('@/views/MyPlaylistDetail.vue'),
  },
]

export default createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})
