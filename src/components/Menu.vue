<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { User } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from 'axios'

const router = useRouter()
const route = useRoute()

// 引入本地图标（Vite 会处理为带 hash 的 URL）
import iconDiscover from '../assets/discover.png'
import iconPlaylist from '../assets/playlist.png'
import iconMusic from '../assets/music.png'
import iconMv from '../assets/mv.png'

// 当前选中的菜单（根据当前路由初始化）
const activeMenu = ref('discover')

// 菜单项配置（icon 直接放图片 URL，path 用于跳转）
const menus = ref([
  { key: 'discover', path: '/discover', label: '发现音乐', icon: iconDiscover },
  { key: 'recommend', path: '/recommend', label: '推荐歌单', icon: iconPlaylist },
  { key: 'latest', path: '/latest', label: '最新音乐', icon: iconMusic },
  { key: 'mv', path: '/mv', label: '最新MV', icon: iconMv },
])

// 路由变化时同步选中态
watch(
  () => route.path,
  (p) => {
    const found = menus.value.find((m) => m.path === p)
    activeMenu.value = found ? found.key : ''
  },
  { immediate: true }
)

// ===== 登录对话框 =====
const showLogin = ref(false)
const uid = ref('')
const logging = ref(false)
// 已登录用户信息（从 localStorage 读取，刷新不会退出登录）
const loggedUser = ref(JSON.parse(localStorage.getItem('wy_user') || 'null'))
// 已登录用户的歌单信息
const userPlaylists = ref(JSON.parse(localStorage.getItem('wy_playlists') || '[]'))

function openLogin() {
  showLogin.value = true
}

// 调用 user/detail 接口（POST），根据 UID 获取用户信息
async function getUserInfo(id) {
  const { data } = await axios.post('/api/user/detail', null, {
    params: { uid: id },
    timeout: 8000,
  })
  // 响应结果为 404：uid 错误/未找到用户
  if (data.code === 404 || !data.profile) {
    ElMessage.error('uid错误/未找到用户')
    return null
  }
  return data.profile
}

// 调用 user/playlist 接口获取用户歌单信息
async function getUserPlaylists(id) {
  try {
    const { data } = await axios.get('/api/user/playlist', {
      params: { uid: id },
      timeout: 8000,
    })
    if (data.code !== 200 || !Array.isArray(data.playlist)) return []
    return data.playlist.map((item) => ({
      id: item.id,
      name: item.name,
      cover: item.coverImgUrl,
      trackCount: item.trackCount,
    }))
  } catch (err) {
    // 歌单获取失败不影响登录
    console.error('获取用户歌单失败', err)
    return []
  }
}

// 登录：UID 非空校验 → 拉取用户信息 → 拉取歌单 → 关闭弹窗
async function doLogin() {
  const input = uid.value.trim()
  // 判断 uid 非空，为空时提示输入 uid
  if (!input) {
    ElMessage.warning('请输入您的网易云 UID')
    return
  }
  logging.value = true
  try {
    const profile = await getUserInfo(input)
    if (!profile) return
    // 登录状态保存到浏览器缓存
    const info = {
      uid: input,
      name: profile.nickname,
      avatar: profile.avatarUrl,
      signature: profile.signature,
      loginAt: Date.now(),
    }
    localStorage.setItem('wy_user', JSON.stringify(info))
    loggedUser.value = info

    userPlaylists.value = await getUserPlaylists(input)
    localStorage.setItem('wy_playlists', JSON.stringify(userPlaylists.value))

    uid.value = ''
    // 登录弹窗关闭
    showLogin.value = false
    ElMessage.success('登录成功')
  } catch (err) {
    // 请求失败，响应状态码为 404 时提示 uid 错误/未找到用户
    if (err.response && err.response.status === 404) {
      ElMessage.error('uid错误/未找到用户')
    } else {
      console.error('登录失败', err)
      ElMessage.error('登录请求失败，请确认网易云 API 服务已启动（端口 3000）')
    }
  } finally {
    logging.value = false
  }
}

// 退出登录：弹「提示 / 确定要注销吗？」确认框
async function logout() {
  try {
    await ElMessageBox.alert('确定要注销吗？', '提示', {
      confirmButtonText: '确认',
      customClass: 'logout-confirm',
    })
  } catch {
    // 关闭弹窗视为取消
    return
  }
  localStorage.removeItem('wy_user')
  localStorage.removeItem('wy_playlists')
  loggedUser.value = null
  userPlaylists.value = []
  ElMessage.success('已退出登录')
}

function selectMenu(key) {
  const target = menus.value.find((m) => m.key === key)
  if (target) {
    router.push(target.path)
  }
}

// 跳转歌单详情页，携带歌单 id
function toPlaylist(id) {
  router.push({
    name: 'playlist',
    query: { id },
  })
}
</script>

<template>
  <div class="menu-box">
    <!-- 顶部：用户行（未登录 → 点击弹登录框；已登录 → 显示用户名+头像）-->
    <div class="user-row" @click="!loggedUser ? openLogin() : null">
      <el-avatar :size="36" class="user-avatar" :src="loggedUser?.avatar">
        <el-icon><User /></el-icon>
      </el-avatar>
      <span class="user-name">{{ loggedUser ? loggedUser.name : '未登录' }}</span>
      <span v-if="loggedUser" class="user-logout" @click.stop="logout()">退出</span>
    </div>

    <!-- 菜单项 -->
    <ul class="menu-list">
      <li
        v-for="item in menus"
        :key="item.key"
        class="menu-item"
        :class="{ active: activeMenu === item.key }"
        @click="selectMenu(item.key)"
      >
        <img class="menu-icon" :src="item.icon" :alt="item.label" />
        <span class="menu-label">{{ item.label }}</span>
      </li>
    </ul>

    <!-- 我的歌单：登录后展示用户已有歌单 -->
    <div v-if="loggedUser" class="my-playlist">
      <div class="my-playlist-title">我的歌单</div>
      <ul v-if="userPlaylists.length" class="playlist-list">
        <li
          v-for="pl in userPlaylists"
          :key="pl.id"
          class="playlist-item"
          :class="{ active: route.name === 'playlist' && String(route.query.id) === String(pl.id) }"
          @click="toPlaylist(pl.id)"
        >
          <img class="playlist-cover" :src="pl.cover" :alt="pl.name" />
          <span class="playlist-name">{{ pl.name }}</span>
          <span class="playlist-count">{{ pl.trackCount }}</span>
        </li>
      </ul>
      <div v-else class="playlist-empty">暂无歌单</div>
    </div>

    <!-- ===== 登录对话框 ===== -->
    <el-dialog
      v-model="showLogin"
      title="登录"
      width="420px"
      top="18vh"
      :close-on-click-modal="true"
      :show-close="true"
      class="login-dialog"
      append-to-body
    >
      <div class="login-body">
        <el-input
          v-model="uid"
          placeholder="请输入您的网易云uid"
          size="large"
          clearable
          class="uid-input"
          @keyup.enter="doLogin"
        />

        <div class="help-text">
          <div class="help-line">
            1、请<a class="help-link" href="http://music.163.com" target="_blank">点我</a>打开网易云音乐官网
          </div>
          <div class="help-line">
            2、点击页面右上角的"登录"
          </div>
          <div class="help-line">
            3、点击您的头像，进入我的主页
          </div>
          <div class="help-line">
            4、复制浏览器地址栏 /user/home?id= 后面的数字（网易云 UID）
          </div>
        </div>

        <el-button
          type="primary"
          class="login-btn"
          size="large"
          :loading="logging"
          @click="doLogin"
        >{{ logging ? '登录中...' : '登录' }}</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<style scoped>
.menu-box {
  height: 100%;
  background-color: #f5f5f5;
  padding: 0 0 16px;
  box-sizing: border-box;
}

/* ===== 顶部未登录行 ===== */
.user-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 24px 18px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.user-row:hover {
  background-color: #ececec;
}

.user-avatar {
  background-color: #c0c4cc;
  color: #fff;
  flex-shrink: 0;
}

.user-name {
  font-size: 15px;
  color: #333;
  flex: 1;
}

.user-logout {
  font-size: 12px;
  color: var(--primary);
  cursor: pointer;
  padding: 2px 8px;
  border-radius: 4px;
  transition: background-color 0.2s;
}
.user-logout:hover {
  background-color: rgba(215, 77, 69, 0.1);
}

/* ===== 菜单列表 ===== */
.menu-list {
  list-style: none;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px;
  font-size: 15px;
  color: #333;
  cursor: pointer;
  transition: background-color 0.2s;
}

.menu-item:hover {
  background-color: var(--menu-hover-bg);
}

/* 选中态：浅灰背景 + 主题色文字 */
.menu-item.active {
  background-color: var(--menu-item-bg);
  color: var(--menu-active-text);
}

/* 菜单项图标图片 */
.menu-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.menu-item.active .menu-icon {
  filter: drop-shadow(0 0 0 rgba(215, 77, 69, 0));
}

.menu-label {
  color: inherit;
}

/* ===== 我的歌单 ===== */
.my-playlist {
  margin-top: 8px;
  padding-top: 12px;
  border-top: 1px solid var(--border-footer);
}

.my-playlist-title {
  padding: 0 24px 8px;
  font-size: 13px;
  color: var(--text-secondary);
}

.playlist-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.playlist-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 24px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.playlist-item:hover {
  background-color: var(--menu-hover-bg);
}

/* 当前正在查看的歌单 */
.playlist-item.active {
  background-color: var(--menu-item-bg);
}

.playlist-item.active .playlist-name,
.playlist-item.active .playlist-count {
  color: var(--menu-active-text);
}

.playlist-cover {
  width: 32px;
  height: 32px;
  border-radius: 4px;
  object-fit: cover;
  flex-shrink: 0;
  background-color: #ddd;
}

.playlist-name {
  flex: 1;
  font-size: 13px;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.playlist-count {
  font-size: 12px;
  color: var(--text-muted);
  flex-shrink: 0;
}

.playlist-empty {
  padding: 4px 24px 8px;
  font-size: 12px;
  color: var(--text-muted);
}

/* ===== 登录对话框内部样式 ===== */
.login-body {
  padding: 8px 8px 0;
}

.uid-input {
  margin-bottom: 16px;
}

.help-text {
  background-color: #f8f8f8;
  border-radius: 6px;
  padding: 12px 14px;
  font-size: 12px;
  color: #888;
  line-height: 1.9;
  margin-bottom: 20px;
}

.help-line {
  margin: 0;
}

.help-link {
  color: #d74d45;
  text-decoration: none;
}

.help-link:hover {
  text-decoration: underline;
}

.login-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
  background-color: #d74d45;
  border-color: #d74d45;
}

.login-btn:hover {
  background-color: #e85a52;
  border-color: #e85a52;
}
</style>

/* ===== Dialog 全局样式（不在 scoped 内以穿透 Element Plus）===== */
<style>
.login-dialog .el-dialog__header {
  padding: 16px 20px 8px;
  margin-right: 0;
  border-bottom: none;
}

.login-dialog .el-dialog__title {
  font-size: 16px;
  color: #333;
  font-weight: 600;
}

.login-dialog .el-dialog__body {
  padding: 8px 20px 20px;
}

/* ===== 注销确认框（单按钮、红色铺满）===== */
.logout-confirm {
  width: 420px;
  max-width: 420px;
  padding: 0;
}

.logout-confirm .el-message-box__header {
  padding: 16px 20px 8px;
}

.logout-confirm .el-message-box__title {
  font-size: 16px;
  color: #333;
}

.logout-confirm .el-message-box__content {
  padding: 0 20px 20px;
  font-size: 14px;
  color: #333;
}

.logout-confirm .el-message-box__btns {
  padding: 0 20px 20px;
}

.logout-confirm .el-message-box__btns .el-button {
  width: 100%;
  height: 40px;
  font-size: 15px;
  /* 覆盖 Element Plus 按钮颜色变量，让它变成主题红 */
  --el-button-text-color: #fff;
  --el-button-bg-color: #d74d45;
  --el-button-border-color: #d74d45;
  --el-button-hover-text-color: #fff;
  --el-button-hover-bg-color: #e85a52;
  --el-button-hover-border-color: #e85a52;
  --el-button-active-bg-color: #c9433b;
  --el-button-active-border-color: #c9433b;
}
</style>
