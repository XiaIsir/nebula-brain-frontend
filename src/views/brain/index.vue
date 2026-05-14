<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { getHotspotStream, getBrainStats, convertToTask, brainChatStream, uploadKnowledge, uploadBatch, generateQuiz, checkQuizAnswer } from '@/api/brain'
import CountTo from '@/components/CountTo.vue'
import EnergyBar from '@/components/EnergyBar.vue'
import KnowledgeMap from './KnowledgeMap.vue'
import MarkdownIt from 'markdown-it'
import '@/assets/nebula-theme.css'

const md = new MarkdownIt({ html: false, breaks: true, linkify: true })
const router = useRouter()

// ========== 状态 ==========
const chatInput = ref('')
const chatMessages = ref([
  { role: 'ai', text: '⬡ Nebula AI-Brain 已就绪。量子虚空引擎在线，支持 RAG 流式对话。' }
])
const chatLoading = ref(false)
const newsList = ref([])
const stats = ref({ totalKnowledge: 0, masteredCount: 0, activeTasks: 0, todayMinutes: 0, streakDays: 0, masteryPercentage: 0 })
const showSuccess = ref(false)
const successMsg = ref('')
const vectorSize = ref(0)
const burstRings = ref([])
const mapRefresh = ref(0)

// ========== 系统在线计时器 ==========
const systemUptime = ref('00:00:00')
let uptimeTimer = null
const startUptime = () => {
  const start = Date.now()
  uptimeTimer = setInterval(() => {
    const elapsed = Math.floor((Date.now() - start) / 1000)
    const h = String(Math.floor(elapsed / 3600)).padStart(2, '0')
    const m = String(Math.floor((elapsed % 3600) / 60)).padStart(2, '0')
    const s = String(elapsed % 60).padStart(2, '0')
    systemUptime.value = `${h}:${m}:${s}`
  }, 1000)
}

// 学习时长格式化
const formatMinutes = (min) => {
  if (!min || min <= 0) return '—'
  if (min < 60) return `${min}m`
  const h = Math.floor(min / 60)
  const rem = min % 60
  return rem > 0 ? `${h}h${rem}m` : `${h}h`
}

// ========== 批量拖拽上传 ==========
const uploadProgress = ref(0)
const uploadingBatch = ref(false)

// 图表
const chartRef = ref(null)
let chart = null
let ws = null

const menuItems = [
  { path: '/brain',           label: '⬡ 数字大脑' },
  { path: '/emp',      label: '员工管理' },
  { path: '/dept',     label: '部门管理' },
  { path: '/empReport',label: '数据大屏' },
]

// ========== 初始化 ==========
onMounted(async () => {
  await Promise.all([loadNews(), loadStats()])
  await nextTick()
  initChart()
  connectWebSocket()
  startUptime()
})
onBeforeUnmount(() => {
  chart?.dispose()
  ws?.close()
  clearInterval(uptimeTimer)
})

const loadNews = async () => {
  try { const res = await getHotspotStream(); if (res.code === 1) newsList.value = res.data } catch {}
}
const loadStats = async () => {
  try { const res = await getBrainStats(); if (res.code === 1) {
    stats.value = res.data
    vectorSize.value = res.data.totalKnowledge || 0
  }} catch {}
  updateChart()
}

// ========== WebSocket 脉冲 ==========
const connectWebSocket = () => {
  const proto = location.protocol === 'https:' ? 'wss' : 'ws'
  ws = new WebSocket(`${proto}://${window.location.host}/ws/mastery`)
  ws.onmessage = (e) => {
    try {
      const data = JSON.parse(e.data)
      if (data.type === 'mastery') {
        stats.value.masteryPercentage = data.percentage
        stats.value.masteredCount = data.masteredCount
      } else if (data.type === 'FILE_DIGESTED') {
        // 每个文件消化 → 一次粒子脉冲
        triggerBurst()
        successMsg.value = `已消化: ${data.fileName} (+${data.chunkCount}块)`
        showSuccess.value = true
        setTimeout(() => { showSuccess.value = false }, 2500)
        // 更新统计
        vectorSize.value = data.totalChunks
        setTimeout(() => loadStats(), 500)
      }
    } catch {}
  }
  ws.onclose = () => { setTimeout(connectWebSocket, 5000) }
}

// ========== SSE 流式（实时 Markdown 渲染 + 思考光标） ==========
const sendMessage = async () => {
  const q = chatInput.value.trim()
  if (!q || chatLoading.value) return
  chatMessages.value.push({ role: 'user', text: q, html: q })
  chatInput.value = ''
  chatLoading.value = true
  const aiMsg = { role: 'ai', text: '', html: '<span class="thinking-dot">⬡ 思考中<span class="dot1">.</span><span class="dot2">.</span><span class="dot3">.</span></span>', done: false }
  chatMessages.value.push(aiMsg)
  let renderTick = 0
  try {
    const response = await brainChatStream(q)
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      let chunk = decoder.decode(value, { stream: true })
      // 彻底过滤 SSE data: 前缀（含跨 chunk 残留）
      chunk = chunk
        .replace(/^data:\s*/gm, '')
        .replace(/^\s*data:\s*/gm, '')
        .replace(/\n\n/g, '\n')
      aiMsg.text += chunk
      // 每 ~15 个字符实时渲染一次 Markdown，保证流式可见
      renderTick += chunk.length
      if (renderTick >= 15) {
        aiMsg.html = md.render(aiMsg.text) + '<span class="cursor-blink">▌</span>'
        renderTick = 0
      }
    }
    // 流结束 → 最终渲染（移除光标）
    aiMsg.html = md.render(aiMsg.text)
    aiMsg.done = true
  } catch {
    aiMsg.text = '⚠️ AI 服务未连接。'
    aiMsg.html = aiMsg.text
    aiMsg.done = true
  } finally {
    chatLoading.value = false
  }
}

// ========== 文件上传 + 粒子爆炸 ==========
const uploadRef = ref(null)
const folderRef = ref(null)
const uploading = ref(false)
const isDragOver = ref(false)
const triggerBurst = () => {
  for (let i = 0; i < 6; i++) {
    const id = Date.now() + i
    burstRings.value.push(id)
    setTimeout(() => { burstRings.value = burstRings.value.filter(x => x !== id) }, 1000)
  }
}
const handleUpload = async (e) => {
  const file = e.target.files?.[0]
  if (!file) return
  uploading.value = true
  try {
    const res = await uploadKnowledge(file)
    if (res.code === 1) {
      triggerBurst()
      successMsg.value = `知识入库：${res.data.chunkCount} 片段（共 ${res.data.totalChunks} 块）`
      showSuccess.value = true
      setTimeout(() => { showSuccess.value = false }, 3500)
      await loadStats()
      mapRefresh.value++
    }
  } catch {
    successMsg.value = '上传失败'
    showSuccess.value = true
    setTimeout(() => { showSuccess.value = false }, 2000)
  } finally {
    uploading.value = false
    if (uploadRef.value) uploadRef.value.value = ''
  }
}

// 文件夹批量上传
const handleUploadFolder = async (e) => {
  const files = e.target.files
  if (!files || files.length === 0) return
  uploading.value = true
  try {
    const res = await uploadBatch(Array.from(files))
    if (res.code === 1) {
      triggerBurst()
      successMsg.value = `吞噬完成: ${res.data.fileCount} 文件 → ${res.data.totalChunks} 块`
      showSuccess.value = true
      setTimeout(() => { showSuccess.value = false }, 4000)
      await loadStats()
      mapRefresh.value++
    }
  } catch { successMsg.value = '批量上传失败'; showSuccess.value = true; setTimeout(() => showSuccess.value = false, 2000) }
  finally { uploading.value = false; if (folderRef.value) folderRef.value.value = '' }
}

// 拖拽事件
const onDragOver = (e) => { e.preventDefault(); isDragOver.value = true }
const onDragLeave = () => { isDragOver.value = false }
const onDrop = async (e) => {
  e.preventDefault(); isDragOver.value = false
  const items = e.dataTransfer?.items
  if (!items) return
  const files = []
  for (const item of items) {
    if (item.kind === 'file') {
      const f = item.getAsFile()
      if (f && (f.name.endsWith('.md') || f.name.endsWith('.txt'))) files.push(f)
    }
  }
  if (files.length === 0) {
    successMsg.value = '仅支持 .md/.txt 文件'
    showSuccess.value = true
    setTimeout(() => showSuccess.value = false, 1500)
    return
  }
  uploading.value = true
  try {
    const res = await uploadBatch(files)
    if (res.code === 1) {
      triggerBurst()
      successMsg.value = `拖入吞噬: ${files.length} 文件 → ${res.data.totalChunks} 块`
      showSuccess.value = true
      setTimeout(() => showSuccess.value = false, 4000)
      await loadStats()
      mapRefresh.value++
    }
  } catch { successMsg.value = '拖放失败'; showSuccess.value = true; setTimeout(() => showSuccess.value = false, 2000) }
  finally { uploading.value = false }
}

// ========== 每日一练 ==========
const quiz = ref(null)
const quizLoading = ref(false)
const quizSelected = ref('')
const quizResult = ref(null)
const quizChecking = ref(false)

const handleGenerateQuiz = async () => {
  quizLoading.value = true; quizSelected.value = ''; quizResult.value = null
  try {
    const res = await generateQuiz()
    if (res.code === 1) quiz.value = res.data
    else { successMsg.value = res.msg || '出题失败'; showSuccess.value = true; setTimeout(() => showSuccess.value = false, 2000) }
  } catch { successMsg.value = '出题接口异常'; showSuccess.value = true; setTimeout(() => showSuccess.value = false, 2000) }
  finally { quizLoading.value = false }
}
const handleSelectOption = async (letter) => {
  if (quizSelected.value || quizChecking.value) return
  quizSelected.value = letter; quizChecking.value = true
  try {
    const res = await checkQuizAnswer(letter)
    if (res.code === 1) {
      quizResult.value = res.data
      if (res.data.correct) triggerBurst()
      // 答题后刷新 > stats + 图谱
      setTimeout(() => { loadStats(); mapRefresh.value++ }, 300)
    }
  } catch { quizResult.value = { correct: false, aiReview: '批改接口异常' } }
  finally { quizChecking.value = false }
}
const quizOptionClass = (letter) => {
  if (!quizSelected.value) return ''
  if (letter === quizResult.value?.correctAnswer) return 'border:1px solid rgba(0,255,136,0.5)!important; background:rgba(0,255,136,0.06)!important;'
  if (letter === quizSelected.value && !quizResult.value?.correct) return 'border:1px solid rgba(255,70,70,0.5)!important; background:rgba(255,70,70,0.06)!important;'
  return 'opacity:0.35;'
}

// ========== 热点转任务 ==========
const convertingIdx = ref(-1)
const handleConvert = async (item, idx) => {
  convertingIdx.value = idx
  try {
    const res = await convertToTask(item.title)
    if (res.code === 1) { successMsg.value = '任务已创建'; showSuccess.value = true; setTimeout(() => showSuccess.value = false, 3000); await loadStats() }
  } catch { successMsg.value = '转换失败'; showSuccess.value = true; setTimeout(() => showSuccess.value = false, 2000) }
  finally { convertingIdx.value = -1 }
}

// ========== 反应堆 ECharts ==========
const initChart = () => { if (chartRef.value) { chart = echarts.init(chartRef.value); updateChart() } }
const updateChart = () => {
  if (!chart) return
  const pct = stats.value.totalKnowledge > 0 ? Math.round(stats.value.masteredCount / stats.value.totalKnowledge * 100) : 0
  chart.setOption({
    backgroundColor: 'transparent',
    series: [
      { // 外环 - 液体霓虹
        type: 'gauge', radius: '85%', center: ['50%', '52%'],
        startAngle: 210, endAngle: -30,
        axisLine: { show: true, lineStyle: { width: 18, color: [[1, 'rgba(0,242,255,0.15)']] } },
        axisTick: { show: false }, splitLine: { show: false }, axisLabel: { show: false },
        detail: { show: false },
        data: [{ value: pct }]
      },
      { // 进度弧
        type: 'gauge', radius: '85%', center: ['50%', '52%'],
        startAngle: 210, endAngle: -30,
        axisLine: { show: true, lineStyle: { width: 18,
          color: [[pct/100, new echarts.graphic.LinearGradient(0,0,1,0,[
            {offset:0, color:'#a000ff'}, {offset:0.5, color:'#00f2ff'}, {offset:1, color:'#00ff88'}
          ])], [1, 'rgba(0,242,255,0.05)']] }},
        axisTick: { show: false }, splitLine: { show: false }, axisLabel: { show: false },
        pointer: { show: false }, detail: { show: false },
        data: [{ value: pct }]
      },
      { // 中心数字
        type: 'gauge', radius: '60%', center: ['50%', '52%'], startAngle: 0, endAngle: 360,
        axisLine: { show: false }, axisTick: { show: false }, splitLine: { show: false },
        axisLabel: { show: false },
        detail: { offsetCenter: [0, 5],
          formatter: `{pct|${pct}%}\n{label|掌握率}`,
          rich: { pct: { fontSize: 26, fontWeight: 'bold', color: '#e0e8f0',
            textShadow: '0 0 16px rgba(0,242,255,0.6)' },
            label: { fontSize: 10, color: '#7b8ca8' } } },
        data: [{ value: pct }]
      }
    ]
  })
}

// ========== 当前路由高亮 ==========
const isActive = (path) => router.currentRoute.value.path === path

// ========== 工具函数 ==========
const openUrl = (url) => { window.open(url, '_blank') }
</script>

<template>
  <div class="nebula-scope quantum-bg" style="display:flex; height:100vh; overflow:hidden;"
       @dragover="onDragOver" @dragleave="onDragLeave" @drop="onDrop">

    <!-- 粒子爆炸环 -->
    <div v-for="id in burstRings" :key="id" class="particle-ring"></div>

    <!-- 拖拽覆层 -->
    <div v-if="isDragOver" class="drag-overlay">
      <div class="drag-hint">⬡ 释放以吞噬知识</div>
    </div>

    <!-- 成功浮层 -->
    <Transition name="pop">
      <div v-if="showSuccess"
           style="position:fixed; top:40px; left:50%; transform:translateX(-50%); z-index:9999;
                  background:linear-gradient(135deg, rgba(0,255,136,0.85), rgba(0,242,255,0.85));
                  color:#000; padding:14px 32px; border-radius:24px;
                  font-size:14px; font-weight:bold; backdrop-filter:blur(10px);
                  box-shadow: 0 0 40px rgba(0,255,136,0.5), 0 0 80px rgba(0,242,255,0.3);
                  animation: successPulse 0.6s ease-out;">
        ✦ {{ successMsg }}
      </div>
    </Transition>

    <!-- ========== 左侧全息导航 ========== -->
    <aside style="width:210px; flex-shrink:0; display:flex; flex-direction:column;
                  background:rgba(1,10,26,0.5); backdrop-filter:blur(14px);
                  border-right:1px solid rgba(0,242,255,0.08); padding:16px 0; z-index:1;
                  transform:translate3d(0,0,0); will-change:transform; contain:layout style paint;">
      <!-- 品牌 -->
      <div style="padding:0 14px 20px;">
        <div class="text-cyan" style="font-size:22px; font-weight:bold; letter-spacing:3px; font-family:'Fira Code', monospace;">
          ⬡ NEBULA
        </div>
        <div style="font-size:10px; color:var(--text-dim); margin-top:4px; letter-spacing:2px; font-family:monospace;">
          QUANTUM ENGINE v2
        </div>
      </div>

      <!-- 导航 —— 分组菜单 -->
      <nav style="flex:1; overflow-y:auto; padding:0 4px;">
        <!-- 脑域 -->
        <div style="font-size:9px; color:var(--text-dim); padding:8px 12px 4px; letter-spacing:2px; font-family:monospace;">
          ⬡ 脑域
        </div>
        <div class="holo-item active" @click="router.push('/brain')" style="margin-bottom:2px;">
          ⬡ 数字大脑
        </div>
        <div :class="['holo-item', isActive('/brain/hotspot') ? 'active' : '']"
             @click="router.push('/brain/hotspot')" style="margin-bottom:2px;">
          📡 热点全息
        </div>
        <div :class="['holo-item', isActive('/brain/quiz') ? 'active' : '']"
             @click="router.push('/brain/quiz')" style="margin-bottom:2px;">
          🎯 每日测验
        </div>

        <!-- 中枢 -->
        <div style="font-size:9px; color:var(--text-dim); padding:12px 12px 4px; letter-spacing:2px; font-family:monospace;">
          ⬡ 中枢
        </div>
        <div v-for="m in menuItems.slice(1)" :key="m.path"
             :class="['holo-item', isActive(m.path) ? 'active' : '']"
             @click="router.push(m.path)" style="margin-bottom:2px;">
          {{ m.label }}
        </div>
      </nav>

      <!-- 系统状态卡 -->
      <div style="margin:8px 12px; display:flex; flex-direction:column; gap:6px;">
        <!-- 在线时长 -->
        <div class="neon-panel sys-card" style="padding:10px 12px; display:flex; align-items:center; justify-content:space-between;">
          <span style="font-size:10px; color:var(--text-dim);">⏱ 运行</span>
          <span class="text-cyan" style="font-size:13px; font-weight:bold; font-family:monospace;">{{ systemUptime }}</span>
        </div>
        <!-- 连续 + 今日 -->
        <div style="display:flex; gap:6px;">
          <div class="neon-panel sys-card" style="flex:1; padding:8px; text-align:center;">
            <div class="text-green" style="font-size:16px; font-weight:bold;">{{ stats.streakDays }}</div>
            <div style="font-size:9px; color:var(--text-dim);">连续天</div>
          </div>
          <div class="neon-panel sys-card" style="flex:1; padding:8px; text-align:center;">
            <div class="text-cyan" style="font-size:16px; font-weight:bold;">{{ formatMinutes(stats.todayMinutes) }}</div>
            <div style="font-size:9px; color:var(--text-dim);">今日学</div>
          </div>
          <div class="neon-panel sys-card" style="flex:1; padding:8px; text-align:center;">
            <div class="text-purple" style="font-size:16px; font-weight:bold;">{{ stats.totalKnowledge }}</div>
            <div style="font-size:9px; color:var(--text-dim);">知识点</div>
          </div>
        </div>
      </div>
    </aside>

    <!-- ========== 中间 AI 对话 ========== -->
    <main style="flex:1; display:flex; flex-direction:column; min-width:0; position:relative; overflow:hidden;">
      <!-- 全息神经元地图（背景层） -->
      <KnowledgeMap :refresh="mapRefresh" />
      <div class="neon-panel" style="margin:12px; padding:10px 20px; display:flex; align-items:center; justify-content:space-between; position:relative; z-index:1;">
        <div style="display:flex; align-items:baseline; gap:12px;">
          <span class="text-cyan" style="font-size:15px; font-weight:bold;">⬡ RAG 对话</span>
          <span style="font-size:10px; color:var(--text-dim);">今日 {{ formatMinutes(stats.todayMinutes) }}</span>
        </div>
        <div style="display:flex; gap:16px; font-size:10px; color:var(--text-secondary);">
          <span>▸ 知识 <b class="text-purple">{{ stats.totalKnowledge }}</b></span>
          <span>▸ 掌握 <b class="text-green"><CountTo :to="stats.masteredCount" :duration="800" /></b></span>
          <span>▸ 任务 <b class="text-cyan">{{ stats.activeTasks }}</b></span>
        </div>
      </div>

      <!-- 对话区 + 扫描线 -->
      <div class="neon-panel scanline-container chat-scroll" style="flex:1; margin:0 12px 12px; padding:16px; overflow-y:auto; display:flex; flex-direction:column; gap:10px; position:relative; z-index:1;">
        <div v-for="(msg, i) in chatMessages" :key="i"
             :class="['chat-bubble', msg.role === 'user' ? 'chat-user' : 'chat-ai']">
          <!-- 用户消息：纯文本 -->
          <span v-if="msg.role === 'user'">{{ msg.text }}</span>
          <!-- AI 消息：流中纯文本 / 完成时 Markdown -->
          <span v-else-if="!msg.done">{{ msg.text }}<span class="cursor-blink">▌</span></span>
          <div v-else class="markdown-body" v-html="msg.html"></div>
        </div>
      </div>

      <!-- 输入框 -->
      <div class="neon-panel" style="margin:0 12px 12px; padding:8px 14px; display:flex; gap:10px; position:relative; z-index:1;">
        <el-input v-model="chatInput" placeholder="输入问题，回车发送 · RAG 流式对话"
                  @keyup.enter="sendMessage" style="flex:1;" class="neon-input chat-input" />
        <el-button type="primary" @click="sendMessage" :loading="chatLoading">⬡ 发送</el-button>
      </div>
    </main>

    <!-- ========== 右侧统计 ========== -->
    <aside style="width:370px; flex-shrink:0; padding:12px 12px 12px 0; display:flex; flex-direction:column; gap:10px; overflow-y:auto; z-index:0;">

      <!-- 反应堆图表 -->
      <div class="neon-panel reactor-panel" style="padding:16px; overflow:hidden;">
        <div class="text-cyan" style="font-size:13px; font-weight:bold; margin-bottom:4px;">⬡ 知识反应堆</div>
        <div ref="chartRef" style="width:100%; height:210px;"></div>
      </div>

      <!-- 数据卡片 -->
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <div class="neon-panel stat-card" style="padding:14px; text-align:center;">
          <div style="font-size:10px; color:var(--text-dim); margin-bottom:4px;">📋 进行中任务</div>
          <div class="reactor-num text-cyan" style="font-size:24px; font-weight:bold;">{{ stats.activeTasks || '—' }}</div>
        </div>
        <div class="neon-panel stat-card" style="padding:14px; text-align:center;">
          <div style="font-size:10px; color:var(--text-dim); margin-bottom:4px;">⏳ 今日学习</div>
          <div class="reactor-num text-green" style="font-size:24px; font-weight:bold;">{{ formatMinutes(stats.todayMinutes) }}</div>
        </div>
        <div class="neon-panel stat-card" style="padding:14px; text-align:center;">
          <div style="font-size:10px; color:var(--text-dim); margin-bottom:4px;">🧬 知识点</div>
          <div class="reactor-num text-purple" style="font-size:24px; font-weight:bold;">{{ stats.totalKnowledge || '—' }}</div>
        </div>
        <div class="neon-panel stat-card" style="padding:14px; text-align:center;">
          <div style="font-size:10px; color:var(--text-dim); margin-bottom:4px;">🔥 连续打卡</div>
          <div class="reactor-num text-cyan" style="font-size:24px; font-weight:bold;">{{ stats.streakDays || 0 }}<span style="font-size:12px;">天</span></div>
        </div>
      </div>

      <!-- 知识上传 -->
      <div class="neon-panel rag-zone" style="padding:14px 16px;">
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;">
          <span class="text-cyan" style="font-size:12px; font-weight:bold;">📂 RAG 知识库</span>
          <span style="font-size:10px; color:var(--text-dim);">
            已入库 <b class="text-cyan">{{ vectorSize }}</b> 块
          </span>
        </div>
        <!-- 能量槽 -->
        <EnergyBar v-if="uploadProgress > 0" :percent="uploadProgress"
                   :active="uploadProgress < 100" :label="uploadProgress < 100 ? '吞噬中' : '完成'" />
        <!-- 上传按钮行 -->
        <div style="display:flex; gap:8px;">
          <label class="upload-btn upload-label" :style="{flex:1, cursor: uploading ? 'not-allowed' : 'pointer', textAlign:'center',
                         padding:'8px 0', borderRadius:'8px', fontSize:'11px', fontFamily:'monospace',
                         background:'rgba(0,242,255,0.06)', border:'1px solid rgba(0,242,255,0.18)',
                         color:'var(--cyan)', opacity: uploading ? 0.5 : 1}">
            ⬡ 上传文件
            <input ref="uploadRef" type="file" accept=".md,.txt" hidden
                   @change="handleUpload" :disabled="uploading" />
          </label>
          <label class="upload-btn upload-label" :style="{flex:1, cursor: uploading ? 'not-allowed' : 'pointer', textAlign:'center',
                         padding:'8px 0', borderRadius:'8px', fontSize:'11px', fontFamily:'monospace',
                         background:'rgba(160,0,255,0.06)', border:'1px solid rgba(160,0,255,0.18)',
                         color:'var(--purple)', opacity: uploading ? 0.5 : 1}"
                 title="选择整个文件夹一键吞噬">
            📁 吞噬目录
            <input ref="folderRef" type="file" webkitdirectory hidden
                   @change="handleUploadFolder" :disabled="uploading" />
          </label>
        </div>
        <div style="font-size:9px; color:var(--text-dim); margin-top:6px; text-align:center;">
          支持 .md / .txt · 拖拽文件夹到页面即可批量入库
        </div>
      </div>

      <!-- 每日一练 -->
      <div class="neon-panel" style="padding:14px;">
        <div class="text-cyan" style="font-size:13px; font-weight:bold; margin-bottom:10px; display:flex; align-items:center; justify-content:space-between;">
          <span>🎯 每日一练</span>
          <button @click="router.push('/brain/quiz')" class="fullscreen-btn" title="全屏答题">⬡ 全屏</button>
        </div>

        <div v-if="!quiz" style="text-align:center; padding:10px 0;">
          <button @click="handleGenerateQuiz" :disabled="quizLoading"
                  style="padding:8px 24px; border-radius:20px; border:1px solid rgba(0,242,255,0.3);
                         background:rgba(0,242,255,0.06); color:var(--cyan);
                         cursor:pointer; font-size:12px; font-family:monospace; transition:all 0.3s;"
                  class="quiz-btn-hover">
            {{ quizLoading ? '⏳' : '🎲 换一题' }}
          </button>
          <div style="font-size:10px; color:var(--text-dim); margin-top:6px;">从知识库随机抽取</div>
        </div>

        <template v-if="quiz">
          <div style="font-size:9px; color:var(--purple); margin-bottom:4px;">{{ quiz.knowledgePoint }}</div>
          <div style="font-size:12px; color:#FFFFFF; line-height:1.5; margin-bottom:10px;">{{ quiz.question }}</div>

          <div v-for="opt in quiz.options" :key="opt[0]"
               class="quiz-option"
               :class="{ 'quiz-locked': quizSelected }"
               @click="handleSelectOption(opt[0])"
               :style="[quizOptionClass(opt[0])]">
            <span class="quiz-letter">{{ opt[0] }}.</span>
            <span class="quiz-text">{{ opt.slice(2).trim() }}</span>
          </div>

          <div v-if="quizChecking" style="text-align:center; padding:10px; font-size:11px; color:var(--cyan);">⬡ AI 批改中...</div>

          <div v-if="quizResult && !quizChecking"
               :style="{marginTop:'10px', padding:'10px', borderRadius:'8px',
                        background: quizResult.correct ? 'rgba(0,255,136,0.06)' : 'rgba(255,70,70,0.06)',
                        border:'1px solid ' + (quizResult.correct ? 'rgba(0,255,136,0.25)' : 'rgba(255,70,70,0.25)')}">
            <div :style="{fontSize:'13px', fontWeight:'bold', marginBottom:'4px',
                         color: quizResult.correct ? 'var(--green)' : '#ff4646'}">
              {{ quizResult.correct ? '✅ 正确！' : '❌ 错误' }}
            </div>
            <div style="font-size:11px; color:var(--text-secondary); line-height:1.5; margin-bottom:6px;">{{ quizResult.aiReview }}</div>
            <div style="font-size:10px; color:var(--text-dim); border-top:1px solid rgba(255,255,255,0.04); padding-top:6px;">
              {{ quizResult.explanation }}
            </div>
            <button @click="handleGenerateQuiz" style="margin-top:8px; padding:3px 14px; border-radius:10px;
                     border:1px solid rgba(0,242,255,0.2); background:transparent; color:var(--cyan); cursor:pointer; font-size:10px;">
              🎲 再来一题
            </button>
          </div>
        </template>
      </div>

      <!-- 热点流 -->
      <div class="neon-panel" style="flex:1; padding:14px; overflow-y:auto;">
        <div class="text-cyan" style="font-size:13px; font-weight:bold; margin-bottom:10px; display:flex; align-items:center; justify-content:space-between;">
          <span>📡 热点流 <span style="display:inline-block; width:6px; height:6px; border-radius:50%; background:var(--green); box-shadow:0 0 8px var(--green); animation:reactor-pulse 2s infinite; margin-left:4px;"></span></span>
          <button @click="router.push('/brain/hotspot')" class="fullscreen-btn" title="全屏浏览热点">⬡ 全屏</button>
        </div>
        <div v-for="(item, i) in newsList" :key="i" class="hotspot-item"
             style="padding:8px 0; border-bottom:1px solid rgba(0,242,255,0.04); display:flex; align-items:flex-start; gap:8px;">
          <div style="flex:1; cursor:pointer;" @click="openUrl(item.url)">
            <div style="font-size:12px; color:var(--text-primary); line-height:1.4;">{{ item.title }}</div>
            <div style="display:flex; justify-content:space-between; margin-top:4px; font-size:10px; color:var(--text-dim);">
              <span>{{ item.source }}</span><span>{{ item.date }}</span>
            </div>
          </div>
          <button @click="handleConvert(item, i)" :disabled="convertingIdx === i"
                  :title="'转为学习任务'"
                  style="flex-shrink:0; width:24px; height:24px; border-radius:50%;
                         border:1px solid rgba(0,242,255,0.2); background:rgba(0,242,255,0.04);
                         color:var(--cyan); cursor:pointer; font-size:14px;
                         display:flex; align-items:center; justify-content:center; transition:all 0.25s;"
                  class="convert-btn-hover">
            {{ convertingIdx === i ? '⏳' : '+' }}
          </button>
        </div>
        <div v-if="newsList.length === 0" style="text-align:center; color:var(--text-dim); font-size:11px; padding:16px;">
          等待后端唤醒...
        </div>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.el-menu { background: transparent !important; border-right: none !important; }

/* ── 玻璃拟态聊天气泡 ── */
.chat-bubble {
  max-width: 78%;
  padding: 12px 18px;
  border-radius: 14px;
  font-size: 13px;
  line-height: 1.7;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  text-shadow: 0 0 5px rgba(0,242,255,0.25);
  animation: msg-in 0.3s ease-out;
}
.chat-user {
  align-self: flex-end;
  background: linear-gradient(135deg, rgba(0,242,255,0.18), rgba(160,0,255,0.18));
  border: 1px solid rgba(0,242,255,0.15);
  color: #e0e8f0;
}
.chat-ai {
  align-self: flex-start;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(15px);
  -webkit-backdrop-filter: blur(15px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #d0d8e8;
  text-shadow: 0 0 6px rgba(0,242,255,0.2);
}

/* ── 打字光标 ── */
.cursor-blink {
  display: inline; color: var(--cyan);
  animation: blink 0.8s infinite;
}

/* ── Markdown 渲染 ── */
.markdown-body :deep(code) {
  background: rgba(0,242,255,0.08);
  padding: 2px 6px; border-radius: 4px;
  font-family: 'Fira Code', monospace;
  font-size: 12px;
  color: var(--cyan);
}
.markdown-body :deep(pre) {
  background: rgba(1,10,26,0.8);
  border: 1px solid rgba(0,242,255,0.12);
  border-radius: 8px;
  padding: 12px;
  overflow-x: auto;
  margin: 8px 0;
}
.markdown-body :deep(pre code) {
  background: transparent; padding: 0;
}
.markdown-body :deep(ul), .markdown-body :deep(ol) {
  padding-left: 20px; margin: 6px 0;
}
.markdown-body :deep(li) { margin: 3px 0; }
.markdown-body :deep(p) { margin: 4px 0; }
.markdown-body :deep(strong) {
  color: var(--cyan);
  text-shadow: 0 0 8px rgba(0,242,255,0.3);
}

/* ── 每日一练选项 ── */
.quiz-option {
  padding: 8px 10px; margin: 4px 0; border-radius: 8px;
  border: 1px solid rgba(0,242,255,0.1);
  background: rgba(1,10,26,0.4);
  font-size: 11px; color: #FFFFFF;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.quiz-option:not(.quiz-locked):hover {
  border-color: var(--cyan);
  background: rgba(0,242,255,0.08);
  box-shadow: 0 0 24px rgba(0,242,255,0.4), inset 0 0 12px rgba(0,242,255,0.06);
  transform: translateX(4px);
}
.quiz-letter {
  font-weight: bold; margin-right: 4px; color: var(--cyan);
}
.quiz-text {
  color: #FFFFFF;
}

/* ── 全屏按钮 ── */
.fullscreen-btn {
  padding: 2px 10px;
  border-radius: 12px;
  border: 1px solid rgba(0,242,255,0.15);
  background: rgba(0,242,255,0.04);
  color: var(--text-dim);
  font-family: var(--font-mono);
  font-size: 10px;
  cursor: pointer;
  transition: all 0.25s;
}
.fullscreen-btn:hover {
  border-color: var(--cyan);
  color: var(--cyan);
  background: rgba(0,242,255,0.1);
  box-shadow: 0 0 16px rgba(0,242,255,0.25);
}
/* ── 动画 ── */
@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
@keyframes msg-in { 0% { opacity:0; transform:translateY(8px) } 100% { opacity:1; transform:translateY(0) } }
@keyframes successPulse {
  0% { transform: translateX(-50%) scale(0.6); opacity: 0; }
  50% { transform: translateX(-50%) scale(1.1); opacity: 1; }
  100% { transform: translateX(-50%) scale(1); opacity: 1; }
}
.pop-enter-active { animation: successPulse 0.5s ease-out; }
.pop-leave-active { transition: opacity 0.3s; }
.pop-leave-to { opacity: 0; }

.drag-overlay {
  position: fixed; inset: 0; z-index: 9999;
  background: radial-gradient(ellipse at center, rgba(0,242,255,0.08) 0%, rgba(160,0,255,0.04) 50%, rgba(0,4,15,0.7) 100%);
  backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center;
  pointer-events: none;
}
.drag-hint {
  font-family: var(--font-mono); font-size: 28px; font-weight: bold;
  color: var(--cyan); text-shadow: 0 0 30px rgba(0,242,255,0.6), 0 0 60px rgba(160,0,255,0.3);
  animation: reactor-pulse 1.5s ease-in-out infinite;
}
/* 思考动画 */
.thinking-dot { color: var(--text-dim); font-size: 13px; }
.dot1, .dot2, .dot3 { animation: dot-blink 1.4s infinite; }
.dot2 { animation-delay: 0.2s; }
.dot3 { animation-delay: 0.4s; }
@keyframes dot-blink { 0%,80%,100%{opacity:0} 40%{opacity:1} }
/* 流式光标 */
.cursor-blink { color: var(--cyan); animation: blink 1s infinite; }
/* Markdown 正文排版 */
.markdown-body { font-size: 13px; line-height: 1.7; color: var(--text-primary); }
.markdown-body :deep(h1), .markdown-body :deep(h2), .markdown-body :deep(h3) {
  color: var(--cyan); margin: 12px 0 6px; font-size: 15px; border-bottom: 1px solid rgba(0,242,255,0.12); padding-bottom: 4px;
}
.markdown-body :deep(code) {
  background: rgba(0,242,255,0.08); padding: 2px 6px; border-radius: 4px;
  font-family: var(--font-mono); font-size: 12px; color: var(--green);
}
.markdown-body :deep(pre) {
  background: rgba(1,10,26,0.8); border: 1px solid rgba(0,242,255,0.15); border-radius: 8px;
  padding: 12px 16px; overflow-x: auto; margin: 8px 0;
}
.markdown-body :deep(pre code) { background: transparent; padding: 0; color: var(--text-primary); }
.markdown-body :deep(table) { border-collapse: collapse; width: 100%; margin: 8px 0; font-size: 12px; }
.markdown-body :deep(th) { background: rgba(0,242,255,0.08); color: var(--cyan); padding: 8px 12px; text-align: left; border: 1px solid rgba(0,242,255,0.12); }
.markdown-body :deep(td) { padding: 6px 12px; border: 1px solid rgba(0,242,255,0.06); color: var(--text-secondary); }
.markdown-body :deep(strong) { color: var(--cyan); }
.markdown-body :deep(ul), .markdown-body :deep(ol) { padding-left: 20px; }
.markdown-body :deep(li) { margin: 4px 0; }
.markdown-body :deep(blockquote) {
  border-left: 3px solid var(--purple); padding: 6px 14px; margin: 8px 0;
  background: rgba(160,0,255,0.06); color: var(--text-secondary); border-radius: 0 6px 6px 0;
}

/* 全息悬浮按钮效果 */
.quiz-btn-hover:hover {
  box-shadow: 0 0 20px rgba(0,242,255,0.25) !important;
}
.convert-btn-hover:hover {
  background: rgba(0,242,255,0.15) !important;
  box-shadow: 0 0 10px rgba(0,242,255,0.3) !important;
}

/* ============================================================
   交互增强
   ============================================================ */

/* ── 统计卡片悬浮光晕 ── */
.stat-card {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.stat-card:hover {
  border-color: rgba(0,242,255,0.25) !important;
  box-shadow: 0 0 20px rgba(0,242,255,0.12), inset 0 0 30px rgba(0,242,255,0.03) !important;
  transform: translateY(-1px);
}

/* ── 上传按钮悬浮 ── */
.upload-btn {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.upload-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 16px rgba(0,242,255,0.12);
}
.upload-btn:active {
  transform: translateY(0) scale(0.97);
}

/* ── 热点列表项入场交错动画 ── */
.hotspot-item {
  animation: hotspot-in 0.4s ease-out both;
}
.hotspot-item:nth-child(1) { animation-delay: 0.05s; }
.hotspot-item:nth-child(2) { animation-delay: 0.10s; }
.hotspot-item:nth-child(3) { animation-delay: 0.15s; }
.hotspot-item:nth-child(4) { animation-delay: 0.20s; }
.hotspot-item:nth-child(5) { animation-delay: 0.25s; }
.hotspot-item:nth-child(n+6) { animation-delay: 0.30s; }
@keyframes hotspot-in {
  from { opacity: 0; transform: translateX(16px); }
  to   { opacity: 1; transform: translateX(0); }
}

/* ── 菜单项点击涟漪 ── */
.holo-item {
  position: relative;
  overflow: hidden;
}
.holo-item::after {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at var(--ripple-x, 50%) var(--ripple-y, 50%),
    rgba(0,242,255,0.25) 0%, transparent 60%);
  opacity: 0;
  transition: opacity 0.4s;
}
.holo-item:active::after {
  opacity: 1;
  transition: opacity 0s;
}

/* ── 数字脉冲：数据更新时闪烁 ── */
@keyframes num-pulse {
  0%,100% { transform: scale(1); }
  50%     { transform: scale(1.08); color: #00f2ff; }
}
.num-updated {
  animation: num-pulse 0.5s ease-out;
}

/* ── 知识上传区域悬浮 ── */
.rag-zone {
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}
.rag-zone:hover {
  border-color: rgba(0,242,255,0.18) !important;
  box-shadow: 0 0 24px rgba(0,242,255,0.06);
}

/* ── 系统状态卡悬浮 ── */
.sys-card {
  transition: all 0.25s ease;
}
.sys-card:hover {
  border-color: rgba(0,242,255,0.2) !important;
  box-shadow: 0 0 12px rgba(0,242,255,0.08);
}

/* ── 反应堆图表面板悬浮 ── */
.reactor-panel {
  transition: all 0.35s ease;
}
.reactor-panel:hover {
  border-color: rgba(0,242,255,0.2) !important;
  box-shadow: 0 0 32px rgba(0,242,255,0.08), inset 0 0 20px rgba(0,242,255,0.02);
}

/* ── 输入栏聚焦光晕 ── */
.chat-input :deep(.el-input__wrapper) {
  transition: all 0.3s ease;
}
.chat-input :deep(.el-input__wrapper:focus-within),
.chat-input :deep(.el-input__wrapper:hover) {
  border-color: rgba(0,242,255,0.3) !important;
  box-shadow: 0 0 16px rgba(0,242,255,0.08) !important;
}

/* ── 上传标签悬浮 ── */
.upload-label {
  transition: all 0.25s cubic-bezier(0.4,0,0.2,1);
}
.upload-label:hover {
  transform: translateY(-1px);
  filter: brightness(1.3);
}

/* ── 聊天滚动平滑 ── */
.chat-scroll {
  scroll-behavior: smooth;
}
</style>
