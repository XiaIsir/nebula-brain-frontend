<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getHotspotStream, convertToTask } from '@/api/brain'
import '@/assets/nebula-theme.css'

const router = useRouter()
const newsList = ref([])
const loading = ref(true)
const convertingIdx = ref(-1)
const successMsg = ref('')
const showSuccess = ref(false)

const loadNews = async () => {
  loading.value = true
  try {
    const res = await getHotspotStream()
    if (res.code === 1) newsList.value = res.data
  } catch {}
  loading.value = false
}

const handleConvert = async (item, idx) => {
  convertingIdx.value = idx
  try {
    const res = await convertToTask(item.title)
    if (res.code === 1) {
      successMsg.value = '任务已创建'
      showSuccess.value = true
      setTimeout(() => { showSuccess.value = false }, 2500)
    }
  } catch {}
  convertingIdx.value = -1
}

const goBack = () => router.push('/brain')
const openUrl = (url) => { window.open(url, '_blank') }

onMounted(() => { loadNews() })
</script>

<template>
  <div class="quantum-bg hotspot-fullscreen">
    <!-- 返回按钮 -->
    <button class="back-btn" @click="goBack">
      <span class="back-arrow">◂</span> 返回大脑
    </button>

    <!-- 成功浮层 -->
    <Transition name="pop">
      <div v-if="showSuccess" class="success-toast">{{ successMsg }}</div>
    </Transition>

    <!-- 标题 -->
    <header class="hotspot-header">
      <div class="hotspot-title">
        <span class="title-icon">📡</span>
        <span>热点流 · 全维度观测</span>
        <span class="pulse-dot"></span>
      </div>
      <button class="refresh-btn" :class="{ spinning: loading }" @click="loadNews" :disabled="loading">
        {{ loading ? '⬡' : '⬡ 刷新' }}
      </button>
    </header>

    <!-- 热点卡片列表 -->
    <section class="hotspot-grid">
      <div v-if="newsList.length === 0 && !loading" class="empty-state">
        <span class="empty-icon">⬡</span>
        <span>等待后端唤醒热点生成...</span>
      </div>

      <article v-for="(item, i) in newsList" :key="i" class="hotspot-card">
        <div class="card-index">{{ String(i + 1).padStart(2, '0') }}</div>
        <div class="card-body">
          <h3 class="card-title" @click="openUrl(item.url)">{{ item.title }}</h3>
          <div class="card-meta">
            <span class="meta-source">{{ item.source }}</span>
            <span class="meta-date">{{ item.date }}</span>
          </div>
        </div>
        <button
          class="convert-btn"
          :disabled="convertingIdx === i"
          @click="handleConvert(item, i)"
          :title="'转为学习任务'"
        >
          {{ convertingIdx === i ? '⏳' : '→' }}
        </button>
      </article>
    </section>

    <!-- 底部统计 -->
    <footer class="hotspot-footer">
      <span>共 {{ newsList.length }} 条热点</span>
      <span class="footer-divider">|</span>
      <span>NEBULA AI-Brain · 量子虚空引擎</span>
    </footer>
  </div>
</template>

<style scoped>
.hotspot-fullscreen {
  position: fixed; inset: 0;
  display: flex; flex-direction: column;
  padding: 32px 40px;
  overflow-y: auto;
  animation: page-in 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}
@keyframes page-in {
  0%   { transform: scale(0); transform-origin: bottom right; opacity: 0; }
  100% { transform: scale(1); transform-origin: bottom right; opacity: 1; }
}

/* 返回按钮 */
.back-btn {
  position: fixed; top: 24px; left: 24px; z-index: 10;
  background: rgba(0,242,255,0.06);
  border: 1px solid rgba(0,242,255,0.15);
  border-radius: 20px;
  padding: 8px 20px;
  color: var(--cyan);
  font-family: var(--font-mono);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.3s;
}
.back-btn:hover {
  background: rgba(0,242,255,0.12);
  box-shadow: 0 0 20px rgba(0,242,255,0.25);
}
.back-arrow { font-size: 14px; margin-right: 4px; }

/* 成功浮层 */
.success-toast {
  position: fixed; top: 40px; left: 50%; transform: translateX(-50%); z-index: 9999;
  background: linear-gradient(135deg, rgba(0,255,136,0.85), rgba(0,242,255,0.85));
  color: #000; padding: 14px 32px; border-radius: 24px;
  font-size: 14px; font-weight: bold;
  box-shadow: 0 0 40px rgba(0,255,136,0.5);
}
.pop-enter-active { animation: pop-in 0.4s ease-out; }
.pop-leave-active { transition: opacity 0.3s; }
.pop-leave-to { opacity: 0; }
@keyframes pop-in {
  0%   { transform: translateX(-50%) scale(0.6); opacity: 0; }
  100% { transform: translateX(-50%) scale(1); opacity: 1; }
}

/* 标题 */
.hotspot-header {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 32px; padding-top: 8px;
}
.hotspot-title {
  display: flex; align-items: center; gap: 12px;
  font-family: var(--font-mono);
  font-size: 24px; font-weight: bold;
  color: var(--cyan);
  text-shadow: 0 0 20px rgba(0,242,255,0.4);
}
.title-icon { font-size: 28px; }
.pulse-dot {
  display: inline-block; width: 8px; height: 8px; border-radius: 50%;
  background: var(--green);
  box-shadow: 0 0 10px var(--green);
  animation: reactor-pulse 2s infinite;
}
@keyframes reactor-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50%      { opacity: 0.5; transform: scale(0.8); }
}

.refresh-btn {
  padding: 8px 20px;
  background: rgba(0,242,255,0.06);
  border: 1px solid rgba(0,242,255,0.2);
  border-radius: 20px;
  color: var(--cyan);
  font-family: var(--font-mono);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s;
}
.refresh-btn:hover:not(:disabled) {
  background: rgba(0,242,255,0.12);
  box-shadow: 0 0 20px rgba(0,242,255,0.3);
}
.refresh-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.spinning { animation: spin 1s linear infinite; }
@keyframes spin { 100% { transform: rotate(360deg); } }

/* 卡片网格 */
.hotspot-grid {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(440px, 1fr));
  gap: 12px;
  align-content: start;
}

.empty-state {
  grid-column: 1 / -1;
  text-align: center; padding: 80px 0;
  color: var(--text-dim);
  font-family: var(--font-mono);
  font-size: 15px;
  display: flex; flex-direction: column; align-items: center; gap: 12px;
}
.empty-icon { font-size: 32px; color: var(--cyan); opacity: 0.3; }

/* 单张卡片 */
.hotspot-card {
  display: flex; align-items: stretch;
  background: rgba(1,10,26,0.5);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(0,242,255,0.08);
  border-radius: 14px;
  padding: 18px 20px;
  gap: 16px;
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}
.hotspot-card::after {
  content: '';
  position: absolute; inset: -1px; border-radius: 14px;
  padding: 1px;
  background: linear-gradient(135deg, transparent 40%, rgba(0,242,255,0.08) 60%, transparent 80%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude; -webkit-mask-composite: xor;
  pointer-events: none;
}
.hotspot-card:hover {
  transform: scale(1.02);
  border-color: rgba(0,242,255,0.25);
  box-shadow: 0 8px 40px rgba(0,242,255,0.1);
}

.card-index {
  font-family: var(--font-mono);
  font-size: 22px; font-weight: bold;
  color: var(--text-dim);
  align-self: center; flex-shrink: 0;
  width: 36px; text-align: center;
}
.card-body { flex: 1; min-width: 0; }
.card-title {
  font-size: 13px; color: #FFFFFF;
  line-height: 1.5; margin: 0 0 8px 0;
  cursor: pointer;
  transition: color 0.2s;
}
.card-title:hover { color: var(--cyan); }
.card-meta {
  display: flex; justify-content: space-between;
  font-size: 10px; color: var(--text-dim);
}
.meta-source { color: var(--purple); }

.convert-btn {
  flex-shrink: 0; align-self: center;
  width: 32px; height: 32px; border-radius: 50%;
  border: 1px solid rgba(0,242,255,0.2);
  background: rgba(0,242,255,0.04);
  color: var(--cyan); font-size: 16px;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  transition: all 0.25s;
}
.convert-btn:hover:not(:disabled) {
  background: rgba(0,242,255,0.15);
  box-shadow: 0 0 16px rgba(0,242,255,0.3);
}
.convert-btn:disabled { opacity: 0.5; cursor: not-allowed; }

/* 底部 */
.hotspot-footer {
  text-align: center; padding-top: 24px;
  font-size: 11px; color: var(--text-dim);
  font-family: var(--font-mono);
}
.footer-divider { margin: 0 10px; color: rgba(0,242,255,0.1); }
</style>
