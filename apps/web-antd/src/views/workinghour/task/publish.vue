<template>
  <Page :header="false">
    <div class="mx-auto max-w-7xl px-4 py-8">
      <!-- Integrated Header & Actions -->
      <div class="mb-8 flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">任务发布管理</h1>
          <p class="text-sm text-gray-500">发布、追踪及管理您的项目工时任务</p>
        </div>
        <a-button type="primary" size="large" @click="handleCreate" class="rounded-xl px-6 shadow-lg shadow-blue-500/30 flex items-center gap-2">
          <i class="lucide-plus w-5 h-5"></i>
          <span>发起新任务</span>
        </a-button>
      </div>

      <div class="search-form-container mb-6">
        <a-card :bordered="false" class="shadow-sm rounded-xl border border-gray-100 dark:border-zinc-800">
          <a-form layout="vertical" :model="queryParams">
            <a-row :gutter="24">
              <a-col :xs="24" :sm="12" :md="8" :lg="6">
                <a-form-item label="任务标题">
                  <a-input v-model:value="queryParams.title" placeholder="输入关键字搜索" allow-clear />
                </a-form-item>
              </a-col>
              <a-col :xs="24" :sm="12" :md="8" :lg="6">
                <a-form-item label="所属项目">
                  <a-select v-model:value="queryParams.projectId" placeholder="全部项目" allow-clear>
                    <a-select-option v-for="item in projectList" :key="item.id" :value="item.id">
                      {{ item.name }}
                    </a-select-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :xs="24" :sm="12" :md="8" :lg="6">
                <a-form-item label="任务分类">
                  <a-select v-model:value="queryParams.taskCategoryId" placeholder="全部类型" allow-clear>
                    <a-select-option v-for="item in categoryList" :key="item.id" :value="item.id">
                      {{ item.name }}
                    </a-select-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :xs="24" :sm="12" :md="8" :lg="6">
                <a-form-item label="发布方式">
                  <a-select v-model:value="queryParams.publishMethod" placeholder="全部方式" allow-clear>
                    <a-select-option value="order_xiangmu">项目实施</a-select-option>
                    <a-select-option value="order_shouqian">售前</a-select-option>
                    <a-select-option value="claim">认领任务</a-select-option>
                    <a-select-option value="active">主动任务</a-select-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :span="24">
                <div class="flex justify-end gap-3 mt-2">
                  <a-button @click="resetQuery" class="rounded-lg">重置</a-button>
                  <a-button type="primary" @click="handleQuery" class="rounded-lg px-8">查询</a-button>
                </div>
              </a-col>
            </a-row>
          </a-form>
        </a-card>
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
                  <a-button type="link" size="small" @click="viewDetail(record.id)" class="text-blue-500">查看</a-button>
                  <template v-if="record.status === -1">
                    <a-divider type="vertical" />
                    <a-button type="link" size="small" @click="handleEdit(record.id)">编辑</a-button>
                    <a-divider type="vertical" />
                    <a-button type="link" size="small" danger @click="handleDelete(record.id)">删除</a-button>
                  </template>
                </a-space>
              </template>
              <template v-else-if="column.key === 'publishMethod'">
                <span class="text-gray-600 dark:text-gray-400">{{ getDictLabel('wh_task_publish_type', record.publishMethod) }}</span>
              </template>
              <template v-else-if="column.key === 'priority'">
                <a-tag :color="record.priority === 'high' ? 'red' : record.priority === 'medium' ? 'blue' : 'default'" class="rounded-md">
                  {{ getDictLabel('wh_task_priority', record.priority) }}
                </a-tag>
              </template>
              <template v-else-if="column.key === 'status'">
                <a-badge :status="record.status === 2 ? 'success' : record.status === 1 ? 'processing' : 'default'" :text="statusLabel(record.status)" />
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
import {
  Card as ACard, Row as ARow, Col as ACol, Form as AForm,
  FormItem as AFormItem, Input as AInput, Select as ASelect,
  SelectOption as ASelectOption, Button as AButton, Space as ASpace,
  Table as ATable, Tag as ATag, Badge as ABadge, Divider as ADivider, message, Modal,
} from 'ant-design-vue';
import { Page } from '@vben/common-ui';
import { getDictLabel } from '@vben/hooks';
import {
  getTaskPage, deleteTask,
  type WorkinghourTaskApi,
} from '#/api/workinghour/task';
import { getProjectApprovalSimpleList } from '#/api/workinghour/approval';

const router = useRouter();
const loading = ref(false);
const tasks = ref<WorkinghourTaskApi.Task[]>([]);
const projectList = ref<any[]>([]);
const categoryList = ref<any[]>([]);

const queryParams = ref({
  title: undefined,
  projectId: undefined,
  taskCategoryId: undefined,
  publishMethod: undefined,
});

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
});

const columns: TableColumnType[] = [
  { title: '任务标题', dataIndex: 'title', key: 'title', minWidth: 200 },
  { title: '发布方式', dataIndex: 'publishMethod', key: 'publishMethod', width: 120 },
  { title: '优先级', dataIndex: 'priority', key: 'priority', width: 100 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 120 },
  { title: '申请人', dataIndex: 'applicant', key: 'applicant', width: 120 },
  { title: '申请时间', dataIndex: 'applyTime', key: 'applyTime', width: 150 },
  { title: '操作', key: 'action', width: 180, fixed: 'right' },
];

function statusLabel(s?: number) {
  const v = s ?? -1;
  return { [-1]: '草稿', 1: '运行中', 2: '已通过', 3: '已拒绝', 4: '已取消' }[v] || String(v);
}

async function loadData() {
  loading.value = true;
  try {
    const res = await getTaskPage({
      ...queryParams.value,
      pageNo: pagination.value.current,
      pageSize: pagination.value.pageSize,
    });
    tasks.value = res.list;
    pagination.value.total = res.total;
  } finally {
    loading.value = false;
  }
}

async function loadProjects() {
  try {
    projectList.value = await getProjectApprovalSimpleList();
  } catch (e) {
    projectList.value = [];
  }
}

function handleQuery() { pagination.value.current = 1; loadData(); }
function resetQuery() {
  queryParams.value = { title: undefined, projectId: undefined, taskCategoryId: undefined, publishMethod: undefined };
  handleQuery();
}
function handleTableChange(p: any) {
  pagination.value.current = p.current;
  pagination.value.pageSize = p.pageSize;
  loadData();
}
function handleCreate() { router.push('/workinghour/task/create'); }
function handleEdit(id: number) { router.push({ path: '/workinghour/task/create', query: { id: String(id), mode: 'edit' } }); }
function viewDetail(id: number) { router.push({ path: '/workinghour/task/detail', query: { id: String(id) } }); }
async function handleDelete(id: number) {
  Modal.confirm({
    title: '确认删除', content: '删除后不可恢复，是否继续？',
    onOk: async () => { await deleteTask(id); message.success('删除成功'); loadData(); },
  });
}

onMounted(() => { loadProjects(); loadData(); });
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

.table-wrapper {
  width: 100%;
}

:deep(.ant-card-body) {
  padding: 24px;
}
</style>
