import { createApp } from 'vue'
import router from './router'

/* ⚠ Element Plus CSS 必须最早加载，之后 App 主题才能覆盖其 :root 变量 */
import 'element-plus/dist/index.css'
import './assets/main.css'
import '@/assets/nebula-theme.css'

/* App（携带 Element Plus 暗色主题覆盖）在 EP CSS 之后加载 */
import App from './App.vue'

import ElementPlus from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

const app = createApp(App)

app.use(router)
app.use(ElementPlus, {locale: zhCn})
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.mount('#app')
