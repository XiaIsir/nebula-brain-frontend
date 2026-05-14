<script setup>
import { ref, watch, onBeforeUnmount } from 'vue'

const props = defineProps({
  to: { type: Number, default: 0 },
  duration: { type: Number, default: 1000 }
})

const display = ref(props.to)
let animId = null

watch(() => props.to, (val) => {
  animate(val)
})

const animate = (target) => {
  if (animId) cancelAnimationFrame(animId)
  const from = display.value
  const start = performance.now()

  const step = (now) => {
    const elapsed = now - start
    const progress = Math.min(elapsed / props.duration, 1)
    // ease-out
    const eased = 1 - Math.pow(1 - progress, 3)
    display.value = Math.round(from + (target - from) * eased)
    if (progress < 1) {
      animId = requestAnimationFrame(step)
    }
  }
  animId = requestAnimationFrame(step)
}

onBeforeUnmount(() => { if (animId) cancelAnimationFrame(animId) })
</script>

<template>
  <span>{{ display }}</span>
</template>
