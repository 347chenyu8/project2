<template>
  <div class="p-4">
    <a-card class="mb-4" title="项目立项管理">
      <a-form layout="vertical" :model="queryParams">
        <a-row :gutter="16">
          <a-col :xs="24" :sm="12" :md="8" :lg="6">
            <a-form-item label="项目编码">
              <a-input v-model:value="queryParams.code" placeholder="请输入项目编码" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8" :lg="6">
            <a-form-item label="项目名称">
              <a-input v-model:value="queryParams.name" placeholder="请输入项目名称" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8" :lg="6">
            <a-form-item label="客户单位">
              <a-select v-model:value="queryParams.customerUnit" placeholder="请选择" allow-clear>
                <a-select-option v-for="item in DICTIONARY.customerUnits" :key="item" :value="item">
                  {{ item }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8" :lg="6">
            <a-form-item label="申请人">
              <a-input v-model:value="queryParams.applicant" placeholder="请输入申请人" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="16" :lg="12">
            <div class="query-actions">
              <a-space wrap>
                <a-button type="primary" @click="handleQuery">查询</a-button>
                <a-button @click="resetQuery">重置</a-button>
                <a-button type="primary" class="create-button" @click="handleCreate">新增立项申请</a-button>
              </a-space>
            </div>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card>
      <a-table
        :columns="columns"
        :data-source="approvals"
        :row-key="record => record.id"
        :pagination="{ pageSize: 10 }"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="handleView(record)">查看</a-button>
              <a-button type="link" size="small" @click="handleEdit(record)">编辑</a-button>
              <a-popconfirm
                title="确认删除该记录吗？"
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
</template>

<script lang="ts" setup>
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
  message,
} from 'ant-design-vue';
import {
  deleteProjectApproval,
  getProjectApprovalPage,
  type WorkinghourApprovalApi,
} from '#/api/workinghour/approval';

import { DICTIONARY } from '../mockData';

const router = useRouter();

const queryParams = ref({
  code: '',
  name: '',
  customerUnit: undefined,
  applicant: '',
  status: undefined,
});

const approvals = ref<WorkinghourApprovalApi.ProjectApproval[]>([]);

const columns = [
  { title: '项目编码', dataIndex: 'code', key: 'code' },
  { title: '项目名称', dataIndex: 'name', key: 'name' },
  { title: '客户单位', dataIndex: 'customerUnit', key: 'customerUnit' },
  { title: '申请人', dataIndex: 'applicant', key: 'applicant' },
  { title: '申请部门', dataIndex: 'applyDept', key: 'applyDept' },
  { title: '申请时间', dataIndex: 'applyTime', key: 'applyTime' },
  { title: '操作', key: 'action', width: 180 },
];

async function loadApprovals() {
  const result = await getProjectApprovalPage({
    pageNo: 1,
    pageSize: 100,
    code: queryParams.value.code || undefined,
    name: queryParams.value.name || undefined,
    customerUnit: queryParams.value.customerUnit,
    applicant: queryParams.value.applicant || undefined,
    status: queryParams.value.status,
  });
  approvals.value = result.list || [];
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
      ? '/project-manage/project-approval/detail'
      : '/project-manage/project-approval/create';
  router.push({
    path,
    query: {
      ...(id ? { id: String(id) } : {}),
    },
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

<style scoped>
.mb-4 {
  margin-bottom: 1rem;
}
.query-actions {
  padding-top: 30px;
}
.create-button {
  background-color: #52c41a;
  border-color: #52c41a;
}
</style>
