<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import * as echarts from 'echarts'
import { getEntryDateStats, getDeptEntryStats, getJobStats, getGenderStats } from '@/api/report'

const loading = ref(true)
const chart1Ref = ref(null)  // 折线图
const chart2Ref = ref(null)  // 柱状图
let chart1 = null
let chart2 = null

// 统计卡片数据
const stats = ref({
  total: 0,
  thisMonth: 0,
  deptCount: 0,
  maleRatio: '0:0'
})

onMounted(async () => {
  await loadData()
  loading.value = false
  await nextTick()
  initCharts()
})

onBeforeUnmount(() => {
  chart1?.dispose()
  chart2?.dispose()
})

const loadData = async () => {
  const [entryRes, deptRes, jobRes, genderRes] = await Promise.all([
    getEntryDateStats(),
    getDeptEntryStats(),
    getJobStats(),
    getGenderStats()
  ])

  // 月度数据
  let months = [], counts = []
  if (entryRes.code && entryRes.data) {
    months = entryRes.data.map(r => r.month)
    counts = entryRes.data.map(r => r.count)
    // 本月入职（取当前月份）
    const now = new Date()
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    const thisMonthEntry = entryRes.data.find(r => r.month === thisMonth)
    stats.value.thisMonth = thisMonthEntry ? thisMonthEntry.count : 0
    stats.value.total = entryRes.data.reduce((s, r) => s + r.count, 0)
  }

  // 部门数据
  let deptNames = [], deptCounts = []
  if (deptRes.code && deptRes.data) {
    deptNames = deptRes.data.map(r => r.deptName)
    deptCounts = deptRes.data.map(r => r.count)
    stats.value.deptCount = deptRes.data.length
  }

  // 性别比例
  if (genderRes.code && genderRes.data) {
    const male = genderRes.data.find(r => r.genderName === '男')
    const female = genderRes.data.find(r => r.genderName === '女')
    if (male && female) {
      stats.value.maleRatio = `${male.value}:${female.value}`
    }
  }

  // 渲染图表
  renderLineChart(months, counts)
  renderBarChart(deptNames, deptCounts)
}

const initCharts = () => {
  if (chart1Ref.value) {
    chart1 = echarts.init(chart1Ref.value)
  }
  if (chart2Ref.value) {
    chart2 = echarts.init(chart2Ref.value)
  }
  // 数据已在 loadData 中获取，直接在 render 中 setOption
  // 需要重新触发一次渲染
  loadData().then(() => {
    window.addEventListener('resize', handleResize)
  })
}

const handleResize = () => {
  chart1?.resize()
  chart2?.resize()
}

const renderLineChart = (months, counts) => {
  if (!chart1) return
  chart1.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      data: months,
      boundaryGap: false,
      axisLabel: { rotate: 45, fontSize: 10 }
    },
    yAxis: {
      type: 'value',
      minInterval: 1
    },
    series: [{
      name: '入职人数',
      type: 'line',
      data: counts,
      smooth: true,
      lineStyle: { width: 3, color: '#409eff' },
      itemStyle: { color: '#409eff' },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(64,158,255,0.35)' },
          { offset: 1, color: 'rgba(64,158,255,0.05)' }
        ])
      }
    }]
  })
}

const renderBarChart = (names, counts) => {
  if (!chart2) return
  chart2.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      data: names,
      axisLabel: { rotate: 30, fontSize: 11 }
    },
    yAxis: {
      type: 'value',
      minInterval: 1
    },
    series: [{
      name: '入职人数',
      type: 'bar',
      data: counts,
      barWidth: '50%',
      itemStyle: {
        borderRadius: [4, 4, 0, 0],
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#67c23a' },
          { offset: 1, color: '#409eff' }
        ])
      }
    }]
  })
}
</script>

<template>
  <div class="dashboard">
    <h2 style="margin-bottom: 20px;">员工入职数据大屏</h2>

    <div v-if="loading" style="text-align:center;padding:80px;">
      <el-icon class="is-loading" :size="32"><Loading /></el-icon>
      <p style="margin-top:12px;color:#999;">加载中...</p>
    </div>

    <template v-else>
      <!-- 统计卡片 -->
      <el-row :gutter="20" style="margin-bottom: 20px;">
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-label">总入职人数</div>
            <div class="stat-value">{{ stats.total }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-label">本月入职</div>
            <div class="stat-value">{{ stats.thisMonth }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-label">部门数</div>
            <div class="stat-value">{{ stats.deptCount }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-label">男女比例</div>
            <div class="stat-value" style="font-size:22px;">{{ stats.maleRatio }}</div>
          </div>
        </el-col>
      </el-row>

      <!-- 图表区 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <div class="chart-card">
            <h3>月度入职趋势</h3>
            <div ref="chart1Ref" class="chart-box"></div>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="chart-card">
            <h3>各部门入职人数</h3>
            <div ref="chart2Ref" class="chart-box"></div>
          </div>
        </el-col>
      </el-row>
    </template>
  </div>
</template>

<style scoped>
.dashboard {
  padding: 0 10px;
}

.stat-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

.stat-label {
  font-size: 13px;
  color: #999;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
}

.chart-card {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  margin-bottom: 20px;
}

.chart-card h3 {
  margin: 0 0 12px 0;
  font-size: 15px;
  color: #606266;
}

.chart-box {
  width: 100%;
  height: 350px;
}
</style>
