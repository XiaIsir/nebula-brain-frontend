import request from '@/utils/request'

/** 热点流 */
export const getHotspotStream = () => request.get('/brain/hotspot')

/** 手动触发热点生成 */
export const triggerHotspot = () => request.get('/brain/hotspot/trigger')

/** 知识统计 */
export const getBrainStats = () => request.get('/brain/stats')

/** AI 对话（非流式） */
export const brainChat = (question) => request.post('/brain/chat', { question })

/** AI 流式对话 (SSE) — 返回 ReadableStream，由调用方处理 */
export const brainChatStream = (question) => {
  const token = JSON.parse(localStorage.getItem('loginUser') || '{}')?.token || ''
  return fetch('/api/brain/chat/stream', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'token': token
    },
    body: JSON.stringify({ question })
  })
}

/** 热点转学习任务 */
export const convertToTask = (title) => request.post('/brain/task/convert', { title })

/** 上传知识文件 */
export const uploadKnowledge = (file) => {
  const formData = new FormData()
  formData.append('file', file)
  const token = JSON.parse(localStorage.getItem('loginUser') || '{}')?.token || ''
  return request.post('/brain/knowledge/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data', 'token': token }
  })
}

/** 每日一练：生成题目 */
export const generateQuiz = () => request.get('/brain/quiz/generate')

/** 每日一练：提交答案 */
export const checkQuizAnswer = (answer) => request.post('/brain/quiz/check', { answer })

/** 知识图谱数据 */
export const getKnowledgeGraph = () => request.get('/brain/knowledge/graph')

/** 批量吞噬：多文件上传 */
export const uploadBatch = (files) => {
  const formData = new FormData()
  for (const f of files) formData.append('files', f)
  const token = JSON.parse(localStorage.getItem('loginUser') || '{}')?.token || ''
  return request.post('/brain/knowledge/upload-batch', formData, {
    headers: { 'Content-Type': 'multipart/form-data', 'token': token }
  })
}
