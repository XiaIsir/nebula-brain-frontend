<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { generateQuiz, checkQuizAnswer } from '@/api/brain'
import '@/assets/nebula-theme.css'

const router = useRouter()
const quiz = ref(null)
const quizLoading = ref(false)
const quizSelected = ref('')
const quizResult = ref(null)
const quizChecking = ref(false)
const burstRing = ref(false)

const goBack = () => router.push('/brain')

const handleGenerateQuiz = async () => {
  quizLoading.value = true; quizSelected.value = ''; quizResult.value = null
  try {
    const res = await generateQuiz()
    if (res.code === 1) quiz.value = res.data
  } catch {}
  quizLoading.value = false
}

const handleSelectOption = async (letter) => {
  if (quizSelected.value || quizChecking.value) return
  quizSelected.value = letter; quizChecking.value = true
  try {
    const res = await checkQuizAnswer(letter)
    if (res.code === 1) {
      quizResult.value = res.data
      if (res.data.correct) {
        burstRing.value = true
        setTimeout(() => { burstRing.value = false }, 1200)
      }
    }
  } catch {
    quizResult.value = { correct: false, aiReview: '批改接口异常' }
  }
  quizChecking.value = false
}

const optionState = (letter) => {
  if (!quizSelected.value) return ''
  if (letter === quizResult.value?.correctAnswer) return 'correct'
  if (letter === quizSelected.value && !quizResult.value?.correct) return 'wrong'
  return 'dimmed'
}

// 自动加载首题
handleGenerateQuiz()
</script>

<template>
  <div class="quantum-bg quiz-fullscreen">
    <!-- 扫描脉冲环 -->
    <div v-if="burstRing" class="scan-burst-ring"></div>

    <!-- 返回按钮 -->
    <button class="back-btn" @click="goBack">
      <span class="back-arrow">◂</span> 返回大脑
    </button>

    <!-- 标题 -->
    <header class="quiz-header">
      <span class="quiz-title-icon">🎯</span>
      <span class="quiz-title">每日一练</span>
      <span class="quiz-subtitle">全息测验舱</span>
    </header>

    <!-- 加载/空状态 -->
    <div v-if="!quiz && quizLoading" class="quiz-loading">
      <span class="loading-hex">⬡</span>
      <span>AI 正在从知识库抽取题目...</span>
    </div>

    <!-- 题目卡片 -->
    <div v-if="quiz" class="quiz-card">
      <div class="quiz-knowledge">{{ quiz.knowledgePoint }}</div>
      <h2 class="quiz-question">{{ quiz.question }}</h2>

      <div class="quiz-options">
        <div
          v-for="opt in quiz.options" :key="opt[0]"
          class="quiz-opt"
          :class="optionState(opt[0])"
          @click="handleSelectOption(opt[0])"
        >
          <span class="opt-letter">{{ opt[0] }}</span>
          <span class="opt-text">{{ opt.slice(2).trim() }}</span>
        </div>
      </div>

      <!-- 批改中 -->
      <div v-if="quizChecking" class="quiz-checking">
        <span class="checking-dot">⬡</span> AI 批改中...
      </div>

      <!-- 结果反馈 -->
      <div v-if="quizResult && !quizChecking" class="quiz-feedback"
           :class="quizResult.correct ? 'feedback-correct' : 'feedback-wrong'">
        <div class="feedback-verdict">
          {{ quizResult.correct ? '✅ 回答正确' : '❌ 回答错误' }}
        </div>
        <div class="feedback-review">{{ quizResult.aiReview }}</div>
        <div class="feedback-explain">{{ quizResult.explanation }}</div>
        <button class="next-btn" @click="handleGenerateQuiz">
          🎲 下一题
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.quiz-fullscreen {
  position: fixed; inset: 0;
  display: flex; flex-direction: column;
  align-items: center; justify-content: flex-start;
  padding: 60px 24px 40px;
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

/* 标题 */
.quiz-header {
  display: flex; align-items: center; gap: 10px;
  margin-bottom: 40px;
}
.quiz-title-icon { font-size: 28px; }
.quiz-title {
  font-family: var(--font-mono);
  font-size: 24px; font-weight: bold;
  color: var(--cyan);
  text-shadow: 0 0 20px rgba(0,242,255,0.4);
}
.quiz-subtitle {
  font-size: 11px; color: var(--text-dim);
  font-family: var(--font-mono);
  letter-spacing: 2px;
  padding: 2px 10px;
  border: 1px solid rgba(0,242,255,0.1);
  border-radius: 10px;
  margin-left: 8px;
}

/* 加载 */
.quiz-loading {
  display: flex; flex-direction: column; align-items: center; gap: 12px;
  color: var(--text-dim); font-family: var(--font-mono); font-size: 14px;
  margin-top: 60px;
}
.loading-hex {
  font-size: 36px; color: var(--cyan);
  animation: hex-spin 4s linear infinite;
}
@keyframes hex-spin { 100% { transform: rotate(360deg); } }

/* 题目卡片 */
.quiz-card {
  width: 100%; max-width: 640px;
  background: rgba(1,10,26,0.45);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(0,242,255,0.12);
  border-radius: 18px;
  padding: 36px 40px;
  position: relative;
}
.quiz-card::after {
  content: '';
  position: absolute; inset: -1px; border-radius: 18px;
  padding: 1px;
  background: linear-gradient(135deg, rgba(0,242,255,0.1), transparent 50%, rgba(160,0,255,0.1));
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude; -webkit-mask-composite: xor;
  pointer-events: none;
  animation: neon-breathe 3s ease-in-out infinite;
}
@keyframes neon-breathe {
  0%, 100% { opacity: 0.4; }
  50%      { opacity: 1; }
}

.quiz-knowledge {
  font-size: 10px; color: var(--purple);
  font-family: var(--font-mono);
  margin-bottom: 10px;
}
.quiz-question {
  font-size: 18px; color: #FFFFFF;
  line-height: 1.6; margin: 0 0 28px;
  font-weight: 600;
}

/* 选项 */
.quiz-options {
  display: flex; flex-direction: column; gap: 10px;
}
.quiz-opt {
  display: flex; align-items: flex-start; gap: 12px;
  padding: 14px 18px;
  border-radius: 12px;
  border: 1px solid rgba(0,242,255,0.1);
  background: rgba(1,10,26,0.4);
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.quiz-opt:not(.correct):not(.wrong):not(.dimmed):hover {
  border-color: var(--cyan);
  background: rgba(0,242,255,0.08);
  box-shadow: 0 0 30px rgba(0,242,255,0.35), inset 0 0 14px rgba(0,242,255,0.06);
  transform: translateX(6px);
}
.quiz-opt.correct {
  border-color: rgba(0,255,136,0.5);
  background: rgba(0,255,136,0.06);
  cursor: default;
}
.quiz-opt.wrong {
  border-color: rgba(255,70,70,0.5);
  background: rgba(255,70,70,0.06);
  cursor: default;
}
.quiz-opt.dimmed {
  opacity: 0.3; cursor: default;
}

.opt-letter {
  font-family: var(--font-mono);
  font-weight: bold; font-size: 15px;
  color: var(--cyan);
  width: 24px; flex-shrink: 0;
}
.opt-text {
  font-size: 13px; color: #FFFFFF;
  line-height: 1.5;
}

/* 批改中 */
.quiz-checking {
  text-align: center; padding: 24px 0;
  font-size: 13px; color: var(--cyan);
  font-family: var(--font-mono);
  display: flex; align-items: center; justify-content: center; gap: 8px;
}
.checking-dot { font-size: 18px; animation: hex-spin 2s linear infinite; }

/* 反馈 */
.quiz-feedback {
  margin-top: 24px; padding: 20px;
  border-radius: 14px;
  animation: feedback-in 0.4s ease-out;
}
@keyframes feedback-in {
  0%   { opacity: 0; transform: translateY(10px); }
  100% { opacity: 1; transform: translateY(0); }
}
.feedback-correct {
  background: rgba(0,255,136,0.05);
  border: 1px solid rgba(0,255,136,0.2);
}
.feedback-wrong {
  background: rgba(255,70,70,0.05);
  border: 1px solid rgba(255,70,70,0.2);
}
.feedback-verdict {
  font-size: 18px; font-weight: bold; margin-bottom: 10px;
}
.feedback-correct .feedback-verdict { color: var(--green); }
.feedback-wrong .feedback-verdict { color: #ff4646; }
.feedback-review {
  font-size: 13px; color: var(--text-secondary); line-height: 1.6; margin-bottom: 10px;
}
.feedback-explain {
  font-size: 11px; color: var(--text-dim);
  border-top: 1px solid rgba(255,255,255,0.04);
  padding-top: 10px; margin-bottom: 12px;
}

.next-btn {
  padding: 8px 24px;
  border-radius: 20px;
  border: 1px solid rgba(0,242,255,0.25);
  background: rgba(0,242,255,0.06);
  color: var(--cyan);
  font-family: var(--font-mono);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.3s;
}
.next-btn:hover {
  background: rgba(0,242,255,0.12);
  box-shadow: 0 0 20px rgba(0,242,255,0.3);
}

/* 扫描脉冲 */
.scan-burst-ring {
  position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
  width: 20px; height: 20px; border-radius: 50%;
  background: transparent;
  border: 2px solid rgba(0,255,136,0.6);
  box-shadow: 0 0 0 0 rgba(0,255,136,0.4);
  animation: scan-expand 1.2s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
  pointer-events: none; z-index: 100;
}
@keyframes scan-expand {
  0%   { width: 20px; height: 20px; opacity: 1;
         box-shadow: 0 0 0 0 rgba(0,255,136,0.5); }
  100% { width: 200vmax; height: 200vmax; opacity: 0;
         box-shadow: 0 0 0 100vmax rgba(0,255,136,0); }
}
</style>
