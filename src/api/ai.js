import request from '@/utils/request'
import { ElMessage } from 'element-plus'

// 非流式聊天
export const chatApi = (message) => request.post('/ai/chat', message, {
  headers: { 'Content-Type': 'text/plain' }
})

// 流式聊天
// fetch 发 POST 请求后逐块读取 SSE 流，回调 onChunk
export const chatStreamApi = async (message, { onChunk, onDone, onError }) => {
  const loginUser = JSON.parse(localStorage.getItem('loginUser') || '{}')
  const token = loginUser.token || ''

  let reader
  try {
    const response = await fetch('/api/ai/chat/stream', {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain',
        token
      },
      body: message
    })

    if (!response.ok) {
      if (response.status === 401) {
        ElMessage.error('登录已失效，请重新登录')
      }
      onError(new Error('接口异常: ' + response.status))
      return
    }

    reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) {
        buffer = buffer.trim()
        if (buffer) {
          onChunk(buffer.replace(/^data:\s?/, ''))
        }
        onDone()
        break
      }

      buffer += decoder.decode(value, { stream: true })

      // 解析 SSE: "data: 文本内容\n\n"
      let idx
      while ((idx = buffer.indexOf('\n\n')) !== -1) {
        const line = buffer.slice(0, idx).trim()
        buffer = buffer.slice(idx + 2)
        if (line.startsWith('data:')) {
          onChunk(line.slice(5).replace(/^\s?/, ''))
        }
      }
    }
  } catch (err) {
    onError(err)
  } finally {
    if (reader) {
      reader.cancel().catch(() => {})
    }
  }
}
