<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'
import { playSong } from '@/stores/player.js'

const route = useRoute()

const detail = ref(null)
const songs = ref([])
const loading = ref(false)
const errorMsg = ref('')

// 毫秒 → mm:ss
function formatDuration(ms) {
  const total = Math.floor((ms || 0) / 1000)
  const m = String(Math.floor(total / 60)).padStart(2, '0')
  const s = String(total % 60).padStart(2, '0')
  return `${m}:${s}`
}

// 兼容新旧两种歌曲字段结构
function mapSong(s) {
  const artists = s.ar || s.artists || []
  const album = s.al || s.album || {}
  return {
    id: s.id,
    name: s.name,
    artist: artists.map((a) => a.name).join(' / '),
    album: album.name || '',
    cover: album.picUrl || '',
    duration: formatDuration(s.dt || s.duration),
  }
}

// 根据路由 query.id 获取歌单详情与歌曲列表
async function loadPlaylist(id) {
  if (!id) return
  loading.value = true
  errorMsg.value = ''
  detail.value = null
  songs.value = []
  try {
    const [detailRes, trackRes] = await Promise.all([
      axios.get('/api/playlist/detail', { params: { id }, timeout: 8000 }),
      // 歌曲列表接口失败时回退用 detail 里的 tracks
      axios.get('/api/playlist/track/all', { params: { id }, timeout: 8000 }).catch(() => null),
    ])
    if (detailRes.data.code !== 200 || !detailRes.data.playlist) {
      errorMsg.value = '歌单不存在或获取失败'
      return
    }
    detail.value = detailRes.data.playlist
    const rawSongs =
      trackRes && trackRes.data && trackRes.data.songs
        ? trackRes.data.songs
        : detail.value.tracks || []
    songs.value = rawSongs.map(mapSong)
  } catch (err) {
    console.error('获取歌单详情失败', err)
    errorMsg.value = '获取歌单失败，请确认网易云 API 服务已启动（端口 3000）'
  } finally {
    loading.value = false
  }
}

// 监听 query.id，切换歌单或刷新页面时重新加载
watch(
  () => route.query.id,
  (id) => {
    if (route.name === 'playlist') loadPlaylist(id)
  },
  { immediate: true }
)

function onPlaySong(s) {
  playSong({ id: s.id, name: s.name, artist: s.artist, cover: s.cover, duration: s.duration })
}
</script>

<template>
  <div class="page">
    <!-- loading -->
    <div v-if="loading" class="tips">加载中…</div>
    <div v-else-if="errorMsg" class="tips">{{ errorMsg }}</div>

    <template v-else-if="detail">
      <!-- ===== 歌单头部 ===== -->
      <div class="detail-head">
        <div class="detail-cover">
          <img :src="detail.coverImgUrl" :alt="detail.name" />
        </div>
        <div class="detail-info">
          <h2 class="detail-title">{{ detail.name }}</h2>
          <div class="detail-meta">
            <span>创建者：{{ detail.creator ? detail.creator.nickname : '未知' }}</span>
            <span>{{ detail.trackCount || songs.length }} 首</span>
            <span>播放 {{ detail.playCount || 0 }} 次</span>
          </div>
          <p v-if="detail.description" class="detail-desc">{{ detail.description }}</p>
        </div>
      </div>

      <!-- ===== 歌曲列表 ===== -->
      <div class="song-list">
        <div v-for="(s, i) in songs" :key="s.id" class="song-row" @click="onPlaySong(s)">
          <span class="rank">{{ String(i + 1).padStart(2, '0') }}</span>
          <div class="col-title">
            <span class="song-title">{{ s.name }}</span>
            <span class="song-artist-line">{{ s.artist }} · {{ s.album }}</span>
          </div>
          <span class="col-duration">{{ s.duration }}</span>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.page {
  padding: 20px 28px 32px;
}

.tips {
  padding: 40px 0;
  font-size: 13px;
  color: var(--text-secondary, #888);
}

/* ===== 歌单头部 ===== */
.detail-head {
  display: flex;
  gap: 20px;
  margin-bottom: 24px;
}

.detail-cover {
  flex: 0 0 140px;
  width: 140px;
  height: 140px;
  border-radius: 8px;
  overflow: hidden;
  background-color: #eee;
}
.detail-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.detail-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.detail-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 10px;
  line-height: 1.3;
}

.detail-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 12px;
  color: var(--text-secondary, #888);
  margin-bottom: 10px;
}

.detail-desc {
  font-size: 12px;
  line-height: 1.7;
  color: var(--text-secondary, #888);
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
}

/* ===== 歌曲列表 ===== */
.song-list {
  display: flex;
  flex-direction: column;
}

.song-row {
  display: grid;
  grid-template-columns: 32px 1fr 50px;
  gap: 10px;
  align-items: center;
  padding: 10px 8px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.15s;
}
.song-row:hover {
  background-color: rgba(0, 0, 0, 0.04);
}

.rank {
  font-size: 14px;
  color: #bbb;
  text-align: center;
}

.col-title {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.song-title {
  font-size: 14px;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.song-artist-line {
  font-size: 11px;
  color: var(--text-secondary, #888);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-top: 2px;
}

.col-duration {
  font-size: 12px;
  color: var(--text-muted, #aaa);
  text-align: right;
}
</style>
