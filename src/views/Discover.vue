<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { ElMessage } from 'element-plus'
import { VideoPlay, ArrowLeft, ArrowRight } from '@element-plus/icons-vue'
import { playSong } from '@/stores/player.js'

const router = useRouter()

// ===== 首页轮播图 /homepage/block/page =====
const banners = ref([])
const currentBanner = ref(0)

// ===== 推荐歌单 /personalized =====
const playlists = ref([])

// ===== 推荐新歌 /personalized/newsong =====
const newSongs = ref([])

const loading = ref(false)
const errorMsg = ref('')

function formatDuration(ms) {
  const total = Math.floor((ms || 0) / 1000)
  const m = String(Math.floor(total / 60)).padStart(2, '0')
  const s = String(total % 60).padStart(2, '0')
  return `${m}:${s}`
}

function formatPlayCount(n) {
  if (!n) return ''
  if (n >= 100000000) return (n / 100000000).toFixed(1) + '亿'
  if (n >= 10000) return Math.floor(n / 10000) + '万'
  return String(n)
}

async function loadBanners() {
  const { data } = await axios.get('/api/homepage/block/page', { timeout: 8000 })
  const blocks = (data.data && data.data.blocks) || []
  const bannerBlock = blocks.find((b) => b.showType === 'BANNER')
  const list = (bannerBlock && bannerBlock.extInfo && bannerBlock.extInfo.banners) || []
  banners.value = list.map((b) => ({
    img: b.pic,
    tag: b.typeTitle || '',
    targetId: b.targetId,
    targetType: b.targetType,
  }))
  currentBanner.value = 0
}

async function loadPlaylists() {
  const { data } = await axios.get('/api/personalized', {
    params: { limit: 10 },
    timeout: 8000,
  })
  playlists.value = (data.result || []).map((p) => ({
    id: p.id,
    cover: p.picUrl,
    title: p.name,
    playCount: p.playCount || 0,
  }))
}

async function loadNewSongs() {
  const { data } = await axios.get('/api/personalized/newsong', {
    params: { limit: 10 },
    timeout: 8000,
  })
  newSongs.value = (data.result || []).map((item) => {
    const s = item.song || {}
    return {
      id: s.id || item.id,
      name: s.name || item.name,
      artist: (s.artists || []).map((a) => a.name).join(' / '),
      cover: item.picUrl || (s.album && s.album.picUrl) || '',
      duration: formatDuration(s.duration),
    }
  })
}

onMounted(async () => {
  loading.value = true
  errorMsg.value = ''
  try {
    await Promise.all([loadBanners(), loadPlaylists(), loadNewSongs()])
  } catch (err) {
    console.error('首页数据获取失败', err)
    errorMsg.value = '首页数据加载失败，请确认网易云 API 服务已启动（端口 3000）'
  } finally {
    loading.value = false
  }
})

function prevBanner() {
  if (!banners.value.length) return
  currentBanner.value = (currentBanner.value - 1 + banners.value.length) % banners.value.length
}
function nextBanner() {
  if (!banners.value.length) return
  currentBanner.value = (currentBanner.value + 1) % banners.value.length
}
function goBanner(i) {
  currentBanner.value = i
}

// 轮播点击：歌单类型跳转歌单详情
function onBannerClick(b) {
  if (b.targetType === 1000 && b.targetId) {
    router.push({ name: 'playlist', query: { id: b.targetId } })
  } else {
    ElMessage.info('该轮播暂不支持跳转')
  }
}

function toPlaylist(id) {
  router.push({ name: 'playlist', query: { id } })
}

function onPlaySong(s) {
  playSong(s)
}
</script>

<template>
  <div class="discover-box">
    <div v-if="loading" class="tips">加载中…</div>
    <div v-else-if="errorMsg" class="tips">{{ errorMsg }}</div>

    <template v-else>
      <!-- ===== 顶部 Banner 大图轮播 ===== -->
      <div v-if="banners.length" class="banner-stage">
        <div class="banner-track">
          <div
            v-for="(b, i) in banners"
            :key="i"
            class="banner-item"
            :class="{ active: i === currentBanner }"
            @click="onBannerClick(b)"
          >
            <img class="banner-img" :src="b.img" :alt="b.tag" />
            <div class="banner-mask"></div>
            <span v-if="b.tag" class="banner-tag">{{ b.tag }}</span>
          </div>
        </div>

        <!-- 左右箭头 -->
        <button class="banner-arrow left" @click="prevBanner">
          <el-icon><ArrowLeft /></el-icon>
        </button>
        <button class="banner-arrow right" @click="nextBanner">
          <el-icon><ArrowRight /></el-icon>
        </button>

        <!-- 底部指示条 -->
        <div class="banner-dots">
          <span
            v-for="(b, i) in banners"
            :key="i"
            class="dot"
            :class="{ active: i === currentBanner }"
            @click="goBanner(i)"
          ></span>
        </div>
      </div>

      <!-- ===== 推荐歌单 ===== -->
      <section class="playlist-section">
        <h3 class="section-title">推荐歌单</h3>
        <div class="playlist-grid">
          <div
            class="playlist-card"
            v-for="pl in playlists"
            :key="pl.id"
            @click="toPlaylist(pl.id)"
          >
            <div class="playlist-cover">
              <img :src="pl.cover" :alt="pl.title" />
              <span v-if="pl.playCount" class="plays-count">▶ {{ formatPlayCount(pl.playCount) }}</span>
              <div class="play-icon">
                <el-icon><VideoPlay /></el-icon>
              </div>
            </div>
            <p class="playlist-title">{{ pl.title }}</p>
          </div>
        </div>
      </section>

      <!-- ===== 推荐新歌 ===== -->
      <section class="new-song-section">
        <h3 class="section-title">推荐新歌</h3>
        <div class="new-song-grid">
          <div
            class="new-song-item"
            v-for="s in newSongs"
            :key="s.id"
            @click="onPlaySong(s)"
          >
            <div class="new-song-cover">
              <img :src="s.cover" :alt="s.name" />
              <div class="play-icon">
                <el-icon><VideoPlay /></el-icon>
              </div>
            </div>
            <div class="new-song-text">
              <span class="new-song-name">{{ s.name }}</span>
              <span class="new-song-artist">{{ s.artist }}</span>
            </div>
            <span class="new-song-duration">{{ s.duration }}</span>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.discover-box {
  padding: 24px 28px 32px;
  background-color: var(--bg-main);
}

.tips {
  padding: 40px 0;
  font-size: 13px;
  color: var(--text-secondary, #888);
}

/* ===== Banner 轮播 ===== */
.banner-stage {
  position: relative;
  height: 280px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.banner-track {
  position: relative;
  width: 100%;
  height: 240px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.banner-item {
  position: absolute;
  width: 55%;
  height: 100%;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.4s ease;
  opacity: 0.6;
  transform: scale(0.9);
  cursor: pointer;
  pointer-events: none;
}
.banner-item.active {
  width: 65%;
  opacity: 1;
  transform: scale(1);
  z-index: 2;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.25);
  pointer-events: auto;
}
.banner-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.banner-mask {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 60%, rgba(0, 0, 0, 0.45));
}
.banner-tag {
  position: absolute;
  left: 16px;
  bottom: 16px;
  padding: 3px 10px;
  font-size: 12px;
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.7);
  border-radius: 3px;
  z-index: 2;
}

/* 左右箭头 */
.banner-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(0, 0, 0, 0.1);
  color: #555;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  cursor: pointer;
  z-index: 5;
  transition: all 0.2s;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
.banner-arrow:hover {
  background-color: #fff;
  color: var(--primary);
}
.banner-arrow.left { left: 8%; }
.banner-arrow.right { right: 8%; }

/* 底部指示条 */
.banner-dots {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  z-index: 5;
}
.dot {
  width: 24px;
  height: 3px;
  border-radius: 2px;
  background-color: rgba(0, 0, 0, 0.15);
  cursor: pointer;
  transition: all 0.2s;
}
.dot.active {
  background-color: var(--primary);
  width: 32px;
}

/* ===== 分区标题 ===== */
.section-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 18px;
}

/* ===== 推荐歌单 ===== */
.playlist-section {
  margin-top: 36px;
}
.playlist-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 18px;
}
@media (max-width: 1200px) { .playlist-grid { grid-template-columns: repeat(4, 1fr); } }
@media (max-width: 900px) { .playlist-grid { grid-template-columns: repeat(3, 1fr); } }
@media (max-width: 640px) { .playlist-grid { grid-template-columns: repeat(2, 1fr); } }

.playlist-card { cursor: pointer; }
.playlist-cover {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  border-radius: 6px;
  overflow: hidden;
  background-color: #eee;
}
.playlist-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}
.playlist-card:hover .playlist-cover img { transform: scale(1.06); }
.plays-count {
  position: absolute;
  top: 6px;
  left: 8px;
  font-size: 11px;
  color: #fff;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.6);
}
.play-icon {
  position: absolute;
  right: 6px;
  bottom: 6px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}
.playlist-card:hover .play-icon { opacity: 1; }
.playlist-title {
  margin-top: 10px;
  font-size: 13px;
  color: var(--text-secondary, #666);
  line-height: 1.4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ===== 推荐新歌 ===== */
.new-song-section {
  margin-top: 36px;
}
.new-song-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 4px 18px;
}
@media (max-width: 900px) { .new-song-grid { grid-template-columns: 1fr; } }

.new-song-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.15s;
}
.new-song-item:hover {
  background-color: rgba(0, 0, 0, 0.04);
}

.new-song-cover {
  position: relative;
  width: 44px;
  height: 44px;
  border-radius: 4px;
  overflow: hidden;
  flex-shrink: 0;
  background-color: #eee;
}
.new-song-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.new-song-cover .play-icon {
  inset: 0;
  right: 0;
  bottom: 0;
  width: auto;
  height: auto;
  border-radius: 0;
  background: rgba(0, 0, 0, 0.35);
  font-size: 14px;
}
.new-song-item:hover .play-icon { opacity: 1; }

.new-song-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.new-song-name {
  font-size: 14px;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.new-song-artist {
  font-size: 12px;
  color: var(--text-secondary, #888);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.new-song-duration {
  font-size: 12px;
  color: var(--text-muted, #aaa);
  flex-shrink: 0;
}
</style>
