<script setup>
import { ref, onMounted } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

const loginName = ref('')
const router = useRouter()

onMounted(() => {
  const loginUser = JSON.parse(localStorage.getItem('loginUser') || '{}')
  if (loginUser && loginUser.name) {
    loginName.value = loginUser.name
  }
})

const handlePassword = () => {
  ElMessage.info('[TERMINAL_BLOCKED] 密码修改模块未接入量子虚空。')
}

const handleLogout = () => {
  ElMessageBox.confirm(
    '确认断开神经链路连接？',
    '终端退出确认',
    {
      confirmButtonText: '[TERMINAL_EXIT]',
      cancelButtonText: '[CANCEL]',
      type: 'warning',
      buttonSize: 'small'
    }
  ).then(() => {
    ElMessage.success('神经链路已断开。')
    localStorage.removeItem('loginUser')
    router.push('/login')
  }).catch(() => {
    ElMessage.info('[CANCEL] 操作已取消。')
  })
}
</script>

<template>
  <div class="terminal-user">
    <div class="user-avatar-ring">
      <svg class="ring-svg" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="17" fill="none" stroke="rgba(0,242,255,0.25)" stroke-width="1.5" />
        <circle cx="20" cy="20" r="17" fill="none" class="ring-arc" stroke="#00f2ff" stroke-width="1.5" stroke-dasharray="80 27" stroke-linecap="round" />
      </svg>
      <el-avatar :size="28" class="user-avatar">{{ loginName.charAt(0) }}</el-avatar>
    </div>
    <span class="user-name">{{ loginName }}</span>
    <div class="terminal-actions">
      <a href="javascript:;" class="terminal-link disabled" @click="handlePassword">
        <el-icon style="font-size:12px"><EditPen /></el-icon>
        修改密码
        <span class="terminal-suffix">[BLOCKED]</span>
      </a>
      <span class="terminal-sep">|</span>
      <a href="javascript:;" class="terminal-link" @click="handleLogout">
        <el-icon style="font-size:12px"><SwitchButton /></el-icon>
        退出登录
        <span class="terminal-suffix">[TERMINAL_EXIT]</span>
      </a>
    </div>
  </div>
</template>

<style scoped>
.terminal-user {
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: var(--font-mono);
  font-size: 12px;
}

.user-avatar-ring {
  position: relative;
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ring-svg {
  position: absolute;
  inset: 0;
  animation: ring-rotate 3s linear infinite;
}

@keyframes ring-rotate {
  to { transform: rotate(360deg); }
}

.user-avatar {
  background: rgba(0, 242, 255, 0.1) !important;
  border: 1px solid rgba(0, 242, 255, 0.2);
  color: #00f2ff !important;
  font-family: var(--font-mono);
  font-size: 12px !important;
  font-weight: bold;
}

.user-name {
  color: #7b8ca8;
  letter-spacing: 1px;
  padding-right: 12px;
  border-right: 1px solid rgba(0, 242, 255, 0.15);
}

.terminal-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.terminal-sep {
  color: rgba(0, 242, 255, 0.2);
  font-size: 11px;
}

.terminal-link {
  color: #3a4560;
  text-decoration: none;
  font-size: 11px;
  letter-spacing: 1px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  transition: color 0.25s;
}

.terminal-link:hover {
  color: #00f2ff;
  text-shadow: 0 0 8px rgba(0, 242, 255, 0.3);
}

.terminal-link.disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.terminal-link.disabled:hover {
  color: #3a4560;
  text-shadow: none;
}

.terminal-suffix {
  font-size: 9px;
  color: #3a4560;
  opacity: 0.6;
  margin-left: 2px;
}
</style>
