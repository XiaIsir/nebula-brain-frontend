import request from '@/utils/request'

// 月度入职趋势
export const getEntryDateStats = () => request.get('/report/entryDateStats')

// 各部门入职人数
export const getDeptEntryStats = () => request.get('/report/deptEntryStats')

// 岗位统计（已有）
export const getJobStats = () => request.get('/report/empJobData')

// 性别统计（已有）
export const getGenderStats = () => request.get('/report/empGenderData')
