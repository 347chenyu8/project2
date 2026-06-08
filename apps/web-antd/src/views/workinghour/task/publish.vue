<template>
  <div class="p-4">
    <a-row :gutter="16" class="mb-4">
      <a-col :span="6">
        <a-card size="small">
          <a-statistic title="本月发布任务" :value="stats.publishedCount" suffix="个" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card size="small">
          <a-statistic title="已完成任务" :value="stats.completedCount" suffix="个" :value-style="{ color: '#52c41a' }" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card size="small">
          <a-statistic title="预估总工时" :value="stats.totalEstimatedHours" suffix="小时" :value-style="{ color: '#1890ff' }" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card size="small">
          <a-statistic title="预估激励" :value="stats.estimatedIncentive" suffix="元" :value-style="{ color: '#fa8c16' }" />
        </a-card>
      </a-col>
    </a-row>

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
            <a-form-item label="任务类型">
              <a-select v-model:value="queryParams.taskType" placeholder="请选择" allow-clear>
                <a-select-option value="售前任务">售前任务</a-select-option>
                <a-select-option value="实施任务">实施任务</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8" :lg="6">
            <a-form-item label="流程状态">
              <a-select v-model:value="queryParams.status" placeholder="请选择" allow-clear>
                <a-select-option value="待认领">待认领</a-select-option>
                <a-select-option value="待确认工时">待确认工时</a-select-option>
                <a-select-option value="进行中">进行中</a-select-option>
                <a-select-option value="待评价">待评价</a-select-option>
                <a-select-option value="已完成">已完成</a-select-option>
                <a-select-option value="已退回">已退回</a-select-option>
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
        :row-key="record => record.id"
        :pagination="{ pageSize: 10 }"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="viewDetail(record.id)">查看</a-button>
              <a-button type="link" size="small" @click="handleEdit(record.id)">编辑</a-button>
              <a-button
                v-if="['待确认工时', '待评价'].includes(record.status)"
                type="link"
                size="small"
                @click="openApproveDrawer(record)"
              >
                审批
              </a-button>
            </a-space>
          </template>
          <template v-else-if="column.key === 'priority'">
            <a-tag :color="record.priority === '高' ? 'red' : record.priority === '中' ? 'blue' : 'default'">
              {{ record.priority }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'currentNode'">
            <a-tag :color="getStatusColor(record.status)">{{ record.currentNode }}</a-tag>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-drawer :visible="approveDrawerVisible" title="任务审批" :width="520" @close="approveDrawerVisible = false">
      <div v-if="selectedTask">
        <a-descriptions :column="1" bordered size="small" class="mb-4">
          <a-descriptions-item label="任务标题">{{ selectedTask.title }}</a-descriptions-item>
          <a-descriptions-item label="所属项目">{{ selectedTask.projectName }}</a-descriptions-item>
          <a-descriptions-item label="当前流程">{{ selectedTask.currentNode }}</a-descriptions-item>
          <a-descriptions-item label="办理人">{{ selectedTask.assignee || '-' }}</a-descriptions-item>
        </a-descriptions>

        <a-form layout="vertical">
          <a-form-item v-if="selectedTask.status === '待评价'" label="满意度评价" required>
            <a-select v-model:value="approvalModel.satisfaction">
              <a-select-option value="非常满意">非常满意</a-select-option>
              <a-select-option value="满意">满意</a-select-option>
              <a-select-option value="一般">一般</a-select-option>
              <a-select-option value="不满意">不满意</a-select-option>
              <a-select-option value="非常不满意">非常不满意</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="审批意见" required>
            <a-textarea v-model:value="approvalModel.opinion" :rows="4" placeholder="请输入审批意见" />
          </a-form-item>
        </a-form>
      </div>
      <template #footer>
        <div class="drawer-footer">
          <a-button @click="approveDrawerVisible = false">关闭</a-button>
          <template v-if="selectedTask?.status === '待确认工时'">
            <a-button danger @click="approveTask(false)">退回</a-button>
            <a-button type="primary" @click="approveTask(true)">通过</a-button>
          </template>
          <template v-else-if="selectedTask?.status === '待评价'">
            <a-button type="primary" @click="finishEvaluation">提交评价</a-button>
          </template>
        </div>
      </template>
    </a-drawer>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  Card as ACard,
  Row as ARow,
  Col as ACol,
  Statistic as AStatistic,
  Form as AForm,
  FormItem as AFormItem,
  Input as AInput,
  Select as ASelect,
  SelectOption as ASelectOption,
  Button as AButton,
  Space as ASpace,
  Table as ATable,
  Tag as ATag,
  Drawer as ADrawer,
  Descriptions as ADescriptions,
  DescriptionsItem as ADescriptionsItem,
  Textarea as ATextarea,
  message,
} from 'ant-design-vue';
import { projectService, taskService, type IncentiveTask } from '../mockData';

const router = useRouter();

const queryParams = ref({
  title: '',
  projectId: undefined,
  taskType: undefined,
  status: undefined,
});

const tasks = ref<IncentiveTask[]>([]);
const projectList = ref<any[]>([]);
const approveDrawerVisible = ref(false);
const selectedTask = ref<IncentiveTask | null>(null);
const approvalModel = ref({
  opinion: '',
  satisfaction: '满意',
});

const columns = [
  { title: '任务编码', dataIndex: 'code', key: 'code', width: 130 },
  { title: '任务标题', dataIndex: 'title', key: 'title' },
  { title: '所属项目', dataIndex: 'projectName', key: 'projectName' },
  { title: '任务类型', dataIndex: 'taskType', key: 'taskType', width: 100 },
  { title: '发布类型', dataIndex: 'publishType', key: 'publishType', width: 100 },
  { title: '优先级', dataIndex: 'priority', key: 'priority', width: 80 },
  { title: '当前流程', dataIndex: 'currentNode', key: 'currentNode', width: 160 },
  { title: '发布时间', dataIndex: 'publishTime', key: 'publishTime', width: 160 },
  { title: '操作', key: 'action', width: 180 },
];

const stats = computed(() => {
  const list = tasks.value;
  const totalCompletedHours = list.filter((item) => item.status === '已完成').reduce((sum, item) => sum + (item.finalHours || 0), 0);
  return {
    publishedCount: list.length,
    completedCount: list.filter((item) => item.status === '已完成').length,
    totalEstimatedHours: list.reduce((sum, item) => sum + (item.estimatedHours || 0), 0),
    estimatedIncentive: Math.round(totalCompletedHours * 120),
  };
});

function loadData() {
  projectList.value = projectService.getProjects();
  let list = taskService.getIncentiveTasks();
  if (queryParams.value.title) {
    list = list.filter((item) => item.title.includes(queryParams.value.title));
  }
  if (queryParams.value.projectId) {
    list = list.filter((item) => item.projectId === queryParams.value.projectId);
  }
  if (queryParams.value.taskType) {
    list = list.filter((item) => item.taskType === queryParams.value.taskType);
  }
  if (queryParams.value.status) {
    list = list.filter((item) => item.status === queryParams.value.status);
  }
  tasks.value = list;
}

function handleQuery() {
  loadData();
}

function resetQuery() {
  queryParams.value = {
    title: '',
    projectId: undefined,
    taskType: undefined,
    status: undefined,
  };
  loadData();
}

function handleCreate() {
  router.push({ path: '/task-manage/publish-form', query: { mode: 'create' } });
}

function handleEdit(id: number) {
  router.push({ path: '/task-manage/publish-form', query: { mode: 'edit', id: String(id) } });
}

function viewDetail(id: number) {
  router.push({ path: '/task-manage/detail', query: { id: String(id), mode: 'view' } });
}

function openApproveDrawer(record: any) {
  selectedTask.value = record;
  approvalModel.value = {
    opinion: '',
    satisfaction: record.satisfactionLabel || '满意',
  };
  approveDrawerVisible.value = true;
}

function approveTask(pass: boolean) {
  if (!selectedTask.value) return;
  if (!approvalModel.value.opinion) {
    message.warning('请填写审批意见');
    return;
  }
  const operator = selectedTask.value.taskType === '售前任务' ? '张三' : '赵六';
  taskService.confirmEstimatedHours(selectedTask.value.id, operator, pass, approvalModel.value.opinion);
  message.success(pass ? '审批通过' : '已退回');
  approveDrawerVisible.value = false;
  loadData();
}

function finishEvaluation() {
  if (!selectedTask.value || !approvalModel.value.opinion) {
    message.warning('请填写评价意见');
    return;
  }
  const operator = selectedTask.value.taskType === '售前任务' ? '张三' : '赵六';
  taskService.evaluateTask(selectedTask.value.id, operator, approvalModel.value.satisfaction, approvalModel.value.opinion);
  message.success('评价已提交');
  approveDrawerVisible.value = false;
  loadData();
}

function getStatusColor(status: string) {
  switch (status) {
    case '待认领': return 'orange';
    case '待确认工时': return 'purple';
    case '进行中': return 'processing';
    case '待评价': return 'warning';
    case '已完成': return 'green';
    case '已退回': return 'red';
    default: return 'default';
  }
}

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.p-4 {
  padding: 1rem;
}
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
.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
