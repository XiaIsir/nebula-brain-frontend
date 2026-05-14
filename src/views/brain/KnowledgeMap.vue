<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import * as echarts from 'echarts'
import { getKnowledgeGraph } from '@/api/brain'

const props = defineProps({ refresh: { type: Number, default: 0 } })
const emit = defineEmits(['masteryUpdate'])
const chartRef = ref(null)
let chart = null
let pulseTimer = null
let ws = null
let wsReconnectTimer = null

// ========== 数据 ==========
const graphData = ref({ nodes: [], edges: [], totalNodes: 0, masteredCount: 0 })

// ========== ECharts 配置 ==========
const buildOption = (data) => ({
  backgroundColor: 'transparent',
  animationDurationUpdate: 800,
  animationEasingUpdate: 'cubicInOut',
  tooltip: {
    backgroundColor: 'rgba(1,10,26,0.9)',
    borderColor: 'rgba(0,242,255,0.3)',
    textStyle: { color: '#e0e8f0', fontSize: 12 },
    formatter: (p) => {
      if (p.dataType === 'node') {
        const m = p.data.mastery ?? 50
        return `<b>${p.name}</b><br/>掌握度: <span style="color:${m>=60?'#00ff88':'#00f2ff'}">${m}%</span>`
      }
      return `关联度: ${(p.data.value ?? 0).toFixed(2)}`
    }
  },
  series: [{
    type: 'graph',
    layout: 'force',
    roam: true,
    draggable: true,
    force: {
      repulsion: 300,
      gravity: 0.08,
      edgeLength: [100, 250],
      layoutAnimation: true,
      friction: 0.6
    },
    data: data.nodes.map(n => ({
      ...n,
      itemStyle: {
        color: n.mastery >= 60
          ? new echarts.graphic.RadialGradient(0.4, 0.3, 1, [
              { offset: 0, color: 'rgba(0,255,136,0.9)' },
              { offset: 1, color: 'rgba(0,255,136,0.2)' }
            ])
          : new echarts.graphic.RadialGradient(0.4, 0.3, 1, [
              { offset: 0, color: 'rgba(0,242,255,0.7)' },
              { offset: 1, color: 'rgba(0,242,255,0.15)' }
            ]),
        shadowBlur: 8 + n.mastery * 0.25,   // 掌握度 → 发光半径
        shadowColor: n.mastery >= 60 ? 'rgba(0,255,136,0.6)' : 'rgba(0,242,255,0.5)',
      },
      label: {
        show: true,
        fontSize: 10,
        color: '#7b8ca8',
        textShadowColor: 'rgba(0,242,255,0.3)',
        textShadowBlur: 4,
        distance: 14
      }
    })),
    links: data.edges.map(e => ({
      ...e,
      lineStyle: {
        color: 'rgba(0,242,255,0.12)',
        curveness: 0.2,
        width: 0.8 + (e.value ?? 0) * 3
      }
    })),
    categories: [
      { name: '已掌握', itemStyle: { color: '#00ff88' } },
      { name: '学习中', itemStyle: { color: '#00f2ff' } }
    ],
    emphasis: {
      focus: 'adjacency',
      lineStyle: { width: 3, color: 'rgba(0,242,255,0.6)' },
      itemStyle: { shadowBlur: 30, shadowColor: 'rgba(0,242,255,0.8)' }
    },
    scaleLimit: { min: 0.4, max: 2.5 }
  }]
})

// ========== 加载 ==========
const loadGraph = async () => {
  try {
    const res = await getKnowledgeGraph()
    if (res.code === 1) graphData.value = res.data
  } catch {}
  renderChart()
}

const renderChart = () => {
  if (!chart) return
  chart.setOption(buildOption(graphData.value), true)
}

// ========== 脉动动画 ==========
let pulsePhase = 0
const startPulse = () => {
  pulseTimer = setInterval(() => {
    if (!chart || graphData.value.nodes.length === 0) return
    pulsePhase += 0.06
    const scale = 1 + Math.sin(pulsePhase) * 0.015  // ±1.5% 微弱缩放
    const data = graphData.value.nodes.map(n => ({
      ...n,
      symbolSize: (n.symbolSize || 30) * scale
    }))
    chart.setOption({
      series: [{ data }]
    }, false) // notMerge=false, 只更新 data 不动其他
  }, 80)
}

// ========== WebSocket 实时推送 ==========
const connectWS = () => {
  if (ws) return
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
  const wsUrl = `${protocol}//${window.location.host}/ws/mastery`
  try {
    ws = new WebSocket(wsUrl)
    ws.onopen = () => {
      console.log('⬡ 神经元 WebSocket 已连接')
      clearTimeout(wsReconnectTimer)
    }
    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data)
        if (msg.type === 'mastery') {
          emit('masteryUpdate', msg)
          loadGraph()
        }
      } catch {}
    }
    ws.onclose = () => {
      console.log('⬡ WebSocket 断开，5s 后重连...')
      ws = null
      wsReconnectTimer = setTimeout(connectWS, 5000)
    }
    ws.onerror = () => { ws?.close() }
  } catch {
    ws = null
    wsReconnectTimer = setTimeout(connectWS, 5000)
  }
}

// ========== 初始化 ==========
onMounted(async () => {
  await loadGraph()
  if (chartRef.value) {
    chart = echarts.init(chartRef.value)
    renderChart()
    startPulse()
  }
  connectWS()
})

onBeforeUnmount(() => {
  clearInterval(pulseTimer)
  clearTimeout(wsReconnectTimer)
  ws?.close()
  ws = null
  chart?.dispose()
})

// 外部刷新
watch(() => props.refresh, () => { loadGraph() })
</script>

<template>
  <div class="knowledge-map-container" ref="chartRef">
    <div v-if="graphData.nodes.length === 0" class="empty-hint">
      ⬡ 上传知识后自动生成神经元图谱
    </div>
  </div>
</template>

<style scoped>
.knowledge-map-container {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;  /* 让下层交互穿透 */
  opacity: 0.55;
}
/* 悬浮时提升可见度 */
.knowledge-map-container:hover {
  opacity: 0.85;
  pointer-events: auto;
}
.empty-hint {
  position: absolute;
  top: 50%; left: 50%;
  transform: translate(-50%, -50%);
  color: var(--text-dim);
  font-family: var(--font-mono);
  font-size: 13px;
  letter-spacing: 2px;
  animation: hint-float 4s ease-in-out infinite;
}
@keyframes hint-float {
  0%, 100% { opacity: 0.3; transform: translate(-50%, -50%) translateY(0); }
  50%      { opacity: 0.6; transform: translate(-50%, -50%) translateY(-8px); }
}
</style>
