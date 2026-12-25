<script setup>
import { ref } from 'vue'

// ===== MV 列表数据 =====
const mvs = ref([
  { title: '孤勇者', artist: '陈奕迅', views: '352.4万', img: 'https://picsum.photos/id/1011/640/360', duration: '04:06' },
  { title: '起风了', artist: '买辣椒也用券', views: '289.1万', img: 'https://picsum.photos/id/1012/640/360', duration: '05:04' },
  { title: '光年之外', artist: '邓紫棋', views: '523.7万', img: 'https://picsum.photos/id/1013/640/360', duration: '03:55' },
  { title: 'Lemon', artist: '米津玄師', views: '678.2万', img: 'https://picsum.photos/id/1014/640/360', duration: '04:01' },
  { title: '晴天', artist: '周杰伦', views: '445.3万', img: 'https://picsum.photos/id/1015/640/360', duration: '04:29' },
  { title: '海阔天空', artist: 'Beyond', views: '389.5万', img: 'https://picsum.photos/id/1016/640/360', duration: '05:24', marked: true },
  { title: 'Bad Guy', artist: 'Billie Eilish', views: '912.6万', img: 'https://picsum.photos/id/1018/640/360', duration: '03:14' },
  { title: '夜曲', artist: '周杰伦', views: '278.9万', img: 'https://picsum.photos/id/1019/640/360', duration: '04:46' },
  { title: 'Starboy', artist: 'The Weeknd', views: '1023.4万', img: 'https://picsum.photos/id/1020/640/360', duration: '03:50' },
  { title: '平凡之路', artist: '朴树', views: '345.8万', img: 'https://picsum.photos/id/1021/640/360', duration: '05:02' },
  { title: 'Despacito', artist: 'Luis Fonsi', views: '1567.2万', img: 'https://picsum.photos/id/1022/640/360', duration: '04:41' },
  { title: 'Shape of You', artist: 'Ed Sheeran', views: '1234.5万', img: 'https://picsum.photos/id/1023/640/360', duration: '03:53' },
  { title: '樱花樱花想见你', artist: 'RSP', views: '198.3万', img: 'https://picsum.photos/id/1024/640/360', duration: '04:25' },
  { title: '夜空中最亮的星', artist: '逃跑计划', views: '412.7万', img: 'https://picsum.photos/id/1025/640/360', duration: '04:12' },
  { title: '追光者', artist: '岑宁儿', views: '267.4万', img: 'https://picsum.photos/id/1026/640/360', duration: '04:15' },
  { title: '红玫瑰', artist: '陈奕迅', views: '189.2万', img: 'https://picsum.photos/id/1027/640/360', duration: '03:33' },
  { title: 'Numb', artist: 'Linkin Park', views: '876.3万', img: 'https://picsum.photos/id/1028/640/360', duration: '03:07' },
  { title: 'River Flows in You', artist: 'Yiruma', views: '356.9万', img: 'https://picsum.photos/id/1029/640/360', duration: '03:28' },
])
</script>

<template>
  <div class="page">
    <h3 class="section-title">最新MV</h3>
    <div class="mv-grid">
      <div class="mv-card" v-for="(mv, idx) in mvs" :key="idx">
        <div class="mv-cover">
          <img :src="mv.img" :alt="mv.title" />
          <div class="mv-mask">
            <span class="mv-play">▶</span>
          </div>
          <span class="mv-duration">{{ mv.duration }}</span>
        </div>
        <div class="mv-info">
          <p class="mv-title">{{ mv.title }}</p>
          <p class="mv-artist">{{ mv.artist }} · {{ mv.views }}播放</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page {
  padding: 20px 28px 32px;
}
.section-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 18px;
}
.mv-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
@media (max-width: 1200px) { .mv-grid { grid-template-columns: repeat(3, 1fr); } }
@media (max-width: 900px) { .mv-grid { grid-template-columns: repeat(2, 1fr); } }

.mv-card {
  cursor: pointer;
}
.mv-cover {
  position: relative;
  width: 100%;
  aspect-ratio: 16/9;
  border-radius: 6px;
  overflow: hidden;
  background-color: #000;
}
.mv-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}
.mv-card:hover .mv-cover img {
  transform: scale(1.06);
}
.mv-mask {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}
.mv-card:hover .mv-mask {
  opacity: 1;
}
.mv-play {
  font-size: 32px;
  color: #fff;
  text-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);
}
.mv-duration {
  position: absolute;
  right: 6px;
  bottom: 6px;
  font-size: 11px;
  color: #fff;
  background: rgba(0, 0, 0, 0.6);
  padding: 2px 6px;
  border-radius: 3px;
}
.mv-info {
  margin-top: 8px;
}
.mv-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.mv-artist {
  font-size: 12px;
  color: var(--text-secondary, #888);
  margin-top: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
