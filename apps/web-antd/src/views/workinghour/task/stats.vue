<template>
  <div class="p-4">
    <a-row :gutter="16" class="mb-4">
      <a-col :span="8">
        <a-card size="small">
          <a-statistic title="本月发布任务" :value="stats.publishedCount" suffix="个" />
        </a-card>
      </a-col>
      <a-col :span="8">
        <a-card size="small">
          <a-statistic title="已完成任务" :value="stats.completedCount" suffix="个" :value-style="{ color: '#52c41a' }" />
        </a-card>
      </a-col>
      <a-col :span="8">
        <a-card size="small">
          <a-statistic title="实际总工时" :value="stats.totalFinalHours" suffix="小时" :value-style="{ color: '#1890ff' }" />
        </a-card>
      </a-col>
    </a-row>

    <a-card title="工时统计">
      <a-table
        :columns="columns"
        :data-source="detailList"
        :row-key="(record) => record.id"
        :loading="loading"
        :pagination="false"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'publishMethod'">
            {{ publishMethodLabel(record.publishMethod) }}
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="record.status === 2 ? 'green' : 'default'">
              {{ record.status === 2 ? '已完成' : '进行中' }}
            </a-tag>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue';
import {
  Card as ACard, Row as ARow, Col as ACol,
  Statistic as AStatistic, Table as ATable, Tag as ATag,
} from 'ant-design-vue';
import { getDictLabel } from '@vben/hooks';
import { getMyTodoPage, type WorkinghourTaskApi } from '#/api/workinghour/task';

const detailList = ref<WorkinghourTaskApi.Task[]>([]);
const loading = ref(false);

const columns = [
  { title: '任务标题', dataIndex: 'title', key: 'title' },
  { title: '发布方式', dataIndex: 'publishMethod', key: 'publishMethod', width: 100 },
  { title: '预估工时', dataIndex: 'estimatedHours', key: 'estimatedHours', width: 100 },
  { title: '实际工时', dataIndex: 'finalHours', key: 'finalHours', width: 100 },
  { title: '评价', dataIndex: 'rating', key: 'rating', width: 60 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
];

const stats = computed(() => {
  const list = detailList.value;
  const completed = list.filter((item) => item.status === 2);
  return {
    publishedCount: list.length,
    completedCount: completed.length,
    totalFinalHours: completed.reduce((sum, item) => sum + (item.finalHours || 0), 0),
  };
});

function publishMethodLabel(v?: string) {
  return getDictLabel('wh_task_publish_type', v);
}

async function loadData() {
  loading.value = true;
  try {
    const res = await getMyTodoPage({ pageNo: 1, pageSize: 999 });
    detailList.value = res.list;
  } finally {
    loading.value = false;
  }
}

onMounted(() => loadData());
</script>

<style scoped>
.p-4 { padding: 1rem; }
.mb-4 { margin-bottom: 1rem; }
</style>
