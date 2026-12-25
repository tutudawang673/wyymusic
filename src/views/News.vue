<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { playSong } from '@/stores/player.js'

// ===== 地区分类（对应 /top/song 的 type）=====
const categories = [
  { label: '全部', type: 0 },
  { label: '华语', type: 7 },
  { label: '欧美', type: 96 },
  { label: '日本', type: 8 },
  { label: '韩国', type: 16 },
]
const activeCategory = ref('全部')

// ===== 新歌速递 /top/song =====
const songs = ref([])
const loading = ref(false)
const errorMsg = ref('')

function formatDuration(ms) {
  const total = Math.floor((ms || 0) / 1000)
  const m = String(Math.floor(total / 60)).padStart(2, '0')
  const s = String(total % 60).padStart(2, '0')
  return `${m}:${s}`
}

async function loadSongs(type) {
  loading.value = true
  errorMsg.value = ''
  try {
    const { data } = await axios.get('/api/top/song', {
      params: { type },
      timeout: 8000,
    })
    songs.value = (data.data || []).map((s) => ({
      id: s.id,
      name: s.name,
      artist: (s.artists || []).map((a) => a.name).join(' / '),
      album: s.album ? s.album.name : '',
      cover: s.album ? s.album.picUrl : '',
      duration: formatDuration(s.duration),
    }))
  } catch (err) {
    console.error('新歌速递获取失败', err)
    errorMsg.value = '新歌列表加载失败，请确认网易云 API 服务已启动（端口 3000）'
  } finally {
    loading.value = false
  }
}

onMounted(() => loadSongs(0))

function onCategory(cat) {
  if (activeCategory.value === cat.label) return
  activeCategory.value = cat.label
  loadSongs(cat.type)
}

// 点击歌曲行 → 更新当前播放
function onPlaySong(s) {
  playSong(s)
}
</script>

<template>
  <div class="page">
    <!-- ===== 顶部分类标签（右上角）===== -->
    <div class="category-bar">
      <span
        v-for="cat in categories"
        :key="cat.label"
        class="category-item"
        :class="{ active: activeCategory === cat.label }"
        @click="onCategory(cat)"
      >{{ cat.label }}</span>
    </div>

    <!-- ===== 歌曲列表 ===== -->
    <div v-if="loading" class="tips">加载中…</div>
    <div v-else-if="errorMsg" class="tips">{{ errorMsg }}</div>
    <div v-else class="song-list">
      <div
        class="song-row"
        v-for="(s, i) in songs"
        :key="s.id"
        @click="onPlaySong(s)"
      >
        <span class="rank">{{ String(i + 1).padStart(2, '0') }}</span>
        <div class="cover">
          <img :src="s.cover" alt="" />
          <div class="play-icon">▶</div>
        </div>
        <div class="col-title">
          <span class="song-title">{{ s.name }}</span>
          <span class="song-artist-line">{{ s.artist }} · {{ s.album }}</span>
        </div>
        <span class="col-duration">{{ s.duration }}</span>
      </div>
    </div>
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

/* ===== 分类标签（右上角）===== */
.category-bar {
  display: flex;
  justify-content: flex-end;
  gap: 24px;
  margin-bottom: 20px;
}
.category-item {
  font-size: 14px;
  color: var(--text-secondary, #888);
  cursor: pointer;
  transition: color 0.2s;
}
.category-item:hover {
  color: var(--text-primary);
}
.category-item.active {
  color: var(--primary);
  font-weight: 600;
}

/* ===== 歌曲列表 ===== */
.song-list {
  display: flex;
  flex-direction: column;
}
.song-row {
  display: grid;
  grid-template-columns: 28px 48px 1fr 50px;
  gap: 10px;
  align-items: center;
  padding: 10px 8px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.15s;
}
.song-row:hover {
  background-color: rgba(0, 0, 0, 0.03);
}

.rank {
  font-size: 16px;
  font-weight: 500;
  color: #bbb;
  text-align: center;
}
.cover {
  width: 48px;
  height: 48px;
  border-radius: 4px;
  overflow: hidden;
  position: relative;
  flex-shrink: 0;
  background-color: #eee;
}
.cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.play-icon {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 16px;
  text-shadow: 0 1px 4px rgba(0,0,0,0.5);
  opacity: 0;
  transition: opacity 0.2s;
  pointer-events: none;
}
.song-row:hover .play-icon {
  opacity: 1;
}

.col-title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
  min-width: 0;
}
.song-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.song-artist-line {
  width: 100%;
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
