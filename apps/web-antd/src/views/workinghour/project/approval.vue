<template>
  <Page :header="false">
    <div class="mx-auto max-w-7xl px-4 py-8">
      <!-- Integrated Header & Actions -->
      <div class="mb-8 flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">项目立项管理</h1>
          <p class="text-sm text-gray-500">管理全生命周期的项目申请、审批及合规性检查</p>
        </div>
        <a-button type="primary" size="large" @click="handleCreate" class="rounded-xl px-6 shadow-lg shadow-blue-500/30 flex items-center gap-2">
          <i class="lucide-plus w-5 h-5"></i>
          <span>新增立项申请</span>
        </a-button>
      </div>

      <div class="search-form-container mb-6">
        <a-card :bordered="false" class="shadow-sm rounded-xl border border-gray-100 dark:border-zinc-800">
          <a-form layout="vertical" :model="queryParams">
            <a-row :gutter="24">
              <a-col :xs="24" :sm="12" :md="8" :lg="6">
                <a-form-item label="项目编码">
                  <a-input v-model:value="queryParams.code" placeholder="输入编号搜索" allow-clear />
                </a-form-item>
              </a-col>
              <a-col :xs="24" :sm="12" :md="8" :lg="6">
                <a-form-item label="项目名称">
                  <a-input v-model:value="queryParams.name" placeholder="输入名称关键字" allow-clear />
                </a-form-item>
              </a-col>
              <a-col :xs="24" :sm="12" :md="8" :lg="6">
                <a-form-item label="客户单位">
                  <a-select v-model:value="queryParams.customerUnit" placeholder="全部客户" allow-clear>
                    <a-select-option v-for="opt in customerUnitOptions" :key="opt.value" :value="opt.value">
                      {{ opt.label }}
                    </a-select-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :xs="24" :sm="12" :md="8" :lg="6">
                <a-form-item label="申请人">
                  <a-input v-model:value="queryParams.applicant" placeholder="申请人姓名" allow-clear />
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
            :data-source="approvals"
            :row-key="record => record.id"
            :pagination="{ pageSize: 10, position: ['bottomRight'], showSizeChanger: true, showQuickJumper: true }"
            size="middle"
            class="custom-table fixed-pagination-table"
          >
            <template #bodyCell="{ column, record, text }">
              <template v-if="column.key === 'status'">
                <a-tag :color="getStatusColor(record.status)" class="rounded-md border-none px-3">
                  {{ getStatusLabel(record.status) }}
                </a-tag>
              </template>
              <template v-else-if="column.key === 'applyTime'">
                <span class="text-gray-500">{{ formatApplyTime(record.applyTime) }}</span>
              </template>
              <template v-else-if="column.key === 'code'">
                <span class="font-mono text-xs text-gray-400">{{ text }}</span>
              </template>
              <template v-else-if="column.key === 'name'">
                <span class="font-bold text-gray-800 dark:text-gray-200">{{ text }}</span>
              </template>
              <template v-else-if="column.key === 'action'">
                <a-space>
                  <a-button
                    v-if="record.status !== -1 && record.status !== 'draft' && record.status !== undefined && record.status !== null"
                    type="link"
                    size="small"
                    @click="handleView(record)"
                  >
                    查看
                  </a-button>
                  <a-button
                    v-if="record.status === -1 || record.status === 'draft' || record.status === undefined || record.status === null"
                    type="link"
                    size="small"
                    @click="handleEdit(record)"
                  >
                    编辑
                  </a-button>
                  <a-popconfirm
                    v-if="record.status === -1 || record.status === 'draft' || record.status === undefined || record.status === null"
                    title="确认删除该立项申请吗？"
                    ok-text="确认"
                    cancel-text="取消"
                    @confirm="handleDelete(record.id)"
                  >
                    <a-button type="link" size="small" danger>删除</a-button>
                  </a-popconfirm>
                </a-space>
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
  Card as ACard,
  Form as AForm,
  FormItem as AFormItem,
  Row as ARow,
  Col as ACol,
  Input as AInput,
  Select as ASelect,
  SelectOption as ASelectOption,
  Button as AButton,
  Space as ASpace,
  Table as ATable,
  Popconfirm as APopconfirm,
  Tag as ATag,
  message,
} from 'ant-design-vue';
import { getDictOptions } from '@vben/hooks';
import { Page } from '@vben/common-ui';
import {
  deleteProjectApproval,
  getProjectApprovalPage,
  type WorkinghourApprovalApi,
} from '#/api/workinghour/approval';

const router = useRouter();

const customerUnitOptions = getDictOptions('wh_project_customer');

const queryParams = ref({
  code: '',
  name: '',
  customerUnit: undefined,
  applicant: '',
  status: undefined,
});

const approvals = ref<WorkinghourApprovalApi.ProjectApproval[]>([]);

const STATUS_MAP: Record<number | string, { color: string; label: string }> = {
  '-1': { color: 'default', label: '草稿' },
  1: { color: 'processing', label: '审批中' },
  2: { color: 'success', label: '审批通过' },
  3: { color: 'error', label: '已驳回' },
  4: { color: 'warning', label: '已取消' },
  draft: { color: 'default', label: '草稿' },
  pending_dept: { color: 'processing', label: '审批中' },
  pending_manager: { color: 'processing', label: '审批中' },
  approved: { color: 'success', label: '审批通过' },
  rejected: { color: 'error', label: '已驳回' },
};

function getStatusLabel(status?: number | string) {
  if (status === undefined || status === null) return '草稿';
  return STATUS_MAP[status]?.label || '草稿';
}

function getStatusColor(status?: number | string) {
  if (status === undefined || status === null) return 'default';
  return STATUS_MAP[status]?.color || 'default';
}

function formatApplyTime(time?: any) {
  if (time === undefined || time === null) return '-';
  if (Array.isArray(time) && time.length >= 3) {
    const y = String(time[0]).padStart(4, '0');
    const m = String(time[1]).padStart(2, '0');
    const day = String(time[2]).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  if (typeof time === 'number') {
    const d = new Date(time);
    if (isNaN(d.getTime())) return '-';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  if (/^\d{4}-\d{2}-\d{2}/.test(time)) return time.substring(0, 10);
  const num = Number(time);
  if (!isNaN(num) && num > 0) return formatApplyTime(num);
  return String(time).substring(0, 10);
}

const columns: TableColumnType[] = [
  { title: '立项编码', dataIndex: 'code', key: 'code', width: 140 },
  { title: '项目名称', dataIndex: 'name', key: 'name', minWidth: 200 },
  { title: '客户单位', dataIndex: 'customerUnit', key: 'customerUnit', width: 180 },
  { title: '申请人', dataIndex: 'applicant', key: 'applicant', width: 120 },
  { title: '审批状态', dataIndex: 'status', key: 'status', width: 120 },
  { title: '申请时间', dataIndex: 'applyTime', key: 'applyTime', width: 150 },
  { title: '操作', key: 'action', width: 150, fixed: 'right' },
];

async function loadApprovals() {
  try {
    const result = await getProjectApprovalPage({
      pageNo: 1,
      pageSize: 100,
      code: queryParams.value.code || undefined,
      name: queryParams.value.name || undefined,
      customerUnit: queryParams.value.customerUnit,
      applicant: queryParams.value.applicant || undefined,
      status: queryParams.value.status,
    });
    const pageResult = result as typeof result & {
      records?: WorkinghourApprovalApi.ProjectApproval[];
    };
    approvals.value = pageResult.list || pageResult.records || [];
  } catch (e) {
    console.error('Failed to load approvals:', e);
    approvals.value = [];
  }
}

async function handleQuery() {
  await loadApprovals();
}

async function resetQuery() {
  queryParams.value = {
    code: '',
    name: '',
    customerUnit: undefined,
    applicant: '',
    status: undefined,
  };
  await loadApprovals();
}

function navigateToForm(mode: 'create' | 'edit' | 'view', id?: number) {
  const path =
    mode === 'view'
      ? '/workinghour/project/detail'
      : '/workinghour/project/create';
  router.push({
    path,
    query: {
      ...(id ? { id: String(id) } : {}),
      ...(mode === 'edit' ? { mode: 'edit' } : {}),
    },
  }).catch((err) => {
    console.error('Navigation failed:', err);
  });
}

function handleCreate() {
  navigateToForm('create');
}

function handleEdit(record: any) {
  navigateToForm('edit', record.id);
}

function handleView(record: any) {
  navigateToForm('view', record.id);
}

async function handleDelete(id: number) {
  await deleteProjectApproval(id);
  message.success('立项申请已删除');
  await loadApprovals();
}

onMounted(() => {
  loadApprovals();
});
</script>

<style scoped src="../styles/form-base.css"></style>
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
