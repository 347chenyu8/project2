<template>
  <div class="p-4">
    <a-card class="mb-4" title="任务发布管理">
      <a-form layout="vertical" :model="queryParams">
        <a-row :gutter="16">
          <a-col :xs="24" :sm="12" :md="8" :lg="6">
            <a-form-item label="任务标题">
              <a-input v-model:value="queryParams.title" placeholder="请输入任务标题" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8" :lg="6">
            <a-form-item label="所属项目">
              <a-select v-model:value="queryParams.projectId" placeholder="选择项目" allow-clear>
                <a-select-option v-for="item in projectList" :key="item.id" :value="item.id">
                  {{ item.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8" :lg="6">
            <a-form-item label="任务分类">
              <a-select v-model:value="queryParams.taskCategoryId" placeholder="请选择" allow-clear>
                <a-select-option v-for="item in categoryList" :key="item.id" :value="item.id">
                  {{ item.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8" :lg="6">
            <a-form-item label="发布方式">
              <a-select v-model:value="queryParams.publishMethod" placeholder="请选择" allow-clear>
                <a-select-option value="order_xiangmu">项目实施</a-select-option>
                <a-select-option value="order_shouqian">售前</a-select-option>
                <a-select-option value="claim">认领任务</a-select-option>
                <a-select-option value="active">主动任务</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="16" :lg="12">
            <div class="query-actions">
              <a-space wrap>
                <a-button type="primary" @click="handleQuery">查询</a-button>
                <a-button @click="resetQuery">重置</a-button>
                <a-button type="primary" class="create-button" @click="handleCreate">发起新任务</a-button>
              </a-space>
            </div>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card>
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
              <a-button type="link" size="small" @click="viewDetail(record.id)">查看</a-button>
              <template v-if="record.status === -1">
                <a-button type="link" size="small" @click="handleEdit(record.id)">编辑</a-button>
                <a-button type="link" size="small" danger @click="handleDelete(record.id)">删除</a-button>
              </template>
            </a-space>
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
  Card as ACard, Row as ARow, Col as ACol, Form as AForm,
  FormItem as AFormItem, Input as AInput, Select as ASelect,
  SelectOption as ASelectOption, Button as AButton, Space as ASpace,
  Table as ATable, Tag as ATag, message, Modal,
} from 'ant-design-vue';
import { getDictLabel } from '@vben/hooks';
import {
  getTaskPage, deleteTask,
  type WorkinghourTaskApi,
} from '#/api/workinghour/task';
import { getProjectApprovalSimpleList } from '#/api/workinghour/approval';
import { getCategorySimpleList } from '#/api/workinghour/category';

const router = useRouter();

const queryParams = ref<WorkinghourTaskApi.TaskPageReq>({
  pageNo: 1,
  pageSize: 10,
});

const tasks = ref<WorkinghourTaskApi.Task[]>([]);
const projectList = ref<any[]>([]);
const categoryList = ref<any[]>([]);
const loading = ref(false);
const pagination = ref({ current: 1, pageSize: 10, total: 0 });

const columns = [
  { title: '任务编码', dataIndex: 'code', key: 'code', width: 130 },
  { title: '任务标题', dataIndex: 'title', key: 'title' },
  { title: '所属项目', dataIndex: 'projectId', key: 'projectId', width: 120 },
  { title: '发布方式', dataIndex: 'publishMethod', key: 'publishMethod', width: 100 },
  { title: '优先级', dataIndex: 'priority', key: 'priority', width: 80 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: '申请时间', dataIndex: 'applyTime', key: 'applyTime', width: 160 },
  { title: '操作', key: 'action', width: 180 },
];

function statusColor(s?: number) {
  const v = s ?? -1;
  return v === -1 ? 'default' : v === 1 ? 'processing' : v === 2 ? 'green' : 'red';
}

function statusLabel(s?: number) {
  const v = s ?? -1;
  return { [-1]: '草稿', 1: '运行中', 2: '已通过', 3: '已拒绝', 4: '已取消' }[v] || String(v);
}

async function loadData() {
  loading.value = true;
  try {
    const res = await getTaskPage(queryParams.value);
    tasks.value = res.list;
    pagination.value.current = queryParams.value.pageNo;
    pagination.value.pageSize = queryParams.value.pageSize;
    pagination.value.total = res.total;
  } finally {
    loading.value = false;
  }
}

async function loadProjects() {
  try {
    projectList.value = await getProjectApprovalSimpleList();
  } catch { /* ignore */ }
}

async function loadCategories() {
  try {
    categoryList.value = await getCategorySimpleList();
  } catch { /* ignore */ }
}

function handleQuery() {
  queryParams.value.pageNo = 1;
  loadData();
}

function resetQuery() {
  queryParams.value = { pageNo: 1, pageSize: 10 };
  pagination.value.current = 1;
  pagination.value.pageSize = 10;
  loadData();
}

function handleTableChange(p: any) {
  queryParams.value.pageNo = p.current;
  queryParams.value.pageSize = p.pageSize;
  loadData();
}

function handleCreate() {
  router.push({ path: '/workinghour/task/create', query: { mode: 'create' } });
}

function handleEdit(id: number) {
  router.push({ path: '/workinghour/task/create', query: { mode: 'edit', id: String(id) } });
}

function viewDetail(id: number) {
  router.push({ path: '/workinghour/task/detail', query: { id: String(id) } });
}

async function handleDelete(id: number) {
  Modal.confirm({
    title: '确认删除',
    content: '确定要删除该任务吗？',
    onOk: async () => {
      await deleteTask(id);
      message.success('删除成功');
      loadData();
    },
  });
}

onMounted(() => {
  loadProjects();
  loadCategories();
  loadData();
});
</script>

<style scoped>
.p-4 { padding: 1rem; }
.mb-4 { margin-bottom: 1rem; }
.query-actions { padding-top: 30px; }
.create-button { background-color: #52c41a; border-color: #52c41a; }
</style>
