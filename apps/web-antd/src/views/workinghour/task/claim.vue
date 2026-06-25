<template>
  <Page :header="false">
    <div class="mx-auto max-w-7xl px-4 py-8">
      <!-- Integrated Header -->
      <div class="mb-8 flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">认领大厅</h1>
          <p class="text-sm text-gray-500">查看并认领待分派的公共任务，助力团队目标达成</p>
        </div>
        <div class="flex items-center gap-3">
          <div class="px-4 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800">
            <span class="text-sm text-blue-600 dark:text-blue-400 font-medium">当前待认领: {{ pagination.total }}</span>
          </div>
        </div>
      </div>

      <div class="table-wrapper min-h-[580px]">
        <a-card :bordered="false" class="shadow-sm rounded-xl border border-gray-100 dark:border-zinc-800 overflow-hidden h-full">
          <a-table
            :columns="columns"
            :data-source="tasks"
            :row-key="(record) => record.id"
            :pagination="{ ...pagination, position: ['bottomRight'], showSizeChanger: true, showQuickJumper: true }"
            :loading="loading"
            @change="handleTableChange"
            size="middle"
            class="custom-table fixed-pagination-table"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'action'">
                <a-space>
                  <a-button type="link" size="small" @click="viewDetail((record as WorkinghourTaskApi.Task).id!)" class="text-gray-500">详情</a-button>
                  <a-button type="primary" size="small" @click="handleClaim(record as WorkinghourTaskApi.Task)" class="rounded-lg px-4">立即认领</a-button>
                </a-space>
              </template>
              <template v-else-if="column.key === 'priority'">
                <a-tag :color="record.priority === 'high' ? 'red' : record.priority === 'medium' ? 'blue' : 'default'" class="rounded-md">
                  {{ getDictLabel('wh_task_priority', record.priority) }}
                </a-tag>
              </template>
              <template v-else-if="column.key === 'code'">
                <span class="font-mono text-xs text-gray-400">{{ record.code }}</span>
              </template>
              <template v-else-if="column.key === 'title'">
                <span class="font-bold text-gray-800 dark:text-gray-200">{{ record.title }}</span>
              </template>
            </template>
          </a-table>
        </a-card>
      </div>
    </div>
  </Page>
</template>

<script lang="ts" setup>
import type { TableColumnType } from 'ant-design-vue';

import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';

import type { WorkinghourTaskApi } from '#/api/workinghour/task';

import {
  Card as ACard, Table as ATable, Tag as ATag,
  Button as AButton, Space as ASpace, message, Modal,
} from 'ant-design-vue';

import { Page } from '@vben/common-ui';
import { getDictLabel } from '@vben/hooks';
import { getClaimPage, claimTask } from '#/api/workinghour/task';

const router = useRouter();

const queryParams = ref<WorkinghourTaskApi.TaskPageReq>({ pageNo: 1, pageSize: 10 });
const tasks = ref<WorkinghourTaskApi.Task[]>([]);
const loading = ref(false);
const pagination = ref({ current: 1, pageSize: 10, total: 0 });

const columns: TableColumnType[] = [
  { title: '任务编号', dataIndex: 'code', key: 'code', width: 140 },
  { title: '任务标题', dataIndex: 'title', key: 'title', minWidth: 200 },
  { title: '所属项目', dataIndex: 'projectId', key: 'projectId', width: 140 },
  { title: '优先级', dataIndex: 'priority', key: 'priority', width: 100 },
  { title: '申请人', dataIndex: 'applicant', key: 'applicant', width: 120 },
  { title: '发布时间', dataIndex: 'applyTime', key: 'applyTime', width: 160 },
  { title: '操作', key: 'action', width: 180, fixed: 'right' },
];

async function loadData() {
  loading.value = true;
  try {
    const res = await getClaimPage(queryParams.value);
    tasks.value = res.list || [];
    pagination.value.current = queryParams.value.pageNo!;
    pagination.value.pageSize = queryParams.value.pageSize!;
    pagination.value.total = res.total || 0;
  } finally {
    loading.value = false;
  }
}

function handleTableChange(p: any) {
  queryParams.value.pageNo = p.current;
  queryParams.value.pageSize = p.pageSize;
  loadData();
}

function viewDetail(id: number) {
  router.push({ path: '/workinghour/task/detail', query: { id: String(id) } });
}

async function handleClaim(record: WorkinghourTaskApi.Task) {
  Modal.confirm({
    title: '确认认领任务',
    content: `您确定要认领任务「${record.title}」并负责执行吗？`,
    centered: true,
    onOk: async () => {
      await claimTask(record.id!);
      message.success('认领成功，请在待办中处理后续流程');
      router.push({
        path: '/bpm/process-instance/detail',
        query: { id: record.processInstanceId },
      });
    },
  });
}

onMounted(() => loadData());
</script>

<style scoped>
.custom-table :deep(.ant-table-thead > tr > th) {
  background-color: #f9fafb;
}

:deep(.dark) .custom-table :deep(.ant-table-thead > tr > th) {
  background-color: #18181b;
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

.table-wrapper { width: 100%; }

:deep(.ant-card-body) {
  padding: 0;
}
</style>
