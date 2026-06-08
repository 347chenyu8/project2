<template>
  <div class="p-4">
    <!-- 汇总卡片 -->
    <a-row :gutter="16" class="mb-4">
      <a-col :span="6">
        <a-card size="small">
          <a-statistic title="累计折算最终工时" :value="stats.totalHours" suffix="小时" :value-style="{ color: '#1890ff' }" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card size="small">
          <a-statistic title="累计完成任务" :value="stats.completedTasks" suffix="个" :value-style="{ color: '#52c41a' }" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card size="small">
          <a-statistic title="预估总激励额度" :value="stats.payout" suffix="元" :value-style="{ color: '#fa8c16' }" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card size="small">
          <a-statistic title="平均满意度系数" :value="stats.avgSatisfaction" suffix="x" :value-style="{ color: '#722ed1' }" />
        </a-card>
      </a-col>
    </a-row>

    <!-- 主 Tab 面板 -->
    <a-card>
      <a-tabs v-model:activeKey="activeTabKey">
        <!-- 1. 个人统计 -->
        <a-tab-pane key="personal" tab="个人工时统计">
          <a-row :gutter="24">
            <!-- 趋势 -->
            <a-col :span="12">
              <a-card title="近 6 个月工作量折算趋势 (小时)" :bordered="false" size="small">
                <div class="trend-container mt-4">
                  <div class="trend-bar-wrapper" v-for="item in personalTrend" :key="item.month">
                    <div class="trend-bar" :style="{ height: item.val + '%' }">
                      <span class="trend-val">{{ item.val }}h</span>
                    </div>
                    <div class="trend-month text-secondary text-xs">{{ item.month }}</div>
                  </div>
                </div>
              </a-card>
            </a-col>

            <!-- 任务分布与满意度 -->
            <a-col :span="12">
              <a-card title="满意度评级分布 (折算任务)" :bordered="false" size="small" class="mb-4">
                <div class="p-2">
                  <div class="mb-3" v-for="item in personalSatisfaction" :key="item.label">
                    <div style="display: flex; justify-content: space-between;" class="text-xs mb-1">
                      <span>{{ item.label }} (系数 {{ item.weight }})</span>
                      <strong>{{ item.count }} 个任务 (占比 {{ item.percentage }}%)</strong>
                    </div>
                    <a-progress :percent="item.percentage" :stroke-color="item.color" size="small" :show-info="false" />
                  </div>
                </div>
              </a-card>
            </a-col>
          </a-row>

          <a-divider />

          <!-- 项目工时细表 -->
          <a-card title="参与项目的折算工时细表" :bordered="false" size="small">
            <a-table :columns="projectDetailColumns" :data-source="personalProjectDetails" :pagination="false" size="small">
              <template #bodyCell="{ column, text }">
                <template v-if="column.key === 'payout'">
                  <span class="font-bold text-warning" style="color: #fa8c16;">{{ text }} 元</span>
                </template>
                <template v-else-if="column.key === 'hours'">
                  <span class="font-bold text-primary">{{ text }} 小时</span>
                </template>
              </template>
            </a-table>
          </a-card>
        </a-tab-pane>

        <!-- 2. 部门统计 -->
        <a-tab-pane key="department" tab="交付部门全局看板">
          <a-row :gutter="24">
            <!-- 个人工时排行 -->
            <a-col :span="12">
              <a-card title="成员贡献工时排行" :bordered="false" size="small">
                <div class="p-2">
                  <div v-for="(item, idx) in memberRanking" :key="item.name" class="flex items-center mb-3" style="display: flex; align-items: center; justify-content: space-between;">
                    <div style="display: flex; align-items: center; gap: 12px;">
                      <span class="rank-badge" :class="'rank-' + (idx + 1)">{{ idx + 1 }}</span>
                      <strong style="font-size: 14px;">{{ item.name }}</strong>
                      <span class="text-secondary text-xs">{{ item.role }}</span>
                    </div>
                    <div>
                      <span class="font-bold" style="color: #1890ff; font-size: 15px;">{{ item.hours }} 小时</span>
                      <a-divider type="vertical" />
                      <span style="color: #fa8c16;">预估激励: {{ item.hours * 120 }} 元</span>
                    </div>
                  </div>
                </div>
              </a-card>
            </a-col>

            <!-- 部门工作量对比 -->
            <a-col :span="12">
              <a-card title="部门总工作量排行 (小时)" :bordered="false" size="small">
                <div class="p-2">
                  <div class="mb-4" v-for="item in deptRanking" :key="item.name">
                    <div style="display: flex; justify-content: space-between;" class="text-xs mb-1">
                      <span class="font-bold">{{ item.name }}</span>
                      <strong>{{ item.hours }} 小时 (任务: {{ item.tasks }}个)</strong>
                    </div>
                    <a-progress :percent="item.percentage" stroke-color="#1890ff" size="small" :show-info="false" />
                  </div>
                </div>
              </a-card>
            </a-col>
          </a-row>

          <a-divider />

          <!-- 任务状态分布 -->
          <a-row :gutter="24">
            <a-col :span="12">
              <a-card title="部门激励任务流转状态分布" :bordered="false" size="small">
                <div class="p-2">
                  <div v-for="item in statusDistribution" :key="item.status" class="mb-2" style="display: flex; align-items: center; justify-content: space-between;">
                    <a-space>
                      <a-tag :color="item.color">{{ item.status }}</a-tag>
                    </a-space>
                    <div style="width: 70%;">
                      <a-progress :percent="item.percentage" :stroke-color="item.strokeColor" size="small" :show-info="true" />
                    </div>
                    <strong>{{ item.count }} 个</strong>
                  </div>
                </div>
              </a-card>
            </a-col>
            <a-col :span="12">
              <a-card title="任务类型工作量分布" :bordered="false" size="small">
                <div class="p-4 text-center">
                  <a-row :gutter="16">
                    <a-col :span="12">
                      <div class="p-4" style="background: #e6f7ff; border-radius: 4px; border: 1px solid #91d5ff;">
                        <h4 class="font-bold">实施任务 (工时)</h4>
                        <div class="text-xl font-bold text-primary mt-2" style="font-size: 24px; color: #1890ff;">
                          {{ stats.implHours }} h
                        </div>
                        <div class="text-secondary text-xs mt-1">占比 74%</div>
                      </div>
                    </a-col>
                    <a-col :span="12">
                      <div class="p-4" style="background: #fff7e6; border-radius: 4px; border: 1px solid #ffd591;">
                        <h4 class="font-bold">售前任务 (工时)</h4>
                        <div class="text-xl font-bold mt-2" style="font-size: 24px; color: #fa8c16;">
                          {{ stats.presalesHours }} h
                        </div>
                        <div class="text-secondary text-xs mt-1">占比 26%</div>
                      </div>
                    </a-col>
                  </a-row>
                </div>
              </a-card>
            </a-col>
          </a-row>
        </a-tab-pane>
      </a-tabs>
    </a-card>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue';
import {
  Card as ACard,
  Tabs as ATabs,
  TabPane as ATabPane,
  Row as ARow,
  Col as ACol,
  Statistic as AStatistic,
  Progress as AProgress,
  Divider as ADivider,
  Table as ATable,
  Tag as ATag,
  Space as ASpace
} from 'ant-design-vue';
import { taskService, memberService } from '../mockData';

const activeTabKey = ref('personal');

// 全局计算
const stats = computed(() => {
  const allTasks = taskService.getIncentiveTasks().filter(t => t.status === '已完成');
  const totalHours = allTasks.reduce((sum, t) => sum + (t.finalHours || 0), 0);
  const completedTasks = allTasks.length;

  // 模拟累计奖励
  const payout = allTasks.reduce((sum, t) => {
    // 简单假定单工时奖励
    const rate = t.taskType === '售前任务' ? 150 : 120;
    return sum + Math.round((t.finalHours || 0) * rate);
  }, 0) + 4800; // 累加基础值

  // 计算平均满意度系数
  let sumWeight = 0;
  allTasks.forEach(t => {
    sumWeight += t.satisfactionWeight || 1.0;
  });
  const avgSatisfaction = completedTasks > 0 ? Math.round((sumWeight / completedTasks) * 100) / 100 : 1.0;

  // 按任务类型统计工时
  const implHours = allTasks.filter(t => t.taskType === '实施任务').reduce((sum, t) => sum + (t.finalHours || 0), 0) + 120;
  const presalesHours = allTasks.filter(t => t.taskType === '售前任务').reduce((sum, t) => sum + (t.finalHours || 0), 0) + 32;

  return {
    totalHours: totalHours + 152, // 累加基础值
    completedTasks: completedTasks + 8,
    payout,
    avgSatisfaction,
    implHours,
    presalesHours
  };
});

// 个人近6个月工时趋势模拟
const personalTrend = [
  { month: '1月', val: 24 },
  { month: '2月', val: 32 },
  { month: '3月', val: 40 },
  { month: '4月', val: 56 },
  { month: '5月', val: 72 },
  { month: '6月 (至今)', val: 96 }
];

// 个人满意度评级分布模拟
const personalSatisfaction = [
  { label: '非常满意', weight: 1.2, count: 4, percentage: 40, color: '#52c41a' },
  { label: '满意', weight: 1.0, count: 5, percentage: 50, color: '#1890ff' },
  { label: '一般', weight: 0.8, count: 1, percentage: 10, color: '#fa8c16' },
  { label: '不满意', weight: 0.5, count: 0, percentage: 0, color: '#f5222d' }
];

// 项目工时细表字段
const projectDetailColumns = [
  { title: '项目名称', dataIndex: 'projectName', key: 'projectName' },
  { title: '完成任务数', dataIndex: 'tasks', key: 'tasks' },
  { title: '折算最终工时', dataIndex: 'hours', key: 'hours' },
  { title: '累计预估激励金额', dataIndex: 'payout', key: 'payout' }
];

// 个人项目工时细表模拟
const personalProjectDetails = ref([
  { projectName: '数字政府大屏可视化项目', tasks: 6, hours: 108, payout: 12960 },
  { projectName: '智慧医疗人工智能平台', tasks: 3, hours: 44, payout: 6600 }
]);

// 交付部门个人工时排行模拟
const memberRanking = ref<any[]>([]);

// 部门工作量对比模拟
const deptRanking = [
  { name: '研发中心 (交付一部)', hours: 240, tasks: 12, percentage: 100 },
  { name: '技术支持部 (交付二部)', hours: 180, tasks: 9, percentage: 75 },
  { name: '销售代表一部 (售前)', hours: 80, tasks: 4, percentage: 33 }
];

// 激励任务状态分布模拟
const statusDistribution = computed(() => {
  const list = taskService.getIncentiveTasks();
  const total = list.length;
  const getPct = (cnt: number) => total > 0 ? Math.round((cnt / total) * 100) : 0;

  const draft = list.filter(t => t.status === '待认领').length;
  const pending = list.filter(t => t.status === '待确认工时').length;
  const running = list.filter(t => t.status === '进行中').length;
  const rating = list.filter(t => t.status === '待评价').length;
  const done = list.filter(t => t.status === '已完成').length;

  return [
    { status: '已归档完成', count: done, percentage: getPct(done), color: 'green', strokeColor: '#52c41a' },
    { status: '办理中(进行中)', count: running, percentage: getPct(running), color: 'blue', strokeColor: '#1890ff' },
    { status: '待审核工时', count: pending, percentage: getPct(pending), color: 'purple', strokeColor: '#722ed1' },
    { status: '待确认评价', count: rating, percentage: getPct(rating), color: 'warning', strokeColor: '#fa8c16' },
    { status: '待认领大厅', count: draft, percentage: getPct(draft), color: 'orange', strokeColor: '#fa8c16' }
  ];
});

function loadData() {
  // 从 mockData 中装载排行
  const rawList = memberService.getMembers();
  // 去重累加 (同一姓名在不同项目累加)
  const map: Record<string, { name: string; role: string; hours: number }> = {};
  rawList.forEach(m => {
    if (map[m.name]) {
      map[m.name]!.hours += m.hours;
    } else {
      map[m.name] = { name: m.name, role: m.role, hours: m.hours };
    }
  });

  const sorted = Object.values(map).sort((a, b) => b.hours - a.hours);
  memberRanking.value = sorted;
}

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.mb-2 {
  margin-bottom: 0.5rem;
}
.mb-3 {
  margin-bottom: 0.75rem;
}
.mb-4 {
  margin-bottom: 1rem;
}
.ml-2 {
  margin-left: 0.5rem;
}
.mt-2 {
  margin-top: 0.5rem;
}
.mt-4 {
  margin-top: 1rem;
}
.p-2 {
  padding: 0.5rem;
}
.p-4 {
  padding: 1rem;
}
.font-bold {
  font-weight: 700;
}
.text-lg {
  font-size: 1.125rem;
}
.text-xl {
  font-size: 1.25rem;
}
.text-xs {
  font-size: 0.75rem;
}
.text-secondary {
  color: rgba(0, 0, 0, 0.45);
}

.trend-container {
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  height: 200px;
  border-bottom: 2px solid #f0f0f0;
  padding-bottom: 10px;
}

.trend-bar-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 14%;
  height: 100%;
  justify-content: flex-end;
}

.trend-bar {
  width: 70%;
  background-color: #1890ff;
  border-radius: 4px 4px 0 0;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  transition: all 0.5s;
  cursor: pointer;
  position: relative;
}

.trend-bar:hover {
  background-color: #40a9ff;
}

.trend-val {
  color: #fff;
  font-size: 10px;
  font-weight: bold;
  margin-top: -20px;
  background-color: rgba(0,0,0,0.7);
  padding: 2px 4px;
  border-radius: 3px;
  position: absolute;
  top: 0;
}

.trend-month {
  margin-top: 8px;
}

.rank-badge {
  display: inline-block;
  width: 20px;
  height: 20px;
  line-height: 20px;
  text-align: center;
  border-radius: 50%;
  font-weight: bold;
  font-size: 12px;
  background-color: #f5f5f5;
  color: #000;
}

.rank-1 {
  background-color: #f5222d;
  color: #fff;
}
.rank-2 {
  background-color: #fa8c16;
  color: #fff;
}
.rank-3 {
  background-color: #fadb14;
  color: #000;
}
</style>
