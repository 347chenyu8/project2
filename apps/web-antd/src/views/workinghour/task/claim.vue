<template>
  <div class="p-4">
    <!-- 查询区 -->
    <a-card class="mb-4" title="任务认领大厅">
      <a-form layout="vertical" :model="queryParams">
        <a-row :gutter="16">
          <a-col :xs="24" :sm="12" :md="6" :lg="5">
            <a-form-item label="任务标题">
              <a-input v-model:value="queryParams.title" placeholder="请输入任务标题" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="6" :lg="5">
            <a-form-item label="所属项目">
              <a-select v-model:value="queryParams.projectId" placeholder="选择项目" allow-clear>
                <a-select-option v-for="item in projectList" :key="item.id" :value="item.id">
                  {{ item.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="6" :lg="5">
            <a-form-item label="任务类型">
              <a-select v-model:value="queryParams.taskType" placeholder="请选择" allow-clear>
                <a-select-option value="售前任务">售前任务</a-select-option>
                <a-select-option value="实施任务">实施任务</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="6" :lg="4">
            <a-form-item label="优先级">
              <a-select v-model:value="queryParams.priority" placeholder="请选择" allow-clear>
                <a-select-option value="高">高</a-select-option>
                <a-select-option value="中">中</a-select-option>
                <a-select-option value="低">低</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="6" :lg="5">
            <div style="padding-top: 30px;">
              <a-space>
                <a-button type="primary" @click="handleQuery">查询</a-button>
                <a-button @click="resetQuery">重置</a-button>
              </a-space>
            </div>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <!-- 可认领任务列表 -->
    <a-card title="待认领任务列表（仅展示发布方式为认领，且尚未被认领的任务）">
      <a-table
        :columns="columns"
        :data-source="tasks"
        :row-key="record => record.id"
        :pagination="{ pageSize: 10 }"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="viewDetail(record.id)">认领任务</a-button>
            </a-space>
          </template>
          <template v-else-if="column.key === 'priority'">
            <a-tag :color="record.priority === '高' ? 'red' : (record.priority === '中' ? 'blue' : 'default')">
              {{ record.priority }}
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
} from 'ant-design-vue';
import { taskService, projectService, type IncentiveTask } from '../mockData';

const router = useRouter();

const queryParams = ref({
  title: '',
  projectId: undefined,
  taskType: undefined,
  priority: undefined
});

const tasks = ref<IncentiveTask[]>([]);
const projectList = ref<any[]>([]);

const columns = [
  { title: '任务标题', dataIndex: 'title', key: 'title' },
  { title: '所属项目', dataIndex: 'projectName', key: 'projectName' },
  { title: '任务类型', dataIndex: 'taskType', key: 'taskType', width: 120 },
  { title: '优先级', dataIndex: 'priority', key: 'priority', width: 90 },
  { title: '发布人', dataIndex: 'publisher', key: 'publisher', width: 100 },
  { title: '预估工时', dataIndex: 'estimatedHours', key: 'estimatedHours', width: 100 },
  { title: '发布时间', dataIndex: 'publishTime', key: 'publishTime', width: 160 },
  { title: '操作', key: 'action', width: 160 }
];

function loadData() {
  projectList.value = projectService.getProjects();
  // 仅查询状态为待认领的任务
  let list = taskService.getIncentiveTasks().filter(t => t.status === '待认领');

  if (queryParams.value.title) {
    list = list.filter(t => t.title.includes(queryParams.value.title));
  }
  if (queryParams.value.projectId) {
    list = list.filter(t => t.projectId === queryParams.value.projectId);
  }
  if (queryParams.value.taskType) {
    list = list.filter(t => t.taskType === queryParams.value.taskType);
  }
  if (queryParams.value.priority) {
    list = list.filter(t => t.priority === queryParams.value.priority);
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
    priority: undefined
  };
  loadData();
}

function viewDetail(id: number) {
  router.push({ path: '/task-manage/detail', query: { id: String(id), mode: 'process' } });
}

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.mb-4 {
  margin-bottom: 1rem;
}
.pb-2 {
  padding-bottom: 0.5rem;
}
.p-4 {
  padding: 1rem;
}
.font-bold {
  font-weight: 700;
}
.text-secondary {
  color: rgba(0, 0, 0, 0.45);
}
</style>
