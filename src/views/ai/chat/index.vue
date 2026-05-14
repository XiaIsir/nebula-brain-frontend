<script setup>
import { ref, nextTick, onMounted } from 'vue'
import { chatStreamApi } from '@/api/ai'

const messages = ref([
  {
    role: 'assistant',
    content: '你好，我是Tlias智能助手。你可以用自然语言问我任何关于员工、部门、薪资、岗位统计的问题。例如：\n\n- "最近入职的三个人是谁"\n- "讲师和班主任各有多少人"\n- "学工主管的男女比例"'
  }
])

const inputText = ref('')
const streaming = ref(false)
const chatBodyRef = ref(null)

const send = async () => {
  const text = inputText.value.trim()
  if (!text || streaming.value) return

  inputText.value = ''

  messages.value.push({ role: 'user', content: text })
  messages.value.push({ role: 'assistant', content: '' })
  const aiMsg = messages.value[messages.value.length - 1]

  await nextTick()
  scrollToBottom()

  streaming.value = true

  await chatStreamApi(text, {
    onChunk(chunk) {
      aiMsg.content += chunk
      nextTick(() => scrollToBottom())
    },
    onDone() {
      streaming.value = false
      nextTick(() => scrollToBottom())
    },
    onError(err) {
      if (!aiMsg.content) {
        aiMsg.content = '抱歉，请求失败，请稍后再试。'
      }
      streaming.value = false
      console.error(err)
    }
  })
}

const onKeydown = (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    send()
  }
}

const scrollToBottom = () => {
  const el = chatBodyRef.value
  if (el) {
    el.scrollTop = el.scrollHeight
  }
}

const formatContent = (text) => {
  if (!text) return ''
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/(?:^|\n)- (.*?)(?=\n|$)/g, '\n<li>$1</li>')
    .replace(/(<li>.*?<\/li>)/gs, (match) => '<ul>' + match + '</ul>')
    .replace(/\n/g, '<br/>')
}

onMounted(() => scrollToBottom())
</script>

<template>
  <div class="chat-container">
    <h2 style="margin-bottom:16px; color:#00f2ff; font-size:18px; letter-spacing:2px;">
      ⬡ 智能问答
    </h2>

    <div class="chat-body" ref="chatBodyRef">
      <div
        v-for="(msg, i) in messages"
        :key="i"
        :class="['msg-row', msg.role]"
      >
        <div class="msg-avatar">
          <el-avatar v-if="msg.role === 'assistant'" :size="36" style="background: rgba(0,242,255,0.15); color: #00f2ff;">
            <el-icon><ChatDotRound /></el-icon>
          </el-avatar>
          <el-avatar v-else :size="36" style="background: rgba(0,255,136,0.15); color: #00ff88;">
            <el-icon><UserFilled /></el-icon>
          </el-avatar>
        </div>
        <div :class="['msg-bubble', msg.role]">
          <div class="msg-text" v-html="formatContent(msg.content)" />
          <span
            v-if="streaming && i === messages.length - 1 && msg.role === 'assistant'"
            class="typing-cursor"
          >▌</span>
        </div>
      </div>

      <div v-if="messages.length === 0" class="empty-hint">
        ⬡ 向AI助手提问，探索你的数据
      </div>
    </div>

    <div class="chat-footer">
      <el-input
        v-model="inputText"
        type="textarea"
        :rows="2"
        placeholder="输入你的问题，例如：月薪超过8000的员工有哪些？"
        @keydown="onKeydown"
        :disabled="streaming"
        resize="none"
      />
      <el-button
        type="primary"
        @click="send"
        :loading="streaming"
        style="margin-left:12px; height:52px;"
      >
        <el-icon><Promotion /></el-icon>&nbsp;发送
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.chat-container {
  height: calc(100vh - 140px);
  display: flex;
  flex-direction: column;
  max-width: 900px;
  margin: 0 auto;
  padding: 16px;
}

.chat-body {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: rgba(10,10,15,0.55);
  border: 1px solid rgba(0,242,255,0.10);
  border-radius: 12px;
  margin-bottom: 12px;
}

.msg-row {
  display: flex;
  gap: 10px;
  margin-bottom: 18px;
}
.msg-row.user {
  flex-direction: row-reverse;
}

.msg-avatar {
  flex-shrink: 0;
}

.msg-bubble {
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 12px;
  line-height: 1.7;
  font-size: 14px;
}
.msg-bubble.assistant {
  background: rgba(0,242,255,0.06);
  border: 1px solid rgba(0,242,255,0.12);
  color: #c0c8d8;
  border-bottom-left-radius: 4px;
}
.msg-bubble.user {
  background: linear-gradient(135deg, rgba(0,242,255,0.25), rgba(160,0,255,0.25));
  border: 1px solid rgba(0,242,255,0.20);
  color: #e0e8f0;
  border-bottom-right-radius: 4px;
}

.msg-text :deep(ul) {
  padding-left: 18px;
  margin: 4px 0;
}
.msg-text :deep(li) {
  list-style: disc;
  color: #c0c8d8;
}
.msg-text :deep(strong) {
  font-weight: 600;
  color: #00f2ff;
}

.typing-cursor {
  display: inline-block;
  color: #00f2ff;
  font-weight: bold;
  animation: blink 0.8s step-end infinite;
}
@keyframes blink {
  50% { opacity: 0; }
}

.empty-hint {
  text-align: center;
  color: #7b8ca8;
  margin-top: 120px;
  font-size: 14px;
}

.chat-footer {
  display: flex;
  align-items: flex-end;
}
</style>
