<template>
  <div class="p-4">
    <a-card>
      <a-tabs v-model:activeKey="activeTab" @change="onTabChange">
        <a-tab-pane key="apply" tab="我申请的" />
        <a-tab-pane key="todo" tab="我办理的" />
      </a-tabs>

      <a-table
        :columns="columns"
        :data-source="tasks"
        :row-key="(record) => record.id"
        :pagination="pagination"
        :loading="loading"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'action'">
            <a-button type="link" size="small" @click="viewDetail(record.id)">查看</a-button>
          </template>
          <template v-else-if="column.key === 'publishMethod'">
            {{ getDictLabel('wh_task_publish_type', record.publishMethod) }}
          </template>
          <template v-else-if="column.key === 'priority'">
            <a-tag :color="record.priority === 'high' ? 'red' : record.priority === 'medium' ? 'blue' : 'default'">
              {{ getDictLabel('wh_task_priority', record.priority) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="statusColor(record.status)">{{ statusLabel(record.status) }}</a-tag>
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
  Card as ACard, Tabs as ATabs, TabPane as ATabPane,
  Table as ATable, Tag as ATag, Button as AButton,
} from 'ant-design-vue';
import { getDictLabel } from '@vben/hooks';
import {
  getMyApplyPage, getMyTodoPage,
  type WorkinghourTaskApi,
} from '#/api/workinghour/task';

const router = useRouter();
const activeTab = ref('apply');
const tasks = ref<WorkinghourTaskApi.Task[]>([]);
const loading = ref(false);
const pagination = ref({ current: 1, pageSize: 10, total: 0 });

const columns = [
  { title: '任务编码', dataIndex: 'code', key: 'code', width: 130 },
  { title: '任务标题', dataIndex: 'title', key: 'title' },
  { title: '发布方式', dataIndex: 'publishMethod', key: 'publishMethod', width: 100 },
  { title: '优先级', dataIndex: 'priority', key: 'priority', width: 80 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: '申请时间', dataIndex: 'applyTime', key: 'applyTime', width: 160 },
  { title: '操作', key: 'action', width: 80 },
];

function statusColor(s?: number) {
  const v = s ?? -1;
  return v === -1 ? 'default' : v === 1 ? 'processing' : v === 2 ? 'green' : 'red';
}

function statusLabel(s?: number) {
  const v = s ?? -1;
  return { [-1]: '草稿', 1: '运行中', 2: '已通过', 3: '已拒绝', 4: '已取消' }[v] || String(v);
}

const queryParams = ref<WorkinghourTaskApi.TaskPageReq>({ pageNo: 1, pageSize: 10 });

async function loadData() {
  loading.value = true;
  try {
    const fetcher = activeTab.value === 'apply' ? getMyApplyPage : getMyTodoPage;
    const res = await fetcher(queryParams.value);
    tasks.value = res.list;
    pagination.value.current = queryParams.value.pageNo;
    pagination.value.pageSize = queryParams.value.pageSize;
    pagination.value.total = res.total;
  } finally {
    loading.value = false;
  }
}

function onTabChange() {
  queryParams.value.pageNo = 1;
  pagination.value.current = 1;
  loadData();
}

function handleTableChange(p: any) {
  queryParams.value.pageNo = p.current;
  queryParams.value.pageSize = p.pageSize;
  loadData();
}

function viewDetail(id: number) {
  router.push({ path: '/workinghour/task/detail', query: { id: String(id) } });
}

onMounted(() => loadData());
</script>

<style scoped>
.p-4 { padding: 1rem; }
</style>
