<template>
  <Page :header="false">
    <div class="mx-auto max-w-7xl px-4 py-8">
      <!-- 1. Hero Stats Header -->
      <div class="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 class="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">工时效能洞察</h1>
          <p class="mt-2 text-gray-500 dark:text-gray-400">实时追踪和分析您的工作产出与时间分布</p>
        </div>
        <div class="flex gap-4">
           <a-tabs v-model:activeKey="activeTab" class="custom-tab-pill">
              <a-tab-pane key="personal" tab="个人视角" />
              <a-tab-pane key="dept" tab="团队视角" />
           </a-tabs>
        </div>
      </div>

      <!-- 2. Bento Grid Layout -->
      <div v-if="activeTab === 'personal'" class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <!-- Main Highlight -->
        <div class="md:col-span-2 bento-item primary-highlight">
          <div class="bento-content">
            <div class="flex justify-between items-start mb-8">
              <span class="tag-pill">核心产出</span>
              <div class="icon-circle bg-white/20 text-white"><i class="lucide-zap w-5 h-5"></i></div>
            </div>
            <div class="text-sm text-blue-100/70 mb-1">最终确认总工时</div>
            <div class="text-5xl font-black text-white leading-none">
              {{ personalSummary.totalFinalHours }} <span class="text-xl font-normal opacity-70">h</span>
            </div>
            <div class="mt-8 flex gap-4">
              <div class="flex-1 rounded-xl bg-white/10 p-4 backdrop-blur-md">
                <div class="text-xs text-white/50 mb-1">累计任务</div>
                <div class="text-xl font-bold text-white">{{ personalSummary.taskCount }}</div>
              </div>
              <div class="flex-1 rounded-xl bg-white/10 p-4 backdrop-blur-md">
                <div class="text-xs text-white/50 mb-1">平均工时</div>
                <div class="text-xl font-bold text-white">{{ personalSummary.avgHours.toFixed(1) }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Pie Chart Bento -->
        <div class="md:col-span-2 bento-item bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 shadow-sm">
          <div class="p-6 h-full flex flex-col">
            <div class="flex items-center gap-2 mb-6">
              <div class="w-1.5 h-4 bg-indigo-500 rounded-full"></div>
              <span class="font-bold text-gray-800 dark:text-gray-200">工时分布 (按项目)</span>
            </div>
            <div class="flex-1 min-h-[250px]">
              <div v-if="personalProjectData.length > 0" class="h-full">
                <EchartsUI ref="personalChartRef" />
              </div>
              <a-empty v-else class="mt-10" />
            </div>
          </div>
        </div>

        <!-- Secondary Stat 1 -->
        <div class="bento-item bg-orange-50 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/30">
          <div class="p-6">
            <div class="text-xs text-orange-600 dark:text-orange-400 font-bold uppercase tracking-wider mb-4">预估总投入</div>
            <div class="text-3xl font-bold text-orange-700 dark:text-orange-300">
              {{ personalSummary.totalEstimatedHours }} <span class="text-sm font-normal">h</span>
            </div>
            <div class="mt-4 text-xs text-orange-500/70">所有历史任务预估值总和</div>
          </div>
        </div>

        <!-- Recent Tasks List Bento -->
        <div class="md:col-span-3 bento-item bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 shadow-sm">
          <div class="p-6">
            <div class="flex items-center justify-between mb-6">
              <div class="flex items-center gap-2">
                <div class="w-1.5 h-4 bg-green-500 rounded-full"></div>
                <span class="font-bold text-gray-800 dark:text-gray-200">最近完成的任务</span>
              </div>
            </div>
            <a-table
              :columns="personalTaskColumns"
              :data-source="personalTasks.slice(0, 5)"
              :pagination="false"
              size="middle"
              :row-key="record => record.id"
              class="custom-compact-table"
            />
          </div>
        </div>
      </div>

      <!-- 3. Dept View Bento Grid -->
      <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Dept Summary High -->
        <div class="bento-item success-highlight">
           <div class="p-6 flex flex-col h-full justify-between">
             <div>
               <div class="text-white/60 text-xs font-bold uppercase mb-1">团队确认总工时</div>
               <div class="text-4xl font-black text-white">{{ summary.totalFinalHours }} h</div>
             </div>
             <div class="mt-10 flex flex-col gap-3">
                <div class="flex justify-between items-center text-sm">
                  <span class="text-white/60">团队任务总数</span>
                  <span class="text-white font-bold">{{ summary.taskCount }}</span>
                </div>
                <div class="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                  <div class="h-full bg-white rounded-full" style="width: 75%"></div>
                </div>
             </div>
           </div>
        </div>

        <!-- Rank Chart Bento -->
        <div class="md:col-span-2 bento-item bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 shadow-sm">
          <div class="p-6 h-full flex flex-col">
            <div class="flex items-center gap-2 mb-6">
              <div class="w-1.5 h-4 bg-purple-500 rounded-full"></div>
              <span class="font-bold text-gray-800 dark:text-gray-200">部门成员工时排行 (Top 10)</span>
            </div>
            <div class="flex-1 min-h-[300px]">
              <div v-if="rankList.length > 0" class="h-full">
                <EchartsUI ref="deptChartRef" />
              </div>
              <a-empty v-else class="mt-10" />
            </div>
          </div>
        </div>

        <!-- Detailed Table Bento -->
        <div class="md:col-span-3 bento-item bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 shadow-sm">
           <div class="p-6">
             <div class="flex items-center gap-2 mb-6">
                <div class="w-1.5 h-4 bg-blue-500 rounded-full"></div>
                <span class="font-bold text-gray-800 dark:text-gray-200">全员排行明细</span>
              </div>
              <a-table
                :columns="columns"
                :data-source="rankList"
                :row-key="(record) => record.userId"
                :loading="loading"
                :pagination="{ pageSize: 10 }"
                size="middle"
                class="custom-compact-table fixed-pagination-table"
              >
                <template #bodyCell="{ column, record, index }">
                  <template v-if="column.key === 'rank'">
                    <div class="flex justify-center">
                      <div :class="['rank-badge', index < 3 ? 'top' : '']">{{ index + 1 }}</div>
                    </div>
                  </template>
                  <template v-else-if="column.key === 'finalHours'">
                    <span class="font-bold text-blue-600">{{ record.finalHours }}</span>
                  </template>
                </template>
              </a-table>
           </div>
        </div>
      </div>
    </div>
  </Page>
</template>

<script lang="ts" setup>
import type { EchartsUIType } from '@vben/plugins/echarts';

import { computed, onMounted, ref, watch } from 'vue';

import { EchartsUI, useEcharts } from '@vben/plugins/echarts';
import {
  Table as ATable,
  Tabs as ATabs,
  TabPane as ATabPane,
  Empty as AEmpty,
} from 'ant-design-vue';

import { Page } from '@vben/common-ui';

import { getSimpleUserList } from '#/api/system/user';
import { getUserProfile } from '#/api/system/user/profile';
import { getTaskPage, type WorkinghourTaskApi } from '#/api/workinghour/task';

interface DeptUserStat {
  userId: number;
  userName: string;
  estimatedHours: number;
  finalHours: number;
  taskCount: number;
}

const activeTab = ref('personal');
const loading = ref(false);
const currentDeptId = ref<number>();
const currentUserId = ref<number>();
const allTasks = ref<WorkinghourTaskApi.Task[]>([]);
const userMap = ref<Record<number, string>>({});

// Charts
const personalChartRef = ref<EchartsUIType>();
const deptChartRef = ref<EchartsUIType>();
const { renderEcharts: renderPersonalChart } = useEcharts(personalChartRef);
const { renderEcharts: renderDeptChart } = useEcharts(deptChartRef);

const columns = [
  { title: '排名', key: 'rank', width: 80 },
  { title: '姓名', dataIndex: 'userName', key: 'userName' },
  { title: '任务数', dataIndex: 'taskCount', key: 'taskCount', width: 100 },
  { title: '预估工时', dataIndex: 'estimatedHours', key: 'estimatedHours', width: 120 },
  { title: '实际工时', dataIndex: 'finalHours', key: 'finalHours', width: 120 },
];

const personalTaskColumns = [
  { title: '任务标题', dataIndex: 'title', key: 'title' },
  { title: '确认工时', dataIndex: 'finalHours', key: 'finalHours', width: 100 },
  {
    title: '完成时间',
    dataIndex: 'endTime',
    key: 'endTime',
    width: 120,
    customRender: ({ record }: { record: WorkinghourTaskApi.Task }) =>
      formatDateValue(record.endTime),
  },
];

// 数据过滤逻辑
const personalTasks = computed(() => 
  allTasks.value.filter(t => t.ownerId === currentUserId.value && t.status === 2)
    .sort((a, b) => formatDateValue(b.endTime).localeCompare(formatDateValue(a.endTime)))
);

const deptTasks = computed(() =>
  allTasks.value.filter((item) => item.ownerDeptId === currentDeptId.value && item.status === 2)
);

// 个人汇总
const personalSummary = computed(() => {
  const stats = personalTasks.value.reduce(
    (acc, item) => {
      acc.taskCount += 1;
      acc.totalEstimatedHours += Number(item.estimatedHours || 0);
      acc.totalFinalHours += Number(item.finalHours || 0);
      return acc;
    },
    { taskCount: 0, totalEstimatedHours: 0, totalFinalHours: 0 },
  );
  return {
    ...stats,
    avgHours: stats.taskCount > 0 ? stats.totalFinalHours / stats.taskCount : 0
  };
});

const personalProjectData = computed(() => {
  const projectMap = new Map<number, { name: string, hours: number }>();
  personalTasks.value.forEach(t => {
    if (!t.projectId) return;
    const curr = projectMap.get(t.projectId) || { name: `项目 #${t.projectId}`, hours: 0 };
    curr.hours += Number(t.finalHours || 0);
    projectMap.set(t.projectId, curr);
  });
  return Array.from(projectMap.values()).map(p => ({ value: p.hours, name: p.name }));
});

// 部门汇总
const summary = computed(() => {
  return deptTasks.value.reduce(
    (acc, item) => {
      acc.taskCount += 1;
      acc.totalEstimatedHours += Number(item.estimatedHours || 0);
      acc.totalFinalHours += Number(item.finalHours || 0);
      return acc;
    },
    { taskCount: 0, totalEstimatedHours: 0, totalFinalHours: 0 },
  );
});

const rankList = computed(() => {
  const statMap = new Map<number, DeptUserStat>();
  for (const task of deptTasks.value) {
    const userId = task.ownerId;
    if (!userId) continue;
    
    const current = statMap.get(userId) || {
      userId,
      userName: userMap.value[userId] || String(userId),
      estimatedHours: 0,
      finalHours: 0,
      taskCount: 0,
    };
    current.taskCount += 1;
    current.estimatedHours += Number(task.estimatedHours || 0);
    current.finalHours += Number(task.finalHours || 0);
    statMap.set(userId, current);
  }
  return Array.from(statMap.values())
    .sort((a, b) => b.finalHours - a.finalHours)
    .map((item, index) => ({
      ...item,
      rank: index + 1,
      estimatedHours: Number(item.estimatedHours.toFixed(1)),
      finalHours: Number(item.finalHours.toFixed(1)),
    }));
});

function formatDateValue(value: unknown): string {
  if (value === undefined || value === null || value === '') return '';
  if (Array.isArray(value) && value.length >= 3) {
    const year = String(value[0]).padStart(4, '0');
    const month = String(value[1]).padStart(2, '0');
    const day = String(value[2]).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  if (typeof value === 'number') {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  const text = String(value);
  return /^\d{4}-\d{2}-\d{2}/.test(text) ? text.slice(0, 10) : text;
}

async function loadBaseData() {
  loading.value = true;
  try {
    const [profile, users, taskPage] = await Promise.all([
      getUserProfile(),
      getSimpleUserList(),
      getTaskPage({ pageNo: 1, pageSize: 200 }),
    ]);
    currentUserId.value = profile.id;
    currentDeptId.value = profile.dept?.id;
    userMap.value = users.reduce<Record<number, string>>((acc, item) => {
      if (item.id) {
        acc[item.id] = item.nickname || item.username;
      }
      return acc;
    }, {});
    allTasks.value = taskPage.list;
    initCharts();
  } catch (error) {
    console.error('Failed to load statistics data:', error);
  } finally {
    loading.value = false;
  }
}

function initCharts() {
  setTimeout(() => {
    if (activeTab.value === 'personal') {
      updatePersonalChart();
    } else {
      updateDeptChart();
    }
  }, 300);
}

function updatePersonalChart() {
  if (personalProjectData.value.length === 0) return;
  renderPersonalChart({
    tooltip: { trigger: 'item', formatter: '{a} <br/>{b}: {c} ({d}%)' },
    legend: { orient: 'vertical', left: 'left', data: personalProjectData.value.map(d => d.name) },
    series: [
      {
        name: '项目工时占比',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
        label: { show: false, position: 'center' },
        emphasis: { label: { show: true, fontSize: '20', fontWeight: 'bold' } },
        labelLine: { show: false },
        data: personalProjectData.value
      }
    ]
  });
}

function updateDeptChart() {
  if (rankList.value.length === 0) return;
  const top10 = rankList.value.slice(0, 10).reverse();
  renderDeptChart({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'value', boundaryGap: [0, 0.01] },
    yAxis: { type: 'category', data: top10.map(d => d.userName) },
    series: [
      {
        name: '实际工时',
        type: 'bar',
        data: top10.map(d => d.finalHours),
        itemStyle: { color: '#6366f1' }
      }
    ]
  });
}

watch(activeTab, (val) => {
  if (val === 'personal') {
    setTimeout(updatePersonalChart, 200);
  } else {
    setTimeout(updateDeptChart, 200);
  }
});

onMounted(() => loadBaseData());
</script>

<style scoped>
.bento-item {
  border-radius: 20px;
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.bento-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
}

.primary-highlight {
  background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%);
  position: relative;
}

.primary-highlight::before {
  content: '';
  position: absolute;
  top: -20%;
  right: -10%;
  width: 200px;
  height: 200px;
  background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
  border-radius: 50%;
}

.success-highlight {
  background: linear-gradient(135deg, #064e3b 0%, #059669 100%);
}

.bento-content {
  padding: 32px;
  height: 100%;
}

.icon-circle {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tag-pill {
  padding: 4px 12px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 99px;
  color: white;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  backdrop-filter: blur(4px);
}

.rank-badge {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f3f4f6;
  color: #6b7280;
  font-weight: bold;
}

:deep(.dark) .rank-badge {
  background: #27272a;
  color: #a1a1aa;
}

.rank-badge.top {
  background: #fef3c7;
  color: #d97706;
}

:deep(.dark) .rank-badge.top {
  background: #451a03;
  color: #fbbf24;
}

/* Custom Tabs Style */
:deep(.custom-tab-pill) {
  border-bottom: none;
}

:deep(.custom-tab-pill .ant-tabs-nav) {
  background: #f3f4f6;
  padding: 4px;
  border-radius: 12px;
  margin-bottom: 0;
}

:deep(.dark) .custom-tab-pill .ant-tabs-nav {
  background: #27272a;
}

:deep(.custom-tab-pill .ant-tabs-nav::before) {
  display: none;
}

:deep(.custom-tab-pill .ant-tabs-tab) {
  padding: 6px 16px;
  margin: 0;
  border-radius: 8px;
  transition: all 0.3s;
  color: #6b7280;
}

:deep(.custom-tab-pill .ant-tabs-tab-active) {
  background: white;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

:deep(.dark) .custom-tab-pill .ant-tabs-tab-active {
  background: #3f3f46;
}

:deep(.custom-tab-pill .ant-tabs-tab-active .ant-tabs-tab-btn) {
  color: #111827;
  font-weight: 600;
}

:deep(.dark) .custom-tab-pill .ant-tabs-tab-active .ant-tabs-tab-btn {
  color: #f9fafb;
}

:deep(.custom-tab-pill .ant-tabs-ink-bar) {
  display: none;
}

/* Compact Table Override */
.custom-compact-table :deep(.ant-table-thead > tr > th) {
  background: transparent;
  font-size: 13px;
  color: #9ca3af;
  padding: 12px 16px;
}

.custom-compact-table :deep(.ant-table-tbody > tr > td) {
  padding: 12px 16px;
  border-bottom: 1px solid #f9fafb;
}

:deep(.dark) .custom-compact-table :deep(.ant-table-tbody > tr > td) {
  border-bottom-color: #27272a;
}

.fixed-pagination-table :deep(.ant-table-pagination) {
  margin: 16px 24px !important;
  margin-top: auto !important;
}

.fixed-pagination-table :deep(.ant-spin-container) {
  display: flex;
  min-height: 500px;
  flex-direction: column;
}

.fixed-pagination-table :deep(.ant-table) {
  flex: 1;
}

.fixed-pagination-table :deep(.ant-table-container) {
  min-height: 420px;
}
</style>
