<template>
  <Page :header="false">
    <div class="mx-auto max-w-[1600px] px-4 py-8">
      <!-- Integrated Header -->
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">任务工作台</h1>
        <p class="text-sm text-gray-500">双视图并行管理：左侧为您发起的申请，右侧为您需办理的任务</p>
      </div>

      <div class="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <!-- Left: My Applications -->
        <div class="flex flex-col gap-4">
          <div class="flex items-center justify-between px-2">
            <div class="flex items-center gap-2">
               <div class="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center shadow-sm shadow-blue-500/20">
                 <i class="lucide-send w-4 h-4"></i>
               </div>
               <h2 class="text-lg font-bold text-gray-800 dark:text-gray-200">我申请的</h2>
            </div>
            <span class="text-xs font-medium text-gray-400 bg-gray-100 dark:bg-zinc-800 px-2 py-1 rounded-md">
              共 {{ paginationApply.total }} 项
            </span>
          </div>
          <div class="table-container min-h-[450px]">
            <a-card :bordered="false" class="shadow-sm rounded-xl overflow-hidden border border-gray-100 dark:border-zinc-800 h-full">
              <a-table
                :columns="columns"
                :data-source="applyTasks"
                :row-key="(record) => record.id"
                :pagination="{ ...paginationApply, position: ['bottomRight'], size: 'small' }"
                :loading="loadingApply"
                @change="handleTableChangeApply"
                size="small"
                class="custom-table compact-view fixed-pagination-table"
              >
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'action'">
                    <a-button type="link" size="small" @click="viewDetail(record.id)" class="text-blue-500 p-0 font-medium">详情</a-button>
                  </template>
                  <template v-else-if="column.key === 'priority'">
                    <div :class="['priority-dot', record.priority]"></div>
                  </template>
                  <template v-else-if="column.key === 'status'">
                    <a-tag :color="statusColor(record.status)" class="status-tag-mini">{{ statusLabel(record.status) }}</a-tag>
                  </template>
                  <template v-else-if="column.key === 'title'">
                     <span class="text-gray-700 dark:text-gray-300 font-medium truncate inline-block max-w-[150px]" :title="record.title">{{ record.title }}</span>
                  </template>
                </template>
              </a-table>
            </a-card>
          </div>
        </div>

        <!-- Right: My Tasks (Todo) -->
        <div class="flex flex-col gap-4">
          <div class="flex items-center justify-between px-2">
            <div class="flex items-center gap-2">
               <div class="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-sm shadow-amber-500/20">
                 <i class="lucide-clipboard-check w-4 h-4"></i>
               </div>
               <h2 class="text-lg font-bold text-gray-800 dark:text-gray-200">我办理的</h2>
            </div>
            <span class="text-xs font-medium text-gray-400 bg-gray-100 dark:bg-zinc-800 px-2 py-1 rounded-md">
              共 {{ paginationTodo.total }} 项
            </span>
          </div>
          <div class="table-container min-h-[450px]">
            <a-card :bordered="false" class="shadow-sm rounded-xl overflow-hidden border border-gray-100 dark:border-zinc-800 h-full">
              <a-table
                :columns="columns"
                :data-source="todoTasks"
                :row-key="(record) => record.id"
                :pagination="{ ...paginationTodo, position: ['bottomRight'], size: 'small' }"
                :loading="loadingTodo"
                @change="handleTableChangeTodo"
                size="small"
                class="custom-table compact-view fixed-pagination-table"
              >
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'action'">
                    <a-button type="link" size="small" @click="viewDetail(record.id)" class="text-blue-500 p-0 font-medium">详情</a-button>
                  </template>
                  <template v-else-if="column.key === 'priority'">
                    <div :class="['priority-dot', record.priority]"></div>
                  </template>
                  <template v-else-if="column.key === 'status'">
                    <a-tag :color="statusColor(record.status)" class="status-tag-mini">{{ statusLabel(record.status) }}</a-tag>
                  </template>
                  <template v-else-if="column.key === 'title'">
                     <span class="text-gray-700 dark:text-gray-300 font-medium truncate inline-block max-w-[150px]" :title="record.title">{{ record.title }}</span>
                  </template>
                </template>
              </a-table>
            </a-card>
          </div>
        </div>
      </div>
    </div>
  </Page>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  Card as ACard,
  Table as ATable, Tag as ATag, Button as AButton,
} from 'ant-design-vue';
import { Page } from '@vben/common-ui';
import {
  getMyApplyPage, getMyTodoPage,
  type WorkinghourTaskApi,
} from '#/api/workinghour/task';

const router = useRouter();

const loadingApply = ref(false);
const applyTasks = ref<WorkinghourTaskApi.Task[]>([]);
const paginationApply = ref({ current: 1, pageSize: 8, total: 0 });

const loadingTodo = ref(false);
const todoTasks = ref<WorkinghourTaskApi.Task[]>([]);
const paginationTodo = ref({ current: 1, pageSize: 8, total: 0 });

const columns = [
  { title: '标题', dataIndex: 'title', key: 'title' },
  { title: 'P', dataIndex: 'priority', key: 'priority', width: 40, align: 'center' as const },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80, align: 'center' as const },
  { title: '操作', key: 'action', width: 70, align: 'center' as const },
];

function statusColor(s?: number) {
  const v = s ?? -1;
  return v === -1 ? 'default' : v === 1 ? 'blue' : v === 2 ? 'green' : 'red';
}

function statusLabel(s?: number) {
  const v = s ?? -1;
  return { [-1]: '草稿', 1: '运行', 2: '通过', 3: '拒绝', 4: '取消' }[v] || String(v);
}

async function loadApplyData() {
  loadingApply.value = true;
  try {
    const res = await getMyApplyPage({
      pageNo: paginationApply.value.current,
      pageSize: paginationApply.value.pageSize,
    });
    applyTasks.value = res.list || [];
    paginationApply.value.total = res.total || 0;
  } finally {
    loadingApply.value = false;
  }
}

async function loadTodoData() {
  loadingTodo.value = true;
  try {
    const res = await getMyTodoPage({
      pageNo: paginationTodo.value.current,
      pageSize: paginationTodo.value.pageSize,
    });
    todoTasks.value = res.list || [];
    paginationTodo.value.total = res.total || 0;
  } finally {
    loadingTodo.value = false;
  }
}

function handleTableChangeApply(p: any) {
  paginationApply.value.current = p.current;
  loadApplyData();
}

function handleTableChangeTodo(p: any) {
  paginationTodo.value.current = p.current;
  loadTodoData();
}

function viewDetail(id: number) {
  router.push({ path: '/workinghour/task/detail', query: { id: String(id) } });
}

onMounted(() => {
  loadApplyData();
  loadTodoData();
});
</script>

<style scoped>
.custom-table :deep(.ant-table-thead > tr > th) {
  background-color: #f9fafb;
  font-size: 11px;
  color: #9ca3af;
  text-transform: uppercase;
  letter-spacing: 0.025em;
}

:deep(.dark) .custom-table :deep(.ant-table-thead > tr > th) {
  background-color: #18181b;
}

.fixed-pagination-table :deep(.ant-table-pagination) {
  margin: 12px 16px !important;
  margin-top: auto !important;
}

.fixed-pagination-table :deep(.ant-spin-container) {
  display: flex;
  min-height: 410px;
  flex-direction: column;
}

.fixed-pagination-table :deep(.ant-table) {
  flex: 1;
}

.fixed-pagination-table :deep(.ant-table-container) {
  min-height: 330px;
}

.table-container { width: 100%; }

:deep(.ant-card-body) {
  padding: 0;
}

.priority-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin: 0 auto;
}
.priority-dot.high { background-color: #ef4444; box-shadow: 0 0 8px rgba(239, 68, 68, 0.4); }
.priority-dot.medium { background-color: #3b82f6; }
.priority-dot.low { background-color: #9ca3af; }

.status-tag-mini {
  font-size: 10px;
  padding: 0 4px;
  line-height: 16px;
  border-radius: 4px;
  border: none;
}

.compact-view :deep(.ant-table-row) {
  transition: all 0.2s;
}

.compact-view :deep(.ant-table-row:hover) {
  background-color: #f9fafb;
}

:deep(.dark) .compact-view :deep(.ant-table-row:hover) {
  background-color: #18181b;
}
</style>
