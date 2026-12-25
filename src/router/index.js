import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/discover',
    },
    {
      path: '/discover',
      name: 'discover',
      component: () => import('@/views/Discover.vue'),
    },
    {
      path: '/recommend',
      name: 'recommend',
      component: () => import('@/views/Recommend.vue'),
    },
    {
      path: '/latest',
      name: 'latest',
      component: () => import('@/views/News.vue'),
    },
    {
      path: '/mv',
      name: 'mv',
      component: () => import('@/views/Mv.vue'),
    },
    {
      path: '/playlist',
      name: 'playlist',
      component: () => import('@/views/Playlist.vue'),
    },
    {
      path: '/search',
      name: 'search',
      component: () => import('@/views/Search.vue'),
    },
  ],
})

export default router
