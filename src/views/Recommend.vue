<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { VideoPlay } from '@element-plus/icons-vue'

const router = useRouter()

// ===== 顶部精品歌单横幅 =====
const featured = {
  tag: '精品歌单',
  title: '倾吐隐秘情绪 | 百位R&B歌手精选',
  desc: '节奏布鲁斯（英语：Rhythm and Blues，简称：R&B或RnB，或作节奏蓝调），又称节奏怨曲，起源于20世纪40年代的非裔美国人社区。这个音乐术语最早由公告牌杂志（Billboard）于1940年代末提出。在近70年的发展里，它不断与各音乐元素交流融合，进而演变成当今乐坛最潮流的模样。soul/Urban爱好者，这个歌单就够了！',
  img: 'https://picsum.photos/id/65/300/300',
  bg: '#4a2020',
}

// ===== 分类标签 =====
const categories = ['全部', '欧美', '华语', '流行', '说唱', '摇滚', '民谣', '电子', '轻音乐', '影视原声', 'ACG', '怀旧', '治愈', '旅行']
const activeCategory = ref('全部')

// ===== 歌单列表 /top/playlist（分类 + 分页）=====
const playlists = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = 10
const loading = ref(false)
const errorMsg = ref('')

function formatPlayCount(n) {
  if (!n) return ''
  if (n >= 100000000) return (n / 100000000).toFixed(1) + '亿'
  if (n >= 10000) return Math.floor(n / 10000) + '万'
  return String(n)
}

async function loadPlaylists() {
  loading.value = true
  errorMsg.value = ''
  try {
    const params = {
      limit: pageSize,
      offset: (currentPage.value - 1) * pageSize,
    }
    // cat 不传即为全部
    if (activeCategory.value !== '全部') params.cat = activeCategory.value
    const { data } = await axios.get('/api/top/playlist', { params, timeout: 8000 })
    playlists.value = (data.playlists || []).map((p) => ({
      id: p.id,
      cover: p.coverImgUrl,
      title: p.name,
      playCount: p.playCount || 0,
    }))
    total.value = data.total || 0
  } catch (err) {
    console.error('歌单列表获取失败', err)
    errorMsg.value = '歌单列表加载失败，请确认网易云 API 服务已启动（端口 3000）'
  } finally {
    loading.value = false
  }
}

onMounted(loadPlaylists)

function onCategory(cat) {
  if (activeCategory.value === cat) return
  activeCategory.value = cat
  currentPage.value = 1
  loadPlaylists()
}
function onPageChange(p) {
  currentPage.value = p
  loadPlaylists()
}
function toPlaylist(id) {
  router.push({ name: 'playlist', query: { id } })
}
</script>

<template>
  <div class="recommend-box">
    <!-- ===== 顶部精品歌单横幅 ===== -->
    <div class="featured-banner" :style="{ backgroundColor: featured.bg }">
      <div class="featured-img">
        <img :src="featured.img" alt="" />
      </div>
      <div class="featured-content">
        <span class="featured-tag">{{ featured.tag }}</span>
        <h2 class="featured-title">{{ featured.title }}</h2>
        <p class="featured-desc">{{ featured.desc }}</p>
      </div>
    </div>

    <!-- ===== 分类标签行 ===== -->
    <div class="category-bar">
      <span
        v-for="cat in categories"
        :key="cat"
        class="category-item"
        :class="{ active: activeCategory === cat }"
        @click="onCategory(cat)"
      >{{ cat }}</span>
    </div>

    <!-- ===== 歌单网格 ===== -->
    <section class="playlist-section">
      <div v-if="loading" class="tips">加载中…</div>
      <div v-else-if="errorMsg" class="tips">{{ errorMsg }}</div>
      <div v-else class="playlist-grid">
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

    <!-- ===== 分页器 ===== -->
    <div class="pagination-wrap">
      <el-pagination
        layout="prev, pager, next, total"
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
.recommend-box {
  padding: 20px 28px 32px;
  background-color: var(--bg-main);
}

.tips {
  padding: 40px 0;
  font-size: 13px;
  color: var(--text-secondary, #888);
}

/* ===== 精品歌单横幅 ===== */
.featured-banner {
  display: flex;
  border-radius: 8px;
  overflow: hidden;
  color: #fff;
  min-height: 180px;
}
.featured-img {
  flex: 0 0 200px;
  overflow: hidden;
}
.featured-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.featured-content {
  flex: 1;
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
}
.featured-tag {
  align-self: flex-start;
  border: 1px solid rgba(255,255,255,0.6);
  color: #f5c889;
  padding: 4px 14px;
  border-radius: 4px;
  font-size: 13px;
  margin-bottom: 14px;
  letter-spacing: 2px;
}
.featured-title {
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 12px;
  line-height: 1.3;
}
.featured-desc {
  font-size: 13px;
  line-height: 1.7;
  opacity: 0.85;
}

/* ===== 分类标签行 ===== */
.category-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 28px;
  margin: 28px 0 20px;
  padding-bottom: 12px;
}
.category-item {
  font-size: 15px;
  color: var(--text-secondary, #888);
  cursor: pointer;
  transition: color 0.2s;
  padding: 4px 0;
}
.category-item:hover {
  color: var(--text-primary);
}
.category-item.active {
  color: var(--primary);
  font-weight: 600;
}

/* ===== 推荐歌单网格（5 列）===== */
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
  text-shadow: 0 1px 3px rgba(0,0,0,0.6);
}
.play-icon {
  position: absolute;
  right: 6px;
  bottom: 6px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(0,0,0,0.5);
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

/* ===== 分页器 ===== */
.pagination-wrap {
  margin-top: 32px;
  display: flex;
  justify-content: center;
}
</style>
