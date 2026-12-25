import { reactive } from 'vue'

// 全局当前歌曲状态（简单 store，无需 pinia）
export const currentSong = reactive({
  id: null,
  name: '怦然心动',
  artist: '刘牧洲',
  cover: '',
  duration: '03:02',
  // 每次点歌自增，用于通知播放器重新加载并播放
  playToken: 0,
})

// 播放列表数据
export const playlist = reactive({
  list: [
    { name: 'Hong Kong (tea...)', artist: 'The Weeknd', duration: '03:36', marked: true },
    { name: 'Snooze', artist: 'SZA', duration: '03:21' },
    { name: "PIMMIE'S DILEMMA", artist: 'Pimmie/PARTYNEX...', duration: '01:58' },
    { name: 'SLICK', artist: 'Victony', duration: '01:46', marked: true },
    { name: 'You & I', artist: 'Avant', duration: '03:54', marked: true },
    { name: 'Gamma', artist: 'mixed matches', duration: '02:40' },
    { name: 'Rising Sun', artist: 'Ric Hassani', duration: '03:26' },
    { name: 'Yes', artist: 'Latif', duration: '03:39' },
    { name: 'Starboy', artist: 'The Weeknd/Daft P...', duration: '03:50', marked: true },
    { name: 'On My Heart', artist: 'Sam Salter', duration: '05:09' },
    { name: 'GET EVEN', artist: 'The Kid LAROI/GIV...', duration: '02:48', marked: true },
    { name: "Fallin' Out", artist: 'Keyshia Cole', duration: '04:27' },
    { name: 'I Love You Out ...', artist: 'Larissa Lambert', duration: '03:33', marked: true },
  ],
  currentIndex: 0,
})

// 切换歌曲（id 用于请求 /song/url 播放地址）
export function playSong(song) {
  currentSong.id = song.id || null
  currentSong.name = song.name
  currentSong.artist = song.artist
  currentSong.cover = song.cover || ''
  currentSong.duration = song.duration || '03:30'
  currentSong.playToken += 1
}
