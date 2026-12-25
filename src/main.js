import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'


import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/es/locale/lang/zh-cn'

// 初始化Vue实例 app => Vue实例对象
const app = createApp(App)//项目显示的是App.vue组件内容

//use()将插件应用到Vue实例对象上
app.use(createPinia())
app.use(router)
app.use(ElementPlus, { locale: zhCn })

// 将#app容器和Vue实例对象绑定
app.mount('#app')
