<script setup>
import { ref, onMounted } from 'vue'

const bootLines = ref([])
const showDashboard = ref(false)

const BOOT_SEQUENCE = [
  { delay: 200, text: '[OK] 初始化量子虚空引擎 v3.0' },
  { delay: 300, text: '[OK] 加载神经链路协议栈' },
  { delay: 250, text: '[OK] 校验全息身份凭证' },
  { delay: 350, text: '[OK] 同步中枢知识图谱' },
  { delay: 200, text: '[OK] 建立安全信道连接' },
  { delay: 300, text: '[OK] 启动脉冲监控守护进程' },
  { delay: 100, text: '' },
  { delay: 200, text: '⬡ NEBULA 系统已就绪 — 欢迎接入, 操作员。' },
]

let currentIdx = 0

onMounted(() => {
  const appendNext = () => {
    if (currentIdx >= BOOT_SEQUENCE.length) {
      setTimeout(() => { showDashboard.value = true }, 500)
      return
    }
    const item = BOOT_SEQUENCE[currentIdx]
    setTimeout(() => {
      if (item.text) {
        bootLines.value.push(item.text)
      }
      currentIdx++
      appendNext()
    }, item.delay)
  }
  appendNext()
})
</script>

<template>
  <div class="index-wrapper quantum-bg">
    <div class="scanline-overlay"></div>

    <!-- Boot terminal -->
    <div v-if="!showDashboard" class="boot-terminal neon-panel">
      <div class="terminal-header">
        <span class="terminal-dot" style="background:#ff5f56"></span>
        <span class="terminal-dot" style="background:#ffbd2e"></span>
        <span class="terminal-dot" style="background:#27c93f"></span>
        <span class="terminal-title">NEBULA_BOOT_v3.0 — terminal</span>
      </div>
      <div class="terminal-body">
        <div v-for="(line, i) in bootLines" :key="i" class="boot-line" :class="{ 'boot-ready': i === bootLines.length - 1 }">
          <span class="boot-prefix">&gt;</span>
          {{ line }}
        </div>
        <span class="boot-cursor">▌</span>
      </div>
    </div>

    <!-- Dashboard -->
    <Transition name="dash-fade">
      <div v-if="showDashboard" class="dash-grid">
        <div class="neon-panel dash-card">
          <div class="dash-label">系统状态</div>
          <div class="dash-value text-green">
            <span class="status-dot"></span> 在线
          </div>
          <div class="dash-sub">量子虚空引擎运行正常</div>
        </div>
        <div class="neon-panel dash-card">
          <div class="dash-label">神经链路</div>
          <div class="dash-value text-cyan">ACTIVE</div>
          <div class="dash-sub">加密信道已建立</div>
        </div>
        <div class="neon-panel dash-card">
          <div class="dash-label">身份授权</div>
          <div class="dash-value text-purple">VERIFIED</div>
          <div class="dash-sub">终端权限层级 L3</div>
        </div>
        <div class="neon-panel dash-card">
          <div class="dash-label">数据脉冲</div>
          <div class="dash-value text-cyan">42</div>
          <div class="dash-sub">当前吞吐量 ms</div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.index-wrapper {
  min-height: calc(100vh - 60px);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

/* Scanline overlay */
.scanline-overlay {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    rgba(0, 242, 255, 0.015) 2px,
    rgba(0, 242, 255, 0.015) 4px
  );
}

/* Boot terminal */
.boot-terminal {
  width: 580px;
  max-width: 90%;
  z-index: 1;
  overflow: hidden;
}

.terminal-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 14px;
  background: rgba(0, 0, 0, 0.3);
  border-bottom: 1px solid rgba(0, 242, 255, 0.08);
}

.terminal-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.terminal-title {
  margin-left: auto;
  font-family: 'Fira Code', 'Cascadia Code', 'Consolas', monospace;
  font-size: 10px;
  color: #3a4560;
  letter-spacing: 1px;
}

.terminal-body {
  padding: 18px 20px;
  min-height: 200px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.boot-line {
  font-family: 'Fira Code', 'Cascadia Code', 'Consolas', monospace;
  font-size: 12px;
  color: #7b8ca8;
  line-height: 1.8;
  animation: line-fade-in 0.2s ease-out;
}

.boot-line.boot-ready {
  color: #00ff88;
  text-shadow: 0 0 10px rgba(0, 255, 136, 0.4);
  font-size: 13px;
  margin-top: 4px;
}

@keyframes line-fade-in {
  from {
    opacity: 0;
    transform: translateX(-6px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.boot-prefix {
  color: #00f2ff;
  margin-right: 8px;
  opacity: 0.6;
}

.boot-cursor {
  display: inline-block;
  margin-top: 4px;
  color: #00f2ff;
  animation: cursor-blink 0.8s infinite;
  font-family: 'Fira Code', 'Cascadia Code', 'Consolas', monospace;
  font-size: 13px;
}

@keyframes cursor-blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

/* Dashboard */
.dash-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  width: 500px;
  max-width: 90%;
  z-index: 1;
}

.dash-card {
  padding: 24px 20px;
  text-align: center;
}

.dash-label {
  font-family: 'Fira Code', 'Cascadia Code', 'Consolas', monospace;
  font-size: 10px;
  color: #3a4560;
  letter-spacing: 2px;
  text-transform: uppercase;
  margin-bottom: 8px;
}

.dash-value {
  font-family: 'Fira Code', 'Cascadia Code', 'Consolas', monospace;
  font-size: 24px;
  font-weight: bold;
  letter-spacing: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.status-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #00ff88;
  box-shadow: 0 0 10px #00ff88;
  animation: pulse-dot 2s ease-in-out infinite;
}

@keyframes pulse-dot {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.dash-sub {
  font-family: 'Fira Code', 'Cascadia Code', 'Consolas', monospace;
  font-size: 10px;
  color: #3a4560;
  margin-top: 4px;
}

/* Transition */
.dash-fade-enter-active {
  transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.dash-fade-enter-from {
  opacity: 0;
  transform: translateY(20px);
}
</style>
