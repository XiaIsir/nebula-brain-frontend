<script setup>
import { computed } from 'vue'

const props = defineProps({
  percent: { type: Number, default: 0 },   // 0~100
  label:   { type: String, default: '' },
  active:  { type: Boolean, default: false }
})

const height = computed(() => Math.min(100, Math.max(0, props.percent)) + '%')
const barColor = computed(() => {
  if (props.percent >= 90) return '#00ff88'
  if (props.percent >= 50) return '#00f2ff'
  if (props.percent > 0)  return '#a000ff'
  return 'rgba(0,242,255,0.1)'
})
</script>

<template>
  <div class="energy-bar-wrapper">
    <div class="energy-track">
      <div class="energy-fill" :class="{ active }"
           :style="{ height, background: barColor,
                    boxShadow: active ? `0 0 16px ${barColor}` : 'none' }">
        <!-- 内部流动纹 -->
        <div class="energy-flow"></div>
      </div>
    </div>
    <div class="energy-label">{{ percent }}%</div>
    <div v-if="label" class="energy-sub">{{ label }}</div>
  </div>
</template>

<style scoped>
.energy-bar-wrapper {
  display: flex; flex-direction: column; align-items: center;
  gap: 4px; width: 40px;
}
.energy-track {
  width: 8px; height: 120px;
  background: rgba(1,10,26,0.6);
  border: 1px solid rgba(0,242,255,0.1);
  border-radius: 4px;
  overflow: hidden;
  position: relative;
}
.energy-fill {
  width: 100%;
  border-radius: 4px;
  transition: height 0.4s cubic-bezier(0.4, 0, 0.2, 1),
              box-shadow 0.4s ease;
  position: absolute; bottom: 0;
}
.energy-fill.active {
  animation: energy-glow 1.5s ease-in-out infinite;
}
@keyframes energy-glow {
  0%, 100% { opacity: 0.8; }
  50%      { opacity: 1; }
}
.energy-flow {
  position: absolute; inset: 0;
  background: linear-gradient(0deg,
    transparent 0%, rgba(255,255,255,0.1) 40%, transparent 100%);
  animation: flow-up 2s linear infinite;
}
@keyframes flow-up {
  0% { transform: translateY(100%); }
  100% { transform: translateY(-100%); }
}
.energy-label {
  font-family: var(--font-mono);
  font-size: 10px; color: var(--cyan);
  font-weight: bold;
}
.energy-sub {
  font-size: 9px; color: var(--text-dim);
  max-width: 60px; text-align: center;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
</style>
