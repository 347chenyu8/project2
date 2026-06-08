<template>
  <div class="p-4">
    <!-- 1. 激励池总览 -->
    <a-row :gutter="16" class="mb-4">
      <a-col :span="8">
        <a-card size="small" style="background: linear-gradient(135deg, #1890ff, #40a9ff); color: white;">
          <a-statistic title="全公司项目实施激励池总计" :value="stats.implPool" suffix="元" :value-style="{ color: 'white', fontWeight: 'bold' }" />
        </a-card>
      </a-col>
      <a-col :span="8">
        <a-card size="small" style="background: linear-gradient(135deg, #52c41a, #73d13d); color: white;">
          <a-statistic title="售前任务奖励池总计" :value="stats.presalesPool" suffix="元" :value-style="{ color: 'white', fontWeight: 'bold' }" />
        </a-card>
      </a-col>
      <a-col :span="8">
        <a-card size="small" style="background: linear-gradient(135deg, #fa8c16, #ffc069); color: white;">
          <a-statistic title="累计总激励核算总额" :value="stats.totalPool" suffix="元" :value-style="{ color: 'white', fontWeight: 'bold' }" />
        </a-card>
      </a-col>
    </a-row>

    <!-- 2. 我的激励看板 -->
    <a-card title="我的激励统计分析（当前用户：王五）" class="mb-4">
      <a-row :gutter="16">
        <a-col :span="4">
          <div class="text-center p-3" style="background: #fafafa; border-radius: 4px;">
            <div class="text-secondary text-xs">贡献值排名</div>
            <div class="font-bold text-lg text-primary mt-2" style="font-size: 24px; color: #f5222d;">第 2 名</div>
          </div>
        </a-col>
        <a-col :span="4">
          <div class="text-center p-3" style="background: #fafafa; border-radius: 4px;">
            <div class="text-secondary text-xs">累计预估激励总额</div>
            <div class="font-bold text-lg text-primary mt-2" style="font-size: 24px; color: #1890ff;">
              {{ myIncentiveStats.total }} 元
            </div>
          </div>
        </a-col>
        <a-col :span="4">
          <div class="text-center p-3" style="background: #fafafa; border-radius: 4px;">
            <div class="text-secondary text-xs">已发放金额</div>
            <div class="font-bold text-lg text-success mt-2" style="font-size: 24px; color: #52c41a;">
              {{ myIncentiveStats.paid }} 元
            </div>
          </div>
        </a-col>
        <a-col :span="4">
          <div class="text-center p-3" style="background: #fafafa; border-radius: 4px;">
            <div class="text-secondary text-xs">待发放金额</div>
            <div class="font-bold text-lg text-warning mt-2" style="font-size: 24px; color: #fa8c16;">
              {{ myIncentiveStats.pending }} 元
            </div>
          </div>
        </a-col>
        <a-col :span="4">
          <div class="text-center p-3" style="background: #fafafa; border-radius: 4px;">
            <div class="text-secondary text-xs">累计最终贡献工时</div>
            <div class="font-bold text-lg mt-2" style="font-size: 24px; color: #722ed1;">
              {{ myIncentiveStats.hours }} 小时
            </div>
          </div>
        </a-col>
        <a-col :span="4">
          <div class="text-center p-3" style="background: #fafafa; border-radius: 4px;">
            <div class="text-secondary text-xs">参与激励项目数</div>
            <div class="font-bold text-lg mt-2" style="font-size: 24px; color: #2f54eb;">2 个</div>
          </div>
        </a-col>
      </a-row>
    </a-card>

    <!-- 3. 筛选与激励日志细表 -->
    <a-card title="激励发放与核算明细账单">
      <!-- 筛选 -->
      <a-form layout="inline" :model="queryParams" class="mb-4">
        <a-form-item label="项目筛选">
          <a-select v-model:value="queryParams.projectId" style="width: 220px;" placeholder="选择项目" allow-clear>
            <a-select-option v-for="item in projectList" :key="item.id" :value="item.id">
              {{ item.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="发放状态">
          <a-select v-model:value="queryParams.status" style="width: 120px;" placeholder="全部" allow-clear>
            <a-select-option value="待发放">待发放</a-select-option>
            <a-select-option value="已发放">已发放</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item>
          <a-space>
            <a-button type="primary" @click="handleQuery">查询</a-button>
            <a-button @click="resetQuery">重置</a-button>
          </a-space>
        </a-form-item>
      </a-form>

      <!-- 表格 -->
      <a-table
        size="small"
        :columns="columns"
        :data-source="logs"
        :row-key="record => record.id"
        :pagination="{ pageSize: 10 }"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'amount'">
            <span class="font-bold" style="color: #fa8c16;">{{ record.amount }} 元</span>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="record.status === '已发放' ? 'green' : 'orange'">
              {{ record.status }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'percentage'">
            <span>{{ getContributionPercentage(record) }}%</span>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue';
import {
  Card as ACard,
  Row as ARow,
  Col as ACol,
  Statistic as AStatistic,
  Form as AForm,
  FormItem as AFormItem,
  Select as ASelect,
  SelectOption as ASelectOption,
  Button as AButton,
  Space as ASpace,
  Table as ATable,
  Tag as ATag
} from 'ant-design-vue';
import { projectService, incentiveService, type IncentiveLog } from '../mockData';

const queryParams = ref({
  projectId: undefined,
  status: undefined
});

const logs = ref<IncentiveLog[]>([]);
const projectList = ref<any[]>([]);

const columns = [
  { title: '账单批次号', dataIndex: 'batchNo', key: 'batchNo', width: 160 },
  { title: '项目名称', dataIndex: 'projectName', key: 'projectName' },
  { title: '被激励对象', dataIndex: 'targetUser', key: 'targetUser', width: 100 },
  { title: '贡献值占比 (预估)', key: 'percentage', width: 140 },
  { title: '核定预估激励金额', dataIndex: 'amount', key: 'amount', width: 150 },
  { title: '触发核算条件', dataIndex: 'remark', key: 'remark' },
  { title: '发放状态', dataIndex: 'status', key: 'status', width: 100 }
];

// 全局激励池统计
const stats = computed(() => {
  const pList = projectList.value;
  const implPool = pList.reduce((sum, p) => sum + (p.implPool || 0), 0);
  const presalesPool = pList.reduce((sum, p) => sum + (p.preSalesPool || 0), 0);
  return {
    implPool,
    presalesPool,
    totalPool: implPool + presalesPool
  };
});

// 当前演示人王五的激励统计 (包含折算工时, 以及 log 汇总)
const myIncentiveStats = computed(() => {
  const myLogs = logs.value.filter(l => l.targetUser === '王五');
  const paid = myLogs.filter(l => l.status === '已发放').reduce((sum, l) => sum + l.amount, 0);
  const pending = myLogs.filter(l => l.status === '待发放').reduce((sum, l) => sum + l.amount, 0);

  return {
    total: paid + pending,
    paid,
    pending,
    hours: 152 // 假定累计工时
  };
});

function loadData() {
  projectList.value = projectService.getProjects();
  let list = incentiveService.getLogs();

  if (queryParams.value.projectId) {
    list = list.filter(l => l.projectId === queryParams.value.projectId);
  }
  if (queryParams.value.status) {
    list = list.filter(l => l.status === queryParams.value.status);
  }

  logs.value = list;
}

function handleQuery() {
  loadData();
}

function resetQuery() {
  queryParams.value = {
    projectId: undefined,
    status: undefined
  };
  loadData();
}

// 模拟计算每个用户的贡献值占比 (折算最终工时占比，这里假定示例占比)
function getContributionPercentage(record: any) {
  if (record.targetUser === '王五') {
    return record.projectId === 1 ? 52 : 38;
  }
  if (record.targetUser === '赵六') {
    return 42;
  }
  return 20;
}

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.mb-4 {
  margin-bottom: 1rem;
}
.mt-2 {
  margin-top: 0.5rem;
}
.p-3 {
  padding: 0.75rem;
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
.text-xs {
  font-size: 0.75rem;
}
.text-secondary {
  color: rgba(0, 0, 0, 0.45);
}
</style>
