<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'
import { playSong } from '@/stores/player.js'

const route = useRoute()

const keywords = computed(() => route.query.keywords || '')
const songs = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = 30
const loading = ref(false)
const errorMsg = ref('')

function formatDuration(ms) {
  const totalSec = Math.floor((ms || 0) / 1000)
  const m = String(Math.floor(totalSec / 60)).padStart(2, '0')
  const s = String(totalSec % 60).padStart(2, '0')
  return `${m}:${s}`
}

// 兼容新旧字段结构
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

// 搜索接口 /search：参数 limit、offset、keywords
async function loadSongs() {
  if (!keywords.value) return
  loading.value = true
  errorMsg.value = ''
  try {
    const { data } = await axios.get('/api/search', {
      params: {
        keywords: keywords.value,
        limit: pageSize,
        offset: (currentPage.value - 1) * pageSize,
      },
      timeout: 10000,
    })
    const result = data.result || {}
    songs.value = (result.songs || []).map(mapSong)
    total.value = result.songCount || 0
  } catch (err) {
    console.error('搜索失败', err)
    errorMsg.value = '搜索失败，请确认网易云 API 服务已启动（端口 3000）'
  } finally {
    loading.value = false
  }
}

watch(
  () => route.query.keywords,
  () => {
    currentPage.value = 1
    loadSongs()
  },
  { immediate: true }
)

function onPageChange(p) {
  currentPage.value = p
  loadSongs()
}

function onPlaySong(s) {
  playSong({ id: s.id, name: s.name, artist: s.artist, cover: s.cover, duration: s.duration })
}
</script>

<template>
  <div class="page">
    <div class="search-head">
      <h2 class="search-title">搜索“{{ keywords }}”</h2>
      <span class="search-total" v-if="total">共 {{ total }} 首</span>
    </div>

    <div v-if="loading" class="tips">搜索中…</div>
    <div v-else-if="errorMsg" class="tips">{{ errorMsg }}</div>
    <div v-else-if="!songs.length" class="tips">没有找到相关歌曲</div>

    <div v-else class="song-list">
      <div v-for="(s, i) in songs" :key="s.id" class="song-row" @click="onPlaySong(s)">
        <span class="rank">{{ String((currentPage - 1) * pageSize + i + 1).padStart(2, '0') }}</span>
        <div class="col-title">
          <span class="song-title">{{ s.name }}</span>
          <span class="song-artist-line">{{ s.artist }} · {{ s.album }}</span>
        </div>
        <span class="col-duration">{{ s.duration }}</span>
      </div>
    </div>

    <div class="pagination-wrap" v-if="total > pageSize">
      <el-pagination
        layout="prev, pager, next"
        :total="total"
        :page-size="pageSize"
        :current-page="currentPage"
        :pager-count="5"
        background
        @current-change="onPageChange"
      />
    </div>
  </div>
</template>

<style scoped>
.page {
  padding: 20px 28px 32px;
}

.search-head {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 16px;
}

.search-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
}

.search-total {
  font-size: 12px;
  color: var(--text-secondary, #888);
}

.tips {
  padding: 40px 0;
  font-size: 13px;
  color: var(--text-secondary, #888);
}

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

.pagination-wrap {
  display: flex;
  justify-content: center;
  margin-top: 24px;
}
</style>
