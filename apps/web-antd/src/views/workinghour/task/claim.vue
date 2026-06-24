<template>
  <div class="p-4">
    <a-card title="认领大厅">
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
            <a-space>
              <a-button type="link" size="small" @click="viewDetail((record as WorkinghourTaskApi.Task).id!)">查看</a-button>
              <a-button type="primary" size="small" @click="handleClaim(record as WorkinghourTaskApi.Task)">认领</a-button>
            </a-space>
          </template>
          <template v-else-if="column.key === 'priority'">
            <a-tag :color="record.priority === 'high' ? 'red' : record.priority === 'medium' ? 'blue' : 'default'">
              {{ getDictLabel('wh_task_priority', record.priority) }}
            </a-tag>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';

import type { WorkinghourTaskApi } from '#/api/workinghour/task';

import {
  Card as ACard, Table as ATable, Tag as ATag,
  Button as AButton, Space as ASpace, message, Modal,
} from 'ant-design-vue';

import { getDictLabel } from '@vben/hooks';
import { getClaimPage, claimTask } from '#/api/workinghour/task';

const router = useRouter();

const queryParams = ref<WorkinghourTaskApi.TaskPageReq>({ pageNo: 1, pageSize: 10 });
const tasks = ref<WorkinghourTaskApi.Task[]>([]);
const loading = ref(false);
const pagination = ref({ current: 1, pageSize: 10, total: 0 });

const columns = [
  { title: '任务编码', dataIndex: 'code', key: 'code', width: 130 },
  { title: '任务标题', dataIndex: 'title', key: 'title' },
  { title: '所属项目', dataIndex: 'projectId', key: 'projectId', width: 120 },
  { title: '优先级', dataIndex: 'priority', key: 'priority', width: 80 },
  { title: '申请人', dataIndex: 'applicant', key: 'applicant', width: 100 },
  { title: '发布时间', dataIndex: 'applyTime', key: 'applyTime', width: 160 },
  { title: '操作', key: 'action', width: 140 },
];

async function loadData() {
  loading.value = true;
  try {
    const res = await getClaimPage(queryParams.value);
    tasks.value = res.list;
    pagination.value.current = queryParams.value.pageNo;
    pagination.value.pageSize = queryParams.value.pageSize;
    pagination.value.total = res.total;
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
    title: '确认认领',
    content: `确定认领任务「${record.title}」吗？`,
    onOk: async () => {
      await claimTask(record.id!);
      message.success('认领成功，请在流程页填写预估工时并提交');
      router.push({
        name: 'BpmProcessInstanceDetail',
        query: { id: record.processInstanceId },
      });
    },
  });
}

onMounted(() => loadData());
</script>

<style scoped>
.p-4 { padding: 1rem; }
</style>
