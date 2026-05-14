<script setup>
import { ref, onMounted } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import { useRouter, useRoute } from 'vue-router'
import TerminalUser from '@/components/TerminalUser.vue'

const loginName = ref('')
const router = useRouter()
const route = useRoute()

onMounted(() => {
  const loginUser = JSON.parse(localStorage.getItem('loginUser'))
  if (loginUser && loginUser.name) {
    loginName.value = loginUser.name
  }
})

const logout = () => {
  ElMessageBox.confirm(
    '您确认退出登录吗?', '提示',
    { confirmButtonText: '确认', cancelButtonText: '取消', type: 'warning' }
  ).then(async () => {
    ElMessage.success('退出成功')
    localStorage.removeItem('loginUser')
    router.push('/login')
  }).catch(() => {
    ElMessage.info('您已取消退出')
  })
}
</script>

<template>
  <div class="common-layout nebula-container">
    <el-container class="layout-root">
      <!-- Header 区域 -->
      <el-header class="header">
        <span class="header-title">NEBULA · 智控中枢系统</span>
        <TerminalUser />
      </el-header>

      <el-container class="body-container">
        <!-- 左侧菜单 -->
        <el-aside width="200px" class="aside nebula-scope">
          <el-menu :default-active="route.path" router>
            <el-menu-item index="/index">
              <el-icon><Promotion /></el-icon> 首页
            </el-menu-item>

            <el-sub-menu index="/manage">
              <template #title>
                <el-icon><Menu /></el-icon> 班级学员管理
              </template>
              <el-menu-item index="/clazz">
                <el-icon><HomeFilled /></el-icon>班级管理
              </el-menu-item>
              <el-menu-item index="/stu">
                <el-icon><UserFilled /></el-icon>学员管理
              </el-menu-item>
            </el-sub-menu>

            <el-sub-menu index="/system">
              <template #title>
                <el-icon><Tools /></el-icon>系统信息管理
              </template>
              <el-menu-item index="/dept">
                <el-icon><HelpFilled /></el-icon>部门管理
              </el-menu-item>
              <el-menu-item index="/emp">
                <el-icon><Avatar /></el-icon>员工管理
              </el-menu-item>
            </el-sub-menu>

            <el-sub-menu index="/report">
              <template #title>
                <el-icon><Histogram /></el-icon>数据统计管理
              </template>
              <el-menu-item index="/empReport">
                <el-icon><InfoFilled /></el-icon>员工信息统计
              </el-menu-item>
              <el-menu-item index="/stuReport">
                <el-icon><Share /></el-icon>学员信息统计
              </el-menu-item>
              <el-menu-item index="/log">
                <el-icon><Document /></el-icon>日志信息统计
              </el-menu-item>
              <el-menu-item index="/entryReport">
                <el-icon><TrendCharts /></el-icon>入职数据大屏
              </el-menu-item>
            </el-sub-menu>

            <el-sub-menu index="/ai">
              <template #title>
                <el-icon><ChatDotRound /></el-icon>AI智能助手
              </template>
              <el-menu-item index="/ai/chat">
                <el-icon><Comment /></el-icon>智能问答
              </el-menu-item>
            </el-sub-menu>

            <el-menu-item index="/brain">
              <el-icon><Opportunity /></el-icon>数字大脑
            </el-menu-item>
          </el-menu>
        </el-aside>

        <el-main class="main-area">
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<style scoped>
/* === 容器 === */
.nebula-container,
.layout-root {
  height: 100vh;
  overflow: hidden;
  background: #00040f;
}

/* === Header === */
.header {
  height: 60px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  background: transparent;
  border-bottom: 1px solid rgba(0, 242, 255, 0.3);
}

.header-title {
  color: #00f2ff;
  font-size: 20px;
  font-family: 'Fira Code', 'Cascadia Code', 'Consolas', monospace;
  letter-spacing: 4px;
  text-shadow: 0 0 18px rgba(0, 242, 255, 0.45), 0 0 40px rgba(0, 242, 255, 0.12);
  font-weight: 700;
  margin-right: auto;
}

/* === Body === */
.body-container {
  height: calc(100vh - 60px);
}

/* === Sidebar === */
.aside {
  background: rgba(5, 5, 10, 0.8);
  backdrop-filter: blur(15px);
  -webkit-backdrop-filter: blur(15px);
  border-right: 1px solid rgba(0, 242, 255, 0.08);
  height: 100%;
  overflow-y: auto;
  /* GPU 合成层 —— 与右侧内容区彻底解耦渲染 */
  transform: translate3d(0, 0, 0);
  will-change: transform;
  contain: layout style paint;
}

/* === Menu 覆盖（即时高亮，禁用渐变闪烁） === */
.nebula-scope :deep(.el-menu-item),
.nebula-scope :deep(.el-sub-menu__title) {
  font-family: 'Fira Code', 'Cascadia Code', 'Consolas', monospace;
  font-size: 13px;
  letter-spacing: 1px;
  color: #7b8ca8 !important;
  margin: 2px 8px;
  border-radius: 8px;
  height: 42px;
  line-height: 42px;
  /* 仅颜色瞬切，不禁用 background/border 的过渡 */
  transition: color 0.1s ease, text-shadow 0.1s ease;
  overflow: hidden;
}

.nebula-scope :deep(.el-menu-item:hover),
.nebula-scope :deep(.el-sub-menu__title:hover) {
  color: #00f2ff !important;
  background: rgba(0, 242, 255, 0.08) !important;
}

.nebula-scope :deep(.el-menu-item.is-active) {
  color: #00f2ff !important;
  background: rgba(0, 242, 255, 0.12) !important;
  box-shadow: 0 0 16px rgba(0, 242, 255, 0.15);
  position: relative;
}

.nebula-scope :deep(.el-menu-item.is-active)::before {
  content: '';
  position: absolute;
  left: 0;
  top: 4px;
  bottom: 4px;
  width: 3px;
  background: #00f2ff;
  box-shadow: 0 0 10px #00f2ff;
  border-radius: 0 2px 2px 0;
}

.nebula-scope :deep(.el-sub-menu__title .el-sub-menu__icon-arrow) {
  color: #3a4560 !important;
}

.nebula-scope :deep(.el-menu-item .el-icon),
.nebula-scope :deep(.el-sub-menu__title .el-icon) {
  color: inherit !important;
}

/* === Main area === */
.main-area {
  background: #0a0a0f;
  padding: 20px 24px;
  overflow-y: auto;
  color: #c0c8d8;
}

/* 主区域内的标题 */
.main-area :deep(h1) {
  color: #00f2ff;
  font-size: 18px;
  letter-spacing: 2px;
  margin-bottom: 16px;
  font-family: 'Fira Code', 'Cascadia Code', monospace;
}

/* ============================================================
   主区域 Element Plus 二次覆盖 (利用 :deep 提高特异性)
   ============================================================ */

/* 表格 */
.main-area :deep(.el-table)                                      { background: rgba(10,10,15,0.80) !important; }
.main-area :deep(.el-table__body-wrapper)                        { background: transparent !important; }
.main-area :deep(.el-table__body)                                { background: transparent !important; }
.main-area :deep(.el-table__inner-wrapper)                       { background: transparent !important; }
.main-area :deep(.el-table__empty-block)                         { background: transparent !important; }
.main-area :deep(.el-table__empty-text)                          { color: #7b8ca8 !important; }
.main-area :deep(.el-table tr)                                   { background: transparent !important; }
.main-area :deep(.el-table td.el-table__cell)                    { background: transparent !important; color: #c0c8d8 !important; }
.main-area :deep(.el-table th.el-table__cell)                    { background: rgba(0,242,255,0.06) !important; color: #00f2ff !important; }
.main-area :deep(.el-table--striped .el-table__body tr.el-table__row--striped td.el-table__cell) { background: rgba(0,242,255,0.03) !important; }
.main-area :deep(.el-table .cell)                                { color: inherit !important; }

/* 分页 */
.main-area :deep(.el-pagination button)                           { background: transparent !important; color: #7b8ca8 !important; }
.main-area :deep(.el-pager li)                                   { background: transparent !important; color: #7b8ca8 !important; }
.main-area :deep(.el-pager li.is-active)                         { background: rgba(0,242,255,0.15) !important; color: #00f2ff !important; }

/* 表单 */
.main-area :deep(.el-form-item__label)                           { color: #c0c8d8 !important; }
.main-area :deep(.el-input__wrapper)                             { background: rgba(10,10,15,0.55) !important; border-color: rgba(0,242,255,0.12) !important; box-shadow: none !important; }
.main-area :deep(.el-input__inner)                               { color: #e0e8f0 !important; }
.main-area :deep(.el-select .el-input__wrapper)                  { background: rgba(10,10,15,0.55) !important; }

/* 按钮 */
.main-area :deep(.el-button--default)                            { background: rgba(10,10,15,0.55) !important; border-color: rgba(0,242,255,0.15) !important; color: #c0c8d8 !important; }
.main-area :deep(.el-button--default:hover)                      { border-color: #00f2ff !important; color: #00f2ff !important; background: rgba(0,242,255,0.06) !important; }

/* 卡片（入职大屏等） */
.main-area :deep(.el-card)                                       { background: rgba(10,10,15,0.65) !important; border-color: rgba(0,242,255,0.08) !important; }
.main-area :deep(.el-card__header)                               { color: #00f2ff !important; border-bottom-color: rgba(0,242,255,0.08) !important; }
.main-area :deep(.el-card__body)                                 { color: #c0c8d8 !important; }
</style>
