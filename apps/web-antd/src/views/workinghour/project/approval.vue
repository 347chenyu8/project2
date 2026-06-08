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
          <a-col :xs="24" :sm="12" :md="8" :lg="6">
            <a-form-item label="审批状态">
              <a-select v-model:value="queryParams.status" placeholder="请选择" allow-clear>
                <a-select-option value="draft">草稿</a-select-option>
                <a-select-option value="pending_dept">待二级部门负责人审批</a-select-option>
                <a-select-option value="pending_manager">待部门负责人审批</a-select-option>
                <a-select-option value="approved">已通过</a-select-option>
                <a-select-option value="rejected">已驳回</a-select-option>
              </a-select>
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
              <a-button v-if="record.status === 'draft'" type="link" size="small" @click="handleEdit(record)">编辑</a-button>
              <a-popconfirm
                v-if="record.status === 'draft'"
                title="确认删除该草稿吗？"
                ok-text="确认"
                cancel-text="取消"
                @confirm="handleDelete(record.id)"
              >
                <a-button type="link" size="small" danger>删除</a-button>
              </a-popconfirm>
            </a-space>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">
              {{ getStatusLabel(record.status) }}
            </a-tag>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue';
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
  Tag as ATag,
  Popconfirm as APopconfirm,
  message,
} from 'ant-design-vue';
import { approvalService, DICTIONARY, type ProjectApproval } from '../mockData';

const router = useRouter();

const queryParams = ref({
  code: '',
  name: '',
  customerUnit: undefined,
  applicant: '',
  status: undefined,
});

const approvals = ref<ProjectApproval[]>([]);

const columns = [
  { title: '项目编码', dataIndex: 'code', key: 'code' },
  { title: '项目名称', dataIndex: 'name', key: 'name' },
  { title: '客户单位', dataIndex: 'customerUnit', key: 'customerUnit' },
  { title: '申请人', dataIndex: 'applicant', key: 'applicant' },
  { title: '申请部门', dataIndex: 'applyDept', key: 'applyDept' },
  { title: '申请时间', dataIndex: 'applyTime', key: 'applyTime' },
  { title: '审批状态', dataIndex: 'status', key: 'status' },
  { title: '操作', key: 'action', width: 180 },
];

function loadApprovals() {
  let list = approvalService.getApprovals();
  if (queryParams.value.code) {
    list = list.filter((item) => item.code.includes(queryParams.value.code));
  }
  if (queryParams.value.name) {
    list = list.filter((item) => item.name.includes(queryParams.value.name));
  }
  if (queryParams.value.customerUnit) {
    list = list.filter((item) => item.customerUnit === queryParams.value.customerUnit);
  }
  if (queryParams.value.applicant) {
    list = list.filter((item) => item.applicant.includes(queryParams.value.applicant));
  }
  if (queryParams.value.status) {
    list = list.filter((item) => item.status === queryParams.value.status);
  }
  approvals.value = list;
}

function handleQuery() {
  loadApprovals();
}

function resetQuery() {
  queryParams.value = {
    code: '',
    name: '',
    customerUnit: undefined,
    applicant: '',
    status: undefined,
  };
  loadApprovals();
}

function navigateToForm(mode: 'create' | 'edit' | 'view', id?: number) {
  router.push({
    path: '/project-manage/project-approval-form',
    query: {
      mode,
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

function handleDelete(id: number) {
  approvalService.deleteApproval(id);
  message.success('草稿已删除');
  loadApprovals();
}

function getStatusColor(status: string) {
  switch (status) {
    case 'draft': return 'default';
    case 'pending_dept': return 'orange';
    case 'pending_manager': return 'processing';
    case 'approved': return 'green';
    case 'rejected': return 'red';
    default: return 'default';
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case 'draft': return '草稿';
    case 'pending_dept': return '待二级部门负责人审批';
    case 'pending_manager': return '待部门负责人审批';
    case 'approved': return '已通过';
    case 'rejected': return '已驳回';
    default: return status;
  }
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
