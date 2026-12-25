<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import axios from 'axios'
import { ElMessage } from 'element-plus'
import {
  CaretLeft,
  CaretRight,
  VideoPlay,
  VideoPause,
  Microphone,
} from '@element-plus/icons-vue'
import listIcon from '@/assets/列表.png'
import { currentSong, playlist, playSong } from '@/stores/player.js'
import defaultCover from '@/assets/播放器.png'

// 真实音频播放器
const audio = new Audio()

// 播放状态
const playing = ref(false)
// 音量
const volume = ref(70)
// 播放列表弹窗
const showPlaylist = ref(false)
// 当前播放进度
const currentTime = ref('00:00')
// 是否正在获取播放地址
const loadingUrl = ref(false)

// 封面：有歌曲封面用歌曲的，否则用默认图
const coverSrc = computed(() => currentSong.cover || defaultCover)

function formatTime(sec) {
  const total = Math.floor(sec || 0)
  const m = String(Math.floor(total / 60)).padStart(2, '0')
  const s = String(total % 60).padStart(2, '0')
  return `${m}:${s}`
}

// 调用 /song/url 获取播放地址并播放
async function playCurrent() {
  if (!currentSong.id) return
  loadingUrl.value = true
  try {
    const { data } = await axios.get('/api/song/url', {
      params: { id: currentSong.id },
      timeout: 8000,
    })
    const url = data.data && data.data[0] ? data.data[0].url : ''
    if (!url) {
      ElMessage.warning('该歌曲暂无播放地址（可能需要会员）')
      return
    }
    audio.src = url
    await audio.play()
  } catch (err) {
    console.error('获取播放地址失败', err)
    ElMessage.error('获取播放地址失败，请确认网易云 API 服务已启动（端口 3000）')
  } finally {
    loadingUrl.value = false
  }
}

function togglePlay() {
  if (loadingUrl.value) return
  if (!audio.src) {
    if (!currentSong.id) {
      ElMessage.info('请先从歌单或歌曲列表中选择一首歌曲')
      return
    }
    playCurrent()
    return
  }
  if (audio.paused) audio.play()
  else audio.pause()
}

function onAudioTimeUpdate() {
  currentTime.value = formatTime(audio.currentTime)
}
function onAudioPlay() {
  playing.value = true
}
function onAudioPause() {
  playing.value = false
}
function onAudioEnded() {
  onNext()
}

// 点击播放列表中的某首歌
function onPickSong(idx) {
  const song = playlist.list[idx]
  playSong(song)
  playlist.currentIndex = idx
  showPlaylist.value = false
}

// 上一首/下一首
function onPrev() {
  let i = playlist.currentIndex - 1
  if (i < 0) i = playlist.list.length - 1
  onPickSong(i)
}
function onNext() {
  let i = playlist.currentIndex + 1
  if (i >= playlist.list.length) i = 0
  onPickSong(i)
}

// 每次点歌（playToken 变化）都重新加载播放地址
watch(() => currentSong.playToken, () => {
  playCurrent()
})

watch(volume, (v) => {
  audio.volume = v / 100
})

onMounted(() => {
  audio.volume = volume.value / 100
  audio.addEventListener('timeupdate', onAudioTimeUpdate)
  audio.addEventListener('play', onAudioPlay)
  audio.addEventListener('pause', onAudioPause)
  audio.addEventListener('ended', onAudioEnded)
})

onBeforeUnmount(() => {
  audio.removeEventListener('timeupdate', onAudioTimeUpdate)
  audio.removeEventListener('play', onAudioPlay)
  audio.removeEventListener('pause', onAudioPause)
  audio.removeEventListener('ended', onAudioEnded)
  audio.pause()
})
</script>

<template>
  <div class="footer-box">
    <!-- 左：封面 + 歌曲信息（固定宽度防跳动）-->
    <div class="song-info">
      <div class="cover-img">
        <img :src="coverSrc" alt="封面" />
      </div>
      <div class="song-text">
        <div class="song-title-line">
          <span class="song-name">{{ currentSong.name }}</span>
          <span class="song-artist">- {{ currentSong.artist }}</span>
        </div>
        <div class="song-time-line">{{ currentTime }} / {{ currentSong.duration }}</div>
      </div>
    </div>

    <!-- 中：播放控制 -->
    <div class="play-controls">
      <el-icon class="ctrl-icon prev" @click="onPrev">
        <CaretLeft />
      </el-icon>
      <div class="play-btn" @click="togglePlay">
        <el-icon v-if="!playing"><VideoPlay /></el-icon>
        <el-icon v-else><VideoPause /></el-icon>
      </div>
      <el-icon class="ctrl-icon next" @click="onNext">
        <CaretRight />
      </el-icon>
    </div>

    <!-- 右：列表 + 音量 -->
    <div class="extra-controls">
      <img
        class="list-icon"
        :src="listIcon"
        alt="列表"
        @click="showPlaylist = true"
      />
      <el-icon class="extra-icon"><Microphone /></el-icon>
      <el-slider
        v-model="volume"
        :show-tooltip="false"
        class="volume-slider"
      />
    </div>

    <!-- ===== 播放列表弹窗（点击列表图标弹出）===== -->
    <el-dialog
      v-model="showPlaylist"
      title="播放列表"
      width="560px"
      append-to-body
      class="playlist-dialog"
    >
      <div class="playlist-content">
        <div class="playlist-header">
          <span class="col-name">歌曲</span>
          <span class="col-artist">歌手</span>
          <span class="col-time">时长</span>
        </div>
        <div
          class="playlist-row"
          :class="{ active: idx === playlist.currentIndex }"
          v-for="(item, idx) in playlist.list"
          :key="idx"
          @click="onPickSong(idx)"
        >
          <span class="col-name song-name-cell">
            {{ item.name }}
            <span v-if="item.marked" class="mark-icon">▶</span>
          </span>
          <span class="col-artist">{{ item.artist }}</span>
          <span class="col-time">{{ item.duration }}</span>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<style scoped>
.footer-box {
  height: 100%;
  background-color: #fff;
  border-top: 1px solid #e5e5e5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  box-sizing: border-box;
}

/* ===== 左：封面 + 歌曲信息（固定宽度防跳动）===== */
.song-info {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 220px;
  flex-shrink: 0;
}

.cover-img {
  width: 56px;
  height: 56px;
  border-radius: 6px;
  overflow: hidden;
  flex-shrink: 0;
  background-color: #eee;
}
.cover-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.song-text {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.song-title-line {
  display: flex;
  align-items: baseline;
  gap: 4px;
  white-space: nowrap;
}

.song-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.song-artist {
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 400;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.song-time-line {
  font-size: 12px;
  color: var(--text-muted, #aaa);
}

/* ===== 中：播放控制 ===== */
.play-controls {
  display: flex;
  align-items: center;
  gap: 28px;
  flex: 1;
  justify-content: center;
}

/* 红色实心三角 */
.ctrl-icon {
  font-size: 32px;
  color: var(--primary);
  cursor: pointer;
  transition: opacity 0.2s;
}
.ctrl-icon:hover {
  opacity: 0.7;
}

/* 大红圆播放按钮 */
.play-btn {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background-color: var(--primary);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.15s, background-color 0.2s;
  box-shadow: 0 4px 12px rgba(215, 77, 69, 0.3);
}

.play-btn:hover {
  background-color: var(--primary-hover);
  transform: scale(1.05);
}

.play-btn .el-icon {
  font-size: 32px;
}

/* ===== 右：列表 + 音量 ===== */
.extra-controls {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 200px;
  flex-shrink: 0;
  justify-content: flex-end;
}

.extra-icon {
  font-size: 18px;
  color: #666;
  cursor: pointer;
  transition: color 0.2s;
}
.extra-icon:hover {
  color: var(--primary);
}

/* 列表图片图标 */
.list-icon {
  width: 18px;
  height: 18px;
  cursor: pointer;
  opacity: 0.65;
  transition: opacity 0.2s;
  flex-shrink: 0;
}
.list-icon:hover {
  opacity: 1;
}

/* 红色音量滑块 */
.volume-slider {
  width: 90px;
}

/* ===== 播放列表弹窗 ===== */
.playlist-content {
  max-height: 400px;
  overflow-y: auto;
}
.playlist-header,
.playlist-row {
  display: grid;
  grid-template-columns: 1.5fr 1fr 0.6fr;
  gap: 12px;
  padding: 10px 12px;
  align-items: center;
}
.playlist-header {
  font-size: 13px;
  color: #999;
  border-bottom: 1px solid #eee;
  margin-bottom: 4px;
}
.playlist-row {
  font-size: 14px;
  color: var(--text-primary);
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.15s;
}
.playlist-row:hover {
  background-color: #f5f5f5;
}
.playlist-row.active {
  background-color: rgba(215, 77, 69, 0.08);
}
.playlist-row.active .col-name {
  color: var(--primary);
  font-weight: 600;
}
.col-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.song-name-cell {
  display: flex;
  align-items: center;
  gap: 6px;
}
.mark-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  font-size: 10px;
  color: var(--primary);
  border: 1.5px solid var(--primary);
  border-radius: 3px;
  flex-shrink: 0;
}
.col-artist {
  font-size: 13px;
  color: var(--text-secondary, #888);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.col-time {
  font-size: 13px;
  color: var(--text-muted, #aaa);
  text-align: right;
}
</style>
