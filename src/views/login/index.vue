<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { loginApi } from '@/api/login'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

const loginForm = ref({ username: '', password: '' })
const router = useRouter()
const loggingIn = ref(false)
const transitioning = ref(false)

// ========== 解密序列 ==========
const decryptLines = ref([])
const decryptRunning = ref(false)
const decryptComplete = ref(false)

const DECRYPT_SEQUENCE = [
  { delay: 300, text: '⚡ 初始化加密信道...' },
  { delay: 450, text: '⚡ 校验接入凭证...' },
  { delay: 500, text: '⚡ 解密神经链路...' },
  { delay: 350, text: '⬡ 接入许可已签发' },
]

// ========== Canvas 粒子阵列 ==========
const canvasRef = ref(null)
let ctx = null, animId = null, particles = []
let mouseX = 0, mouseY = 0, targetMouseX = 0, targetMouseY = 0
const PARTICLE_COUNT = 200, CONNECTION_DIST = 130

class Particle {
  constructor(w, h) {
    this.x = Math.random() * w
    this.y = Math.random() * h
    this.z = Math.random() * 200
    this.vx = (Math.random() - 0.5) * 0.25
    this.vy = (Math.random() - 0.5) * 0.25
    this.opacity = 0.08 + Math.random() * 0.45
  }
  update(w, h, mx, my) {
    this.x += this.vx + (mx - w / 2) * 0.00015 * (this.z / 200)
    this.y += this.vy + (my - h / 2) * 0.00015 * (this.z / 200)
    if (this.x < 0 || this.x > w) this.vx *= -1
    if (this.y < 0 || this.y > h) this.vy *= -1
  }
  draw(ctx) {
    const s = 0.4 + (this.z / 200) * 1.8
    const a = this.opacity * (this.z / 200 + 0.6)
    ctx.beginPath()
    ctx.arc(this.x, this.y, s, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(0,242,255,${a})`
    ctx.fill()
  }
}

const initParticles = () => {
  const w = window.innerWidth, h = window.innerHeight
  particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle(w, h))
}

const drawConnections = (ctx) => {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x
      const dy = particles[i].y - particles[j].y
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist < CONNECTION_DIST) {
        ctx.beginPath()
        ctx.moveTo(particles[i].x, particles[i].y)
        ctx.lineTo(particles[j].x, particles[j].y)
        ctx.strokeStyle = `rgba(0,242,255,${0.05 * (1 - dist / CONNECTION_DIST)})`
        ctx.stroke()
      }
    }
  }
}

const animate = () => {
  const w = window.innerWidth, h = window.innerHeight
  ctx.clearRect(0, 0, w, h)
  mouseX += (targetMouseX - mouseX) * 0.04
  mouseY += (targetMouseY - mouseY) * 0.04
  particles.forEach(p => { p.update(w, h, mouseX, mouseY); p.draw(ctx) })
  drawConnections(ctx)
  animId = requestAnimationFrame(animate)
}

const handleMouseMove = (e) => { targetMouseX = e.clientX; targetMouseY = e.clientY }

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
  ctx = canvas.getContext('2d')
  initParticles()
  animate()
  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('resize', initParticles)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(animId)
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('resize', initParticles)
})

// ========== 登录 → 解密 → 扫描转场 ==========
const login = async () => {
  if (loggingIn.value) return
  loggingIn.value = true
  decryptRunning.value = true
  decryptLines.value = []
  decryptComplete.value = false

  for (const item of DECRYPT_SEQUENCE) {
    await new Promise(r => setTimeout(r, item.delay))
    decryptLines.value.push(item.text)
  }

  decryptComplete.value = true
  await new Promise(r => setTimeout(r, 350))

  try {
    const result = await loginApi(loginForm.value)
    if (result.code) {
      localStorage.setItem('loginUser', JSON.stringify(result.data))
      // 触发扫描转场
      transitioning.value = true
      await nextTick()
      setTimeout(() => { router.push('/brain') }, 1100)
    } else {
      ElMessage.error(result.msg || '接入被拒，凭证无效')
      resetDecrypt()
    }
  } catch {
    ElMessage.error('神经链路异常，请检查量子虚空引擎是否在线')
    resetDecrypt()
  } finally {
    loggingIn.value = false
  }
}

const resetDecrypt = () => {
  decryptRunning.value = false
  decryptComplete.value = false
  decryptLines.value = []
}

// ========== 六边形顶点计算 ==========
const hexPoints = (size) => {
  const pts = []
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6
    pts.push(`${(size * Math.cos(angle)).toFixed(1)},${(size * Math.sin(angle)).toFixed(1)}`)
  }
  return pts.join(' ')
}

// 预计算 45 个六边形属性（避免模板 Math.random 抖动）
const hexagons = Array.from({ length: 45 }, () => ({
  size: 4 + Math.random() * 8,
  x: Math.random() * 800,
  y: Math.random() * 600,
  alpha: 0.05 + Math.random() * 0.1,
  duration: 6 + Math.random() * 12,
  delay: -Math.random() * 10
}))

const handleForgotPwd = () => ElMessage.info('忘记密码？量子虚空已记录你的身份痕迹。请联系管理员重置。')
const handleRegister = () => ElMessage.info('新终端注册功能即将开放。请通过管理控制台预注册。')
const handleThirdParty = () => ElMessage.info('第三方协议接入（GitHub / 微信 / 飞书）正在开发中。')
</script>

<template>
  <div class="login-wrapper" :class="{ 'scan-phase': transitioning }">
    <!-- SVG 全息粒子层 -->
    <svg class="holo-svg" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="g1" cx="30%" cy="20%"><stop offset="0%" stop-color="rgba(0,242,255,0.06)"/><stop offset="100%" stop-color="transparent"/></radialGradient>
        <radialGradient id="g2" cx="70%" cy="80%"><stop offset="0%" stop-color="rgba(160,0,255,0.04)"/><stop offset="100%" stop-color="transparent"/></radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#g1)"/>
      <rect width="100%" height="100%" fill="url(#g2)"/>
      <!-- 浮游六边形 -->
      <g v-for="(h, i) in hexagons" :key="'hex'+i">
        <polygon
          :points="hexPoints(h.size)"
          :transform="`translate(${h.x}, ${h.y})`"
          fill="none"
          :stroke="`rgba(0,242,255,${h.alpha})`"
          stroke-width="0.5"
          class="hex-float"
          :style="{
            animationDuration: h.duration + 's',
            animationDelay: h.delay + 's'
          }"
        />
      </g>
    </svg>

    <!-- Canvas 粒子画布 -->
    <canvas ref="canvasRef" class="particle-canvas"></canvas>

    <!-- 玻璃拟态登录卡片 -->
    <div class="login-card" :class="{ 'card-dim': decryptRunning && decryptLines.length > 2, 'card-vanish': transitioning }">
      <div class="card-header">
        <div class="hex-logo">⬡</div>
        <div class="brand-name">NEBULA AI-BRAIN</div>
        <div class="brand-sub">量子虚空 · 神经接入协议 v3.0</div>
      </div>

      <!-- 解密序列 (覆盖表单区) -->
      <div v-if="decryptRunning" class="decrypt-overlay">
        <div v-for="(line, i) in decryptLines" :key="i" class="decrypt-line"
             :class="{ 'decrypt-ok': i === decryptLines.length - 1 && decryptComplete }">
          <span class="decrypt-prefix">></span> {{ line }}
        </div>
        <span v-if="!decryptComplete" class="decrypt-cursor">▌</span>
      </div>

      <!-- 登录表单 (解密时隐藏) -->
      <div v-show="!decryptRunning" class="form-area">
        <el-input
          v-model="loginForm.username"
          placeholder="神经链路 ID"
          class="login-input"
          @keyup.enter="login"
        />
        <el-input
          v-model="loginForm.password"
          type="password"
          placeholder="接入密钥"
          class="login-input"
          show-password
          @keyup.enter="login"
        />
        <button class="login-btn" :disabled="loggingIn" @click="login">
          <span v-if="!loggingIn">⚡ 建立神经链路</span>
          <span v-else class="btn-spinner">⬡</span>
        </button>
      </div>

      <!-- 底部链接 -->
      <div class="card-footer">
        <a href="javascript:;" @click="handleForgotPwd">忘记密码？</a>
        <a href="javascript:;" @click="handleRegister">新终端注册</a>
        <a href="javascript:;" @click="handleThirdParty">第三方接入 ▾</a>
      </div>
    </div>

    <!-- 全屏扫描转场 -->
    <div v-if="transitioning" class="scan-overlay">
      <div class="scan-ring"></div>
      <div class="scan-line-h"></div>
    </div>
  </div>
</template>

<style scoped>
/* ===== 全息变量兜底（theme 未就绪前的安全值） ===== */
.login-wrapper {
  --void-deep: #00040f;
  --cyan: #00f2ff;
  --green: #00ff88;
  --purple: #a000ff;
  --text-dim: rgba(255,255,255,0.25);
  --text-secondary: rgba(255,255,255,0.55);
  --text-primary: #FFFFFF;
  --font-mono: 'Fira Code', 'Cascadia Code', 'JetBrains Mono', monospace;
  --glass-bg: rgba(255,255,255,0.02);
  --glass-blur: 8px;

  position: fixed; inset: 0;
  background: var(--void-deep);
  overflow: hidden;
  display: flex; align-items: center; justify-content: center;
}

/* ========== SVG 粒子 ========== */
.holo-svg {
  position: absolute; inset: 0; z-index: 0;
  width: 100%; height: 100%;
}
.hex-float {
  animation: hex-drift linear infinite;
}
@keyframes hex-drift {
  0%   { transform: translate(0, 0) rotate(0deg); opacity: 0.3; }
  50%  { opacity: 1; }
  100% { transform: translate(40px, -60px) rotate(180deg); opacity: 0.3; }
}

/* ========== Canvas ========== */
.particle-canvas {
  position: absolute; inset: 0; z-index: 1; pointer-events: none;
}

/* ========== 登录卡片 ========== */
.login-card {
  position: relative; z-index: 10;
  width: 380px; padding: 0;
  background: rgba(255, 255, 255, 0.02);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(0, 242, 255, 0.3);
  border-radius: 16px;
  transition: all 0.7s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}
.login-card::before {
  content: '';
  position: absolute; inset: -1px; border-radius: 16px;
  padding: 1px;
  background: linear-gradient(135deg,
    rgba(0,242,255,0.4) 0%, rgba(0,242,255,0.05) 40%,
    transparent 50%, rgba(160,0,255,0.2) 90%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude; -webkit-mask-composite: xor;
  pointer-events: none;
  animation: card-edge 3s ease-in-out infinite;
}
@keyframes card-edge {
  0%, 100% { opacity: 0.5; }
  50%      { opacity: 1; }
}
.card-dim {
  opacity: 0.35; pointer-events: none;
}
.card-vanish {
  opacity: 0; transform: scale(0.85); filter: blur(8px);
}

/* 卡片头部 */
.card-header {
  text-align: center;
  padding: 36px 28px 24px;
}
.hex-logo {
  font-size: 32px; color: var(--cyan);
  text-shadow: 0 0 30px rgba(0,242,255,0.5);
  animation: hex-rotate 10s linear infinite;
}
@keyframes hex-rotate { 100% { transform: rotate(360deg); } }
.brand-name {
  font-family: var(--font-mono);
  font-size: 20px; font-weight: bold;
  letter-spacing: 5px;
  color: var(--cyan); margin-top: 6px;
  text-shadow: 0 0 18px rgba(0,242,255,0.45);
}
.brand-sub {
  font-size: 10px; color: var(--text-dim);
  letter-spacing: 3px; margin-top: 6px;
  font-family: var(--font-mono);
}

/* ========== 解密覆盖层 ========== */
.decrypt-overlay {
  padding: 0 28px 28px;
  min-height: 160px;
  display: flex; flex-direction: column;
  justify-content: center;
}
.decrypt-line {
  font-family: var(--font-mono);
  font-size: 12px;
  color: rgba(0,242,255,0.75);
  line-height: 2;
  animation: line-in 0.25s ease-out;
}
.decrypt-ok {
  color: var(--green);
  text-shadow: 0 0 10px rgba(0,255,136,0.3);
}
@keyframes line-in {
  from { opacity: 0; transform: translateX(-10px); }
  to   { opacity: 1; transform: translateX(0); }
}
.decrypt-prefix { color: rgba(0,242,255,0.4); margin-right: 4px; }
.decrypt-cursor {
  display: inline-block; color: var(--cyan);
  animation: cursor-blink 0.8s infinite;
  font-family: var(--font-mono); font-size: 12px; margin-top: 4px;
}
@keyframes cursor-blink {
  0%, 100% { opacity: 1; }
  50%      { opacity: 0; }
}

/* ========== 表单区域 ========== */
.form-area {
  padding: 0 28px 8px;
  display: flex; flex-direction: column; gap: 14px;
}
:deep(.login-input .el-input__wrapper) {
  background: rgba(255,255,255,0.03) !important;
  border: 1px solid rgba(0,242,255,0.15) !important;
  border-radius: 10px !important;
  box-shadow: none !important;
  transition: all 0.3s !important;
}
:deep(.login-input .el-input__wrapper:hover) {
  border-color: rgba(0,242,255,0.3) !important;
}
:deep(.login-input .el-input__inner) {
  color: #FFFFFF !important;
  font-family: var(--font-mono); font-size: 13px;
}
:deep(.login-input .el-input__inner::placeholder) {
  color: var(--text-dim) !important;
  font-family: var(--font-mono); font-size: 11px;
}

/* 登录按钮 */
.login-btn {
  width: 100%; height: 46px;
  margin-top: 4px;
  background: linear-gradient(135deg, rgba(0,242,255,0.22), rgba(160,0,255,0.22));
  border: 1px solid rgba(0,242,255,0.35);
  border-radius: 10px;
  color: var(--cyan);
  font-family: var(--font-mono);
  font-size: 14px; letter-spacing: 2px;
  cursor: pointer;
  transition: all 0.35s;
  position: relative; overflow: hidden;
}
.login-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, rgba(0,242,255,0.3), rgba(160,0,255,0.3));
  border-color: rgba(0,242,255,0.55);
  box-shadow: 0 0 40px rgba(0,242,255,0.2);
}
.login-btn:disabled {
  opacity: 0.6; cursor: not-allowed;
}
.btn-spinner {
  display: inline-block;
  animation: btn-spin 1s linear infinite;
  font-size: 18px;
}
@keyframes btn-spin { 100% { transform: rotate(360deg); } }

/* ========== 底部链接 ========== */
.card-footer {
  display: flex; justify-content: space-between; align-items: center;
  padding: 16px 28px 24px;
}
.card-footer a {
  font-size: 10px; color: var(--text-dim);
  text-decoration: none;
  font-family: var(--font-mono);
  letter-spacing: 1px;
  transition: color 0.3s;
  cursor: pointer;
}
.card-footer a:hover { color: var(--cyan); }

/* ========== 全屏扫描转场 ========== */
.scan-overlay {
  position: fixed; inset: 0; z-index: 100;
  pointer-events: none;
  display: flex; align-items: center; justify-content: center;
}
.scan-ring {
  position: absolute;
  width: 20px; height: 20px;
  border-radius: 50%;
  border: 2px solid rgba(0,242,255,0.7);
  box-shadow: 0 0 20px rgba(0,242,255,0.5);
  animation: scan-expand 1.1s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
}
@keyframes scan-expand {
  0%   { width: 20px; height: 20px;
         box-shadow: 0 0 20px rgba(0,242,255,0.6), 0 0 80px rgba(0,242,255,0.2); }
  60%  { box-shadow: 0 0 80px rgba(0,242,255,0.3), 0 0 200px rgba(160,0,255,0.15); }
  100% { width: 250vmax; height: 250vmax;
         box-shadow: 0 0 0 rgba(0,242,255,0), 0 0 0 rgba(160,0,255,0); }
}
.scan-line-h {
  position: absolute; left: 0; right: 0; height: 2px;
  background: linear-gradient(90deg,
    transparent, rgba(0,242,255,0.4) 20%,
    rgba(0,242,255,0.8) 50%, rgba(0,242,255,0.4) 80%, transparent);
  animation: scan-sweep 1.1s linear;
  box-shadow: 0 0 30px rgba(0,242,255,0.3);
}
@keyframes scan-sweep {
  0%   { top: 40%; opacity: 1; }
  50%  { opacity: 1; }
  100% { top: 60%; opacity: 0; }
}

/* 转场期间效果 */
.scan-phase .particle-canvas {
  animation: particles-warp 0.8s ease-in forwards;
}
.scan-phase .holo-svg {
  animation: particles-warp 0.8s ease-in forwards;
}
@keyframes particles-warp {
  to { opacity: 0; transform: scale(1.3); filter: blur(8px); }
}
</style>
