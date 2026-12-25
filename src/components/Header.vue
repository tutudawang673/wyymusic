<script setup>
import { Search, Brush } from '@element-plus/icons-vue'
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { ElMessage } from 'element-plus'

const router = useRouter()

const keyword = ref('')
// 搜索面板
const showPanel = ref(false)
const searchWrap = ref(null)

// 主题切换器面板
const showThemePanel = ref(false)
const themeWrap = ref(null)

// 当前主题（默认红色）
const currentTheme = ref('red')

// 三种主题配置
const themes = ref([
  { key: 'dark', label: '深色', color: '#222222' },
  { key: 'light', label: '浅色', color: '#ffffff', border: true },
  { key: 'red',   label: '红色', color: '#d74d45' },
])

function applyTheme(key) {
  currentTheme.value = key
  document.body.dataset.theme = key
  showThemePanel.value = false
}

// ===== 热门搜索 /search/hot =====
const hotKeywords = ref([])

async function loadHotKeywords() {
  try {
    const { data } = await axios.get('/api/search/hot', { timeout: 8000 })
    const hots = (data.result && data.result.hots) || []
    hotKeywords.value = hots.map((h) => h.first)
  } catch (err) {
    console.error('热门搜索获取失败', err)
  }
}

// ===== 搜索历史（无接口，存浏览器本地缓存）=====
const HISTORY_KEY = 'wy_search_history'

function readHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    const list = raw ? JSON.parse(raw) : []
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

const searchHistory = ref(readHistory())

function saveHistory(kw) {
  const list = [kw, ...searchHistory.value.filter((item) => item !== kw)].slice(0, 10)
  searchHistory.value = list
  localStorage.setItem(HISTORY_KEY, JSON.stringify(list))
}

// 点击热门/历史标签：回填并直接搜索
function pickKeyword(kw) {
  keyword.value = kw
  doSearch()
}

// 搜索：存历史 + 跳转搜索结果页（/search 接口在搜索结果页调用）
function doSearch() {
  const kw = keyword.value.trim()
  if (!kw) {
    ElMessage.warning('请输入搜索关键字')
    return
  }
  saveHistory(kw)
  showPanel.value = false
  router.push({ name: 'search', query: { keywords: kw } })
}

function onFocus() { showPanel.value = true }
function onBlur() {
  setTimeout(() => { showPanel.value = false }, 150)
}

function toggleTheme() {
  showThemePanel.value = !showThemePanel.value
}

// 全局点击：关闭两个下拉
function onDocumentClick(e) {
  if (searchWrap.value && !searchWrap.value.contains(e.target)) {
    showPanel.value = false
  }
  if (themeWrap.value && !themeWrap.value.contains(e.target)) {
    showThemePanel.value = false
  }
}

onMounted(() => {
  // 初始化 body 主题属性
  document.body.dataset.theme = currentTheme.value
  document.addEventListener('click', onDocumentClick)
  loadHotKeywords()
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
})
</script>

<template>
  <div class="head-box">
    <div class="head-left">
      <img class="dots-img" src="../assets/hld.png" alt="">
      <img class="back" style="transform: rotate(180deg);" src="../assets/xyh.png" alt="">
      <img class="back" src="../assets/xyh.png" alt="">
      <img class="forward" src="../assets/yf.png" alt="">
    </div>

    <div class="head-right">
      <!-- 主题切换按钮 -->
      <div class="theme-wrap" ref="themeWrap">
        <el-icon class="theme-btn" @click="toggleTheme">
          <Brush />
        </el-icon>

        <transition name="panel-fade">
          <div class="theme-panel" v-if="showThemePanel" @click.stop>
            <div
              v-for="t in themes"
              :key="t.key"
              class="theme-option"
              :class="{ active: currentTheme === t.key }"
              @click="applyTheme(t.key)"
            >
              <span
                class="theme-dot"
                :style="{ backgroundColor: t.color, border: t.border ? '1px solid #ddd' : 'none' }"
              ></span>
              <span class="theme-label">{{ t.label }}</span>
            </div>
          </div>
        </transition>
      </div>

      <!-- 搜索框 -->
      <div class="search-wrap" ref="searchWrap">
        <el-input
          v-model="keyword"
          placeholder="搜索"
          :prefix-icon="Search"
          @focus="onFocus"
          @blur="onBlur"
          @keyup.enter="doSearch"
        />

        <transition name="panel-fade">
          <div class="search-panel" v-if="showPanel" @click.stop>
            <div class="panel-section" v-if="hotKeywords.length">
              <div class="section-title">热门搜索</div>
              <div class="tag-list">
                <span
                  class="tag"
                  v-for="(kw, i) in hotKeywords"
                  :key="i"
                  @click="pickKeyword(kw)"
                >{{ kw }}</span>
              </div>
            </div>

            <div class="panel-section" v-if="searchHistory.length">
              <div class="section-title">搜索历史</div>
              <div class="tag-list">
                <span
                  class="tag"
                  v-for="(kw, i) in searchHistory"
                  :key="'h'+i"
                  @click="pickKeyword(kw)"
                >{{ kw }}</span>
              </div>
            </div>
          </div>
        </transition>
      </div>
    </div>
  </div>
</template>

<style scoped>
.head-box {
  width: 100%;
  height: 100%;
  background-color: var(--header-bg);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  box-sizing: border-box;
  position: relative;
  z-index: 10;
  transition: background-color 0.3s;
}

.head-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.dots-img {
  height: 16px;
  width: auto;
  display: block;
}

.back, .forward {
  height: 20px;
  width: auto;
  display: block;
}

/* ===== 右侧容器 ===== */
.head-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

/* ===== 主题切换按钮 ===== */
.theme-wrap {
  position: relative;
}

.theme-btn {
  font-size: 20px;
  color: var(--header-text);
  cursor: pointer;
  transition: opacity 0.2s;
  opacity: 0.8;
}

.theme-btn:hover {
  opacity: 1;
}

.theme-panel {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 120px;
  background-color: #fff;
  border-radius: 6px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  padding: 10px;
  box-sizing: border-box;
  z-index: 999;
}

.theme-option {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.15s;
}

.theme-option:hover {
  background-color: #f4f4f4;
}

.theme-option.active {
  background-color: #f0f0f0;
}

.theme-dot {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  flex-shrink: 0;
}

.theme-label {
  font-size: 13px;
  color: #333;
}

/* ===== 搜索框容器 ===== */
.search-wrap {
  width: 220px;
  position: relative;
}

/* ===== 搜索下拉面板 ===== */
.search-panel {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 360px;
  background-color: #fff;
  border-radius: 6px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  padding: 16px 20px;
  box-sizing: border-box;
  z-index: 999;
}

.panel-section + .panel-section {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.section-title {
  font-size: 13px;
  color: #999;
  margin-bottom: 10px;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.tag {
  display: inline-block;
  padding: 5px 14px;
  background-color: #f4f4f4;
  color: #555;
  font-size: 13px;
  border-radius: 14px;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
  line-height: 1.4;
}

.tag:hover {
  background-color: #e9e9e9;
  color: var(--primary);
}

/* ===== 面板过渡 ===== */
.panel-fade-enter-active,
.panel-fade-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.panel-fade-enter-from,
.panel-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
