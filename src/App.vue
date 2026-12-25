<script setup>
import Header from './components/Header.vue'
import Menu from './components/Menu.vue'
import Footer from './components/Footer.vue'
</script>

<template>
  <div class="app-shell">
    <header class="app-header">
      <Header />
    </header>
    <section class="app-body">
      <aside class="app-aside">
        <Menu />
      </aside>
      <main class="app-main">
        <router-view />
      </main>
    </section>
    <footer class="app-footer">
      <Footer />
    </footer>
  </div>
</template>

<style>
/* ===== 默认主题：红色（网易云红）===== */
:root,
body[data-theme='red'] {
  --header-bg: #d74d45;
  --primary: #d74d45;
  --primary-hover: #e85a52;
  --header-text: #ffffff;
  --bg-aside: #f5f5f5;
  --bg-main: #ffffff;
  --bg-footer: #ffffff;
  --border-footer: #e5e5e5;
  --text-primary: #333333;
  --text-secondary: #999999;
  --text-muted: #aaaaaa;
  --menu-item-bg: #e9e9e9;
  --menu-hover-bg: #ececec;
  --menu-active-text: #d74d45;
}

/* ===== 浅色主题 ===== */
body[data-theme='light'] {
  --header-bg: #ffffff;
  --primary: #2e2e2e;
  --primary-hover: #111111;
  --header-text: #333333;
  --bg-aside: #f7f7f7;
  --bg-main: #ffffff;
  --bg-footer: #ffffff;
  --border-footer: #e5e5e5;
  --text-primary: #222222;
  --text-secondary: #888888;
  --text-muted: #aaaaaa;
  --menu-item-bg: #ececec;
  --menu-hover-bg: #f0f0f0;
  --menu-active-text: #222222;
}

/* ===== 深色主题 ===== */
body[data-theme='dark'] {
  --header-bg: #1f1f1f;
  --primary: #e85a52;
  --primary-hover: #f06a62;
  --header-text: #ffffff;
  --bg-aside: #1a1a1a;
  --bg-main: #121212;
  --bg-footer: #1a1a1a;
  --border-footer: #2c2c2c;
  --text-primary: #e8e8e8;
  --text-secondary: #888888;
  --text-muted: #666666;
  --menu-item-bg: #2a2a2a;
  --menu-hover-bg: #232323;
  --menu-active-text: #ffffff;
}

html, body, #app {
  height: 100%;
  width: 100%;
  margin: 0;
  padding: 0;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC",
    "Hiragino Sans GB", "Microsoft YaHei", Arial, sans-serif;
  /* 让 body 默认有 theme=red */
  background-color: var(--bg-main);
  color: var(--text-primary);
}

.app-shell {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100%;
  background-color: var(--bg-main);
}

.app-header {
  flex: 0 0 66px;
  height: 66px;
  width: 100%;
  background-color: var(--header-bg);
}

.app-body {
  flex: 1 1 auto;
  display: flex;
  min-height: 0;
}

.app-aside {
  flex: 0 0 220px;
  width: 220px;
  height: 100%;
  background-color: var(--bg-aside);
  overflow-y: auto;
  overflow-x: hidden;
}

.app-main {
  flex: 1 1 auto;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  background-color: var(--bg-main);
}

.app-footer {
  flex: 0 0 88px;
  height: 88px;
  width: 100%;
  background-color: var(--bg-footer);
  border-top: 1px solid var(--border-footer);
}
</style>
