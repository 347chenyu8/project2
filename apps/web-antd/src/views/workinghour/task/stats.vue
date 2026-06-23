<template>
  <div class="p-4 statistics-container">
    <a-tabs v-model:activeKey="activeTab">
      <!-- 个人工时统计 -->
      <a-tab-pane key="personal" tab="个人工时统计">
        <a-row :gutter="16" class="mb-4">
          <a-col :span="6">
            <a-card size="small" class="stat-card">
              <a-statistic title="累计办理任务" :value="personalSummary.taskCount" suffix="个" />
            </a-card>
          </a-col>
          <a-col :span="6">
            <a-card size="small" class="stat-card">
              <a-statistic title="预估总工时" :value="personalSummary.totalEstimatedHours" suffix="小时" />
            </a-card>
          </a-col>
          <a-col :span="6">
            <a-card size="small" class="stat-card">
              <a-statistic
                title="最终确认总工时"
                :value="personalSummary.totalFinalHours"
                suffix="小时"
                :value-style="{ color: '#1890ff' }"
              />
            </a-card>
          </a-col>
          <a-col :span="6">
            <a-card size="small" class="stat-card">
              <a-statistic
                title="平均工时/任务"
                :value="personalSummary.avgHours"
                suffix="小时"
                :precision="1"
              />
            </a-card>
          </a-col>
        </a-row>

        <a-row :gutter="16">
          <a-col :span="12">
            <a-card title="工时占比 (按项目)" :bordered="false" class="chart-card">
              <div v-if="personalProjectData.length > 0" class="chart-wrapper">
                <EchartsUI ref="personalChartRef" />
              </div>
              <a-empty v-else description="暂无项目工时数据" />
            </a-card>
          </a-col>
          <a-col :span="12">
            <a-card title="最近完成的任务" :bordered="false">
              <a-table
                :columns="personalTaskColumns"
                :data-source="personalTasks.slice(0, 5)"
                :pagination="false"
                size="small"
                :row-key="record => record.id"
              />
            </a-card>
          </a-col>
        </a-row>
      </a-tab-pane>

      <!-- 部门工时统计 -->
      <a-tab-pane key="dept" :tab="`${deptName}工时统计`">
        <a-row :gutter="16" class="mb-4">
          <a-col :span="8">
            <a-card size="small" class="stat-card dept-card">
              <a-statistic title="部门总任务数" :value="summary.taskCount" suffix="个" />
            </a-card>
          </a-col>
          <a-col :span="8">
            <a-card size="small" class="stat-card dept-card">
              <a-statistic title="部门预估总工时" :value="summary.totalEstimatedHours" suffix="小时" />
            </a-card>
          </a-col>
          <a-col :span="8">
            <a-card size="small" class="stat-card dept-card">
              <a-statistic
                title="部门确认总工时"
                :value="summary.totalFinalHours"
                suffix="小时"
                :value-style="{ color: '#52c41a' }"
              />
            </a-card>
          </a-col>
        </a-row>

        <a-row :gutter="16" class="mb-4">
          <a-col :span="24">
            <a-card title="部门成员工时排行 (Top 10)" :bordered="false" class="chart-card">
              <div v-if="rankList.length > 0" class="chart-wrapper" style="height: 350px;">
                <EchartsUI ref="deptChartRef" />
              </div>
              <a-empty v-else description="暂无部门统计数据" />
            </a-card>
          </a-col>
        </a-row>

        <a-card title="全员排行明细" :bordered="false">
          <a-table
            :columns="columns"
            :data-source="rankList"
            :row-key="(record) => record.userId"
            :loading="loading"
            :pagination="{ pageSize: 10 }"
          />
        </a-card>
      </a-tab-pane>
    </a-tabs>
  </div>
</template>

<script lang="ts" setup>
import type { EchartsUIType } from '@vben/plugins/echarts';

import { computed, onMounted, ref, watch } from 'vue';

import { EchartsUI, useEcharts } from '@vben/plugins/echarts';
import {
  Card as ACard,
  Col as ACol,
  Row as ARow,
  Statistic as AStatistic,
  Table as ATable,
  Tabs as ATabs,
  TabPane as ATabPane,
  Empty as AEmpty,
} from 'ant-design-vue';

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
const deptName = ref('本部门');
const currentDeptName = ref('');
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
  { title: '排名', dataIndex: 'rank', key: 'rank', width: 80 },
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
const resolvedTasks = computed(() => {
  return allTasks.value.map(task => ({
    ...task,
    ownerId: resolveTaskOwnerId(task)
  }));
});

const personalTasks = computed(() => 
  resolvedTasks.value.filter(t => t.ownerId === currentUserId.value && t.status === 2)
    .sort((a, b) => formatDateValue(b.endTime).localeCompare(formatDateValue(a.endTime)))
);

const deptTasks = computed(() =>
  resolvedTasks.value.filter((item) => item.applyDeptId === currentDeptId.value && item.status === 2)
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
  // 模拟一些项目名称，实际应该从项目 API 获取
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

function resolveTaskOwnerId(task: WorkinghourTaskApi.Task) {
  if (task.publishMethod === 'claim') {
    return task.claimantId;
  }
  if (task.publishMethod === 'active') {
    return task.assigneeId || task.claimantId || undefined;
  }
  return task.assigneeId;
}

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
      getTaskPage({ pageNo: 1, pageSize: 200 }), // 获取更多数据以防分页
    ]);
    currentUserId.value = profile.id;
    currentDeptId.value = profile.dept?.id;
    currentDeptName.value = profile.dept?.name || '';
    deptName.value = currentDeptName.value || deptName.value;
    userMap.value = users.reduce<Record<number, string>>((acc, item) => {
      if (item.id) {
        acc[item.id] = item.nickname || item.username;
      }
      return acc;
    }, {});
    allTasks.value = taskPage.list;
    
    // 初始化图表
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
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      data: personalProjectData.value.map(d => d.name)
    },
    series: [
      {
        name: '项目工时占比',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: '20',
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: personalProjectData.value
      }
    ]
  });
}

function updateDeptChart() {
  if (rankList.value.length === 0) return;
  const top10 = rankList.value.slice(0, 10).reverse();
  renderDeptChart({
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      boundaryGap: [0, 0.01]
    },
    yAxis: {
      type: 'category',
      data: top10.map(d => d.userName)
    },
    series: [
      {
        name: '实际工时',
        type: 'bar',
        data: top10.map(d => d.finalHours),
        itemStyle: {
          color: '#52c41a'
        }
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
.statistics-container {
  background-color: #f0f2f5;
  min-height: 100vh;
}

.mb-4 {
  margin-bottom: 1rem;
}

.stat-card {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.dept-card {
  background: linear-gradient(135deg, #ffffff 0%, #f6ffed 100%);
}

.chart-card {
  margin-bottom: 16px;
  border-radius: 8px;
}

.chart-wrapper {
  width: 100%;
  height: 300px;
}

:deep(.ant-tabs-nav) {
  margin-bottom: 16px;
  background: white;
  padding: 0 16px;
  border-radius: 8px 8px 0 0;
}

:deep(.ant-tabs-content) {
  background: transparent;
}
</style>
