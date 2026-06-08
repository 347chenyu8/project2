<template>
  <div class="p-4">
    <a-tabs v-model:activeKey="activeTabKey" class="full-tabs mb-4" @change="loadData">
      <a-tab-pane key="initiated" tab="我发起的" />
      <a-tab-pane key="handled" tab="我办理的" />
    </a-tabs>

    <a-card class="mb-4" size="small">
      <a-form layout="inline" :model="queryParams">
        <a-form-item label="任务标题">
          <a-input v-model:value="queryParams.title" placeholder="模糊搜索" allow-clear />
        </a-form-item>
        <a-form-item label="所属项目">
          <a-select v-model:value="queryParams.projectId" style="width: 180px" placeholder="全部" allow-clear>
            <a-select-option v-for="item in projectList" :key="item.id" :value="item.id">
              {{ item.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="流程状态">
          <a-select v-model:value="queryParams.status" style="width: 140px" placeholder="全部" allow-clear>
            <a-select-option value="待认领">待认领</a-select-option>
            <a-select-option value="待确认工时">待确认工时</a-select-option>
            <a-select-option value="进行中">进行中</a-select-option>
            <a-select-option value="待评价">待评价</a-select-option>
            <a-select-option value="已完成">已完成</a-select-option>
            <a-select-option value="已退回">已退回</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item>
          <a-space>
            <a-button type="primary" @click="handleQuery">查询</a-button>
            <a-button @click="resetQuery">重置</a-button>
          </a-space>
        </a-form-item>
      </a-form>
    </a-card>

    <a-card>
      <a-table
        :columns="columns"
        :data-source="tasks"
        :row-key="record => record.id"
        :pagination="{ pageSize: 10 }"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">{{ record.status }}</a-tag>
          </template>
          <template v-else-if="column.key === 'hours'">
            <span>{{ record.actualHours || record.estimatedHours || 0 }} 小时</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-button type="link" size="small" @click="goToDetailPage(record.id)">查看详情</a-button>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  Card as ACard,
  Tabs as ATabs,
  TabPane as ATabPane,
  Form as AForm,
  FormItem as AFormItem,
  Input as AInput,
  Select as ASelect,
  SelectOption as ASelectOption,
  Button as AButton,
  Space as ASpace,
  Table as ATable,
  Tag as ATag,
} from 'ant-design-vue';
import { projectService, taskService, type IncentiveTask } from '../mockData';

const router = useRouter();
const activeTabKey = ref<'initiated' | 'handled'>('handled');
const queryParams = ref({
  title: '',
  projectId: undefined,
  status: undefined,
});

const tasks = ref<IncentiveTask[]>([]);
const projectList = ref<any[]>([]);

const columns = [
  { title: '任务标题', dataIndex: 'title', key: 'title' },
  { title: '所属项目', dataIndex: 'projectName', key: 'projectName' },
  { title: '任务类型', dataIndex: 'taskType', key: 'taskType', width: 110 },
  { title: '当前流程', dataIndex: 'currentNode', key: 'currentNode', width: 160 },
  { title: '工时', key: 'hours', width: 100 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '操作', key: 'action', width: 120 },
];

function loadData() {
  projectList.value = projectService.getProjects();
  let list = taskService.getIncentiveTasks();
  if (activeTabKey.value === 'initiated') {
    list = list.filter((item) => item.publisher === '张三');
  } else {
    list = list.filter((item) => item.status === '待认领' || item.assignee === '王五');
  }
  if (queryParams.value.title) {
    list = list.filter((item) => item.title.includes(queryParams.value.title));
  }
  if (queryParams.value.projectId) {
    list = list.filter((item) => item.projectId === queryParams.value.projectId);
  }
  if (queryParams.value.status) {
    list = list.filter((item) => item.status === queryParams.value.status);
  }
  tasks.value = list;
}

function handleQuery() {
  loadData();
}

function resetQuery() {
  queryParams.value = {
    title: '',
    projectId: undefined,
    status: undefined,
  };
  loadData();
}

function goToDetailPage(id: number) {
  router.push({ path: '/task-manage/detail', query: { id: String(id), mode: 'view' } });
}

function getStatusColor(status: string) {
  switch (status) {
    case '待认领': return 'orange';
    case '待确认工时': return 'purple';
    case '进行中': return 'processing';
    case '待评价': return 'warning';
    case '已完成': return 'green';
    case '已退回': return 'red';
    default: return 'default';
  }
}

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.p-4 {
  padding: 1rem;
}
.mb-4 {
  margin-bottom: 1rem;
}
.full-tabs :deep(.ant-tabs-nav-list) {
  width: 100%;
}
.full-tabs :deep(.ant-tabs-tab) {
  flex: 1;
  justify-content: center;
  font-size: 18px;
  font-weight: 700;
}
</style>
