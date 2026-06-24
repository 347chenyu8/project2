<template>
  <div class="p-4">
    <!-- 未选择项目时的拦截 -->
    <div v-if="!currentProjectId" class="p-4">
      <a-card class="text-center" style="margin-top: 100px; padding: 40px 0;">
        <a-result
          status="warning"
          title="请先选择一个项目进行管理"
          sub-title="项目主计划管理需要在具体的项目上下文中进行，请先选择一个项目。"
        >
          <template #extra>
            <a-space>
              <a-select v-model:value="tempProjectId" style="width: 300px" placeholder="请选择要管理的项目">
                <a-select-option v-for="item in projectList" :key="item.id" :value="item.id">
                  {{ item.name }}
                </a-select-option>
              </a-select>
              <a-button type="primary" @click="confirmProject">确定</a-button>
              <a-button @click="goToMyProjects">前往我的项目</a-button>
            </a-space>
          </template>
        </a-result>
      </a-card>
    </div>

    <!-- 正常页面内容 -->
    <div v-else>
      <!-- 项目信息条 -->
      <a-card class="mb-4 current-project-card" size="small">
        <div class="flex justify-between items-center" style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <span class="text-secondary">当前管理项目：</span>
            <span class="font-bold text-lg text-primary">{{ currentProject?.name }}</span>
            <a-tag color="blue" class="ml-2">{{ currentProject?.code }}</a-tag>
          </div>
          <div>
            <a-space>
              <a-select v-model:value="switchingProjectId" style="width: 250px" placeholder="切换项目" size="small" @change="switchProject">
                <a-select-option v-for="item in projectList" :key="item.id" :value="item.id">
                  {{ item.name }}
                </a-select-option>
              </a-select>
              <a-button size="small" @click="clearContext">清除当前选定</a-button>
            </a-space>
          </div>
        </div>
      </a-card>

      <!-- 查询区 -->
      <a-card class="mb-4" size="small">
        <a-form layout="inline" :model="queryParams">
          <a-form-item label="任务名称">
            <a-input v-model:value="queryParams.name" placeholder="搜索任务标题" allow-clear />
          </a-form-item>
          <a-form-item>
            <a-space>
              <a-button type="primary" @click="handleQuery">过滤</a-button>
              <a-button @click="resetQuery">重置</a-button>
            </a-space>
          </a-form-item>
        </a-form>
      </a-card>

      <!-- 里程碑计划分组展示 -->
      <div v-if="groupedMilestones.length === 0" class="text-center p-8 bg-white border rounded">
        暂无里程碑计划，请先在【里程碑】菜单中配置里程碑！
      </div>

      <div v-else>
        <a-collapse v-model:activeKey="activeCollapseKeys" class="mb-4 bg-white">
          <a-collapse-panel
            v-for="g in groupedMilestones"
            :key="String(g.milestone.id)"
          >
            <!-- 折叠面板标题（里程碑概要） -->
            <template #header>
              <div style="display: flex; justify-content: space-between; width: 100%; align-items: center; padding-right: 20px;">
                <div>
                  <span class="font-bold text-base text-primary mr-2">{{ g.milestone.name }}</span>
                  <a-tag :color="g.milestone.status === '已完成' ? 'green' : (g.milestone.status === '进行中' ? 'blue' : 'default')">
                    {{ g.milestone.status }}
                  </a-tag>
                  <a-tag v-if="(g.milestone.paymentPercent ?? 0) > 0" color="warning" class="ml-1">付款节点 {{ g.milestone.paymentPercent }}%</a-tag>
                </div>
                <div class="milestone-meta">
                  周期：{{ toDateStr(g.milestone.startDate) }} 至 {{ toDateStr(g.milestone.endDate) }}
                  <a-divider type="vertical" />
                  任务：<strong>{{ g.tasks.length }}</strong> 项
                  <a-divider type="vertical" />
                  <a-button type="primary" size="small" @click.stop="g.milestone.id != null && handleAddTask(g.milestone.id)">
                    新增任务
                  </a-button>
                </div>
              </div>
            </template>

            <!-- 任务列表表格 -->
            <a-table
              size="small"
              :columns="columns"
              :data-source="g.tasks"
              :row-key="record => record.id"
              :pagination="false"
            >
              <template #bodyCell="{ column, record, index: rIndex }">
                <template v-if="column.key === 'index'">
                  <span>{{ rIndex + 1 }}</span>
                </template>
                <template v-else-if="column.key === 'title'">
                  <span>{{ record.title }}</span>
                </template>
                <template v-else-if="column.key === 'publishMethod'">
                  {{ publishMethodOptions.find(o => o.value === record.publishMethod)?.label || record.publishMethod }}
                </template>
                <template v-else-if="column.key === 'startTime'">
                  {{ toDateStr(record.startTime) }}
                </template>
                <template v-else-if="column.key === 'endTime'">
                  {{ toDateStr(record.endTime) }}
                </template>
                <template v-else-if="column.key === 'status'">
                  <a-tag :color="getStatusColor(record.status)">
                    {{ getStatusLabel(record.status) }}
                  </a-tag>
                </template>
                <template v-else-if="column.key === 'action'">
                  <a-space v-if="isDraftTask(record.status)">
                    <a-button type="link" size="small" @click="handleEdit(record)">编辑</a-button>
                    <a-popconfirm title="确定删除吗？" ok-text="是" cancel-text="否" @confirm="handleDelete(record.id)">
                      <a-button type="link" size="small" style="color: #ff4d4f;">删除</a-button>
                    </a-popconfirm>
                  </a-space>
                  <a-button v-else type="link" size="small" @click="handleView(record)">查看</a-button>
                </template>
              </template>
            </a-table>
          </a-collapse-panel>
        </a-collapse>
      </div>
    </div>

    <!-- 新增/编辑任务弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="modalTitle"
      :width="800"
      @cancel="modalVisible = false"
    >
      <a-form layout="vertical" :model="formModel">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="任务标题" required>
              <a-input
                v-model:value="formModel.title"
                placeholder="请输入任务标题"
                :disabled="isFormReadOnly"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="所属里程碑" required>
              <a-select
                v-model:value="formModel.milestoneId"
                placeholder="请选择里程碑"
                :disabled="isFormReadOnly"
                @change="onMilestoneSelect"
              >
                <a-select-option v-for="m in projectMilestones" :key="m.id" :value="m.id">
                  {{ m.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>

        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="发布方式" required>
              <a-select
                v-model:value="formModel.publishMethod"
                placeholder="选择发布方式"
                :disabled="isFormReadOnly"
              >
                <a-select-option v-for="opt in publishMethodOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="任务分类" required>
              <a-select
                v-model:value="formModel.taskCategoryId"
                placeholder="请选择分类"
                :disabled="isFormReadOnly"
              >
                <a-select-option v-for="item in categoryList" :key="item.id" :value="item.id">
                  {{ item.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>

        <a-row :gutter="16" v-if="formModel.publishMethod === 'order_xiangmu'">
          <a-col :span="12">
            <a-form-item label="办理人" required>
              <a-select
                v-model:value="formModel.assigneeId"
                placeholder="请选择办理人"
                :disabled="isFormReadOnly"
              >
                <a-select-option v-for="item in userOptions" :key="item.id" :value="item.id">
                  {{ item.nickname || item.username }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>

        <a-row :gutter="16">
          <a-col :span="8">
            <a-form-item label="优先级" required>
              <a-select v-model:value="formModel.priority" :disabled="isFormReadOnly">
                <a-select-option v-for="opt in priorityOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="开始时间" required>
              <a-date-picker
                v-model:value="formModel.startTime"
                value-format="YYYY-MM-DD"
                style="width: 100%"
                placeholder="选择开始时间"
                :disabled="isFormReadOnly"
              />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="结束时间" required>
              <a-date-picker
                v-model:value="formModel.endTime"
                value-format="YYYY-MM-DD"
                style="width: 100%"
                placeholder="选择结束时间"
                :disabled="isFormReadOnly"
              />
            </a-form-item>
          </a-col>
        </a-row>

        <a-form-item label="任务描述">
          <a-textarea
            v-model:value="formModel.description"
            placeholder="请输入任务描述说明..."
            :rows="3"
            :disabled="isFormReadOnly"
          />
        </a-form-item>
        <a-form-item label="交付成果要求" required>
          <a-textarea
            v-model:value="formModel.deliverables"
            placeholder="请输入交付成果要求..."
            :rows="2"
            :disabled="isFormReadOnly"
          />
        </a-form-item>

        <a-row :gutter="16" v-if="formModel.publishMethod === 'active'">
          <a-col :span="8">
            <a-form-item label="预估工时" required>
              <a-input-number
                v-model:value="formModel.estimatedHours"
                :min="0"
                :step="0.5"
                style="width:100%"
                :disabled="isFormReadOnly"
              />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
      <template #footer>
        <a-space>
          <a-button v-if="!isFormReadOnly" @click="handleSave" :loading="saving">保存</a-button>
          <a-button
            v-if="!isFormReadOnly"
            type="primary"
            @click="handleSaveAndSubmit"
            :loading="submitting"
          >
            提交
          </a-button>
          <a-button @click="modalVisible = false">{{ isFormReadOnly ? '关闭' : '取消' }}</a-button>
        </a-space>
      </template>
    </a-modal>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import {
  Card as ACard,
  Result as AResult,
  Select as ASelect,
  SelectOption as ASelectOption,
  Button as AButton,
  Space as ASpace,
  Tag as ATag,
  Table as ATable,
  Modal as AModal,
  DatePicker as ADatePicker,
  Form as AForm,
  FormItem as AFormItem,
  Input as AInput,
  Textarea as ATextarea,
  InputNumber as AInputNumber,
  Collapse as ACollapse,
  CollapsePanel as ACollapsePanel,
  Divider as ADivider,
  Popconfirm as APopconfirm,
  message
} from 'ant-design-vue';
import { getDictOptions } from '@vben/hooks';
import {
  currentProjectId,
  currentProject,
  currentProjectList,
  loadCurrentProjectList,
  setCurrentProjectId
} from '../utils/context';
import { getMilestoneList, type WorkinghourMilestoneApi } from '#/api/workinghour/milestone';
import {
  createTask,
  updateTask,
  submitTask,
  deleteTask as deleteTaskApi,
  getTaskPage,
  type WorkinghourTaskApi
} from '#/api/workinghour/task';
import { getTaskCategoryList } from '#/api/workinghour/category';
import { getSimpleUserList, type SystemUserApi } from '#/api/system/user';

const router = useRouter();

const tempProjectId = ref<number | undefined>(currentProjectId.value || undefined);
const switchingProjectId = ref<number | undefined>(currentProjectId.value || undefined);
const projectList = currentProjectList;

// 字典选项
const publishMethodOptions = getDictOptions('wh_task_publish_type');
const priorityOptions = getDictOptions('wh_task_priority');

// 过滤参数
const queryParams = ref({
  name: '',
});

// 数据
const projectMilestones = ref<WorkinghourMilestoneApi.Milestone[]>([]);
const categoryList = ref<any[]>([]);
const allTasks = ref<WorkinghourTaskApi.Task[]>([]);
const userOptions = ref<SystemUserApi.User[]>([]);

const activeCollapseKeys = ref<string[]>([]);
const loading = ref(false);
const saving = ref(false);
const submitting = ref(false);
const modalMode = ref<'create' | 'edit' | 'view'>('create');

const columns = [
  { title: '序号', key: 'index', width: 70 },
  { title: '任务编码', dataIndex: 'code', key: 'code' },
  { title: '任务标题', dataIndex: 'title', key: 'title' },
  { title: '发布方式', dataIndex: 'publishMethod', key: 'publishMethod', width: 100 },
  { title: '开始时间', dataIndex: 'startTime', key: 'startTime', width: 110 },
  { title: '结束时间', dataIndex: 'endTime', key: 'endTime', width: 110 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 90 },
  { title: '操作', key: 'action', width: 150 }
];

function getStatusLabel(s?: number) {
  const v = s ?? -1;
  return { [-1]: '草稿', 1: '运行中', 2: '已通过', 3: '已拒绝', 4: '已取消' }[v] || String(v);
}

function getStatusColor(s?: number) {
  const v = s ?? -1;
  return v === -1 ? 'default' : v === 1 ? 'processing' : v === 2 ? 'green' : 'red';
}

function isDraftTask(status?: number | null) {
  return status === -1 || status === undefined || status === null;
}

// 分组计算属性
const groupedMilestones = computed(() => {
  if (!currentProjectId.value) return [];

  return projectMilestones.value.map(m => {
    // 过滤任务
    let tasks = allTasks.value.filter(t => (t as any).milestoneId === m.id);

    if (queryParams.value.name) {
      tasks = tasks.filter(t => t.title.includes(queryParams.value.name));
    }

    return {
      milestone: m,
      tasks: tasks.sort((a, b) =>
        toDateStr(a.startTime).localeCompare(toDateStr(b.startTime)),
      )
    };
  });
});

// 弹窗表单
const modalVisible = ref(false);
const modalTitle = ref('新增任务');
const isFormReadOnly = computed(() => modalMode.value === 'view');
const formModel = ref<WorkinghourTaskApi.Task>({
  title: '',
  description: '',
  deliverables: '',
  publishMethod: 'order_xiangmu',
  projectId: undefined,
  taskCategoryId: undefined,
  priority: 'medium',
  estimatedHours: undefined,
  startTime: '',
  endTime: '',
});

/** 将后端返回的时间戳、数组或字符串统一转为 YYYY-MM-DD 格式 */
function toDateStr(value: any): string {
  if (value === undefined || value === null || value === '') return '';
  if (Array.isArray(value) && value.length >= 3) {
    const y = String(value[0]).padStart(4, '0');
    const m = String(value[1]).padStart(2, '0');
    const d = String(value[2]).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  if (typeof value === 'number') {
    const d = new Date(value);
    if (isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  const str = String(value);
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.substring(0, 10);
  const num = Number(str);
  if (!isNaN(num) && num > 1000000000000) {
    return toDateStr(num);
  }
  return '';
}

async function loadProjects() {
  await loadCurrentProjectList();
  if (currentProjectId.value) {
    switchingProjectId.value = currentProjectId.value;
  }
}

async function loadData() {
  if (currentProjectId.value) {
    loading.value = true;
    try {
      const [milestones, tasksRes, categories] = await Promise.all([
        getMilestoneList(currentProjectId.value),
        getTaskPage({ projectId: currentProjectId.value, pageNo: 1, pageSize: 100 }),
        getTaskCategoryList(currentProjectId.value)
      ]);
      projectMilestones.value = milestones;
      allTasks.value = tasksRes.list;
      categoryList.value = categories;

      // 默认展开所有折叠面板
      activeCollapseKeys.value = projectMilestones.value.map(m => String(m.id));
    } catch (e) {
      console.error('Failed to load data:', e);
      message.error('加载数据失败');
    } finally {
      loading.value = false;
    }
  }
}

function confirmProject() {
  if (tempProjectId.value) {
    setCurrentProjectId(tempProjectId.value);
    switchingProjectId.value = tempProjectId.value;
    message.success('详细任务计划载入成功');
    loadData();
  } else {
    message.warning('请选择一个项目');
  }
}

function switchProject(val: any) {
  setCurrentProjectId(Number(val));
  message.success('已切换项目上下文');
  loadData();
}

function clearContext() {
  setCurrentProjectId(null);
  tempProjectId.value = undefined;
  message.info('已清除选定项目');
}

function goToMyProjects() {
  router.push('/workinghour/project/my');
}

function handleQuery() {
  // 自动通过计算属性刷新
}

function resetQuery() {
  queryParams.value = {
    name: '',
  };
}

function onMilestoneSelect(mId: any) {
  const milestone = projectMilestones.value.find(m => m.id === mId);
  if (milestone) {
    formModel.value.startTime = toDateStr(milestone.startDate);
    formModel.value.endTime = toDateStr(milestone.endDate);
  }
}

function handleAddTask(milestoneId: number) {
  modalMode.value = 'create';
  modalTitle.value = '新增任务';
  const milestone = projectMilestones.value.find(m => m.id === milestoneId);
  
  formModel.value = {
    title: '',
    description: '',
    deliverables: '',
    publishMethod: 'order_xiangmu',
    projectId: currentProjectId.value!,
    taskCategoryId: categoryList.value[0]?.id,
    priority: 'medium',
    estimatedHours: 8,
    startTime: toDateStr(milestone?.startDate) || '',
    endTime: toDateStr(milestone?.endDate) || '',
  };
  (formModel.value as any).milestoneId = milestoneId;
  modalVisible.value = true;
}

function handleEdit(record: any) {
  modalMode.value = 'edit';
  modalTitle.value = '编辑任务';
  const data = JSON.parse(JSON.stringify(record));
  data.startTime = toDateStr(data.startTime);
  data.endTime = toDateStr(data.endTime);
  formModel.value = data;
  modalVisible.value = true;
}

function handleView(record: any) {
  modalMode.value = 'view';
  modalTitle.value = '查看任务';
  const data = JSON.parse(JSON.stringify(record));
  data.startTime = toDateStr(data.startTime);
  data.endTime = toDateStr(data.endTime);
  formModel.value = data;
  modalVisible.value = true;
}

function validateForm(): boolean {
  if (!formModel.value.title || !formModel.value.startTime || !formModel.value.endTime) {
    message.warning('请完整填写任务名、开始与结束时间');
    return false;
  }
  if (!formModel.value.taskCategoryId) {
    message.warning('请选择任务分类');
    return false;
  }
  if (formModel.value.publishMethod === 'order_xiangmu' && !formModel.value.assigneeId) {
    message.warning('请选择办理人');
    return false;
  }
  if (!formModel.value.deliverables) {
    message.warning('请输入交付成果要求');
    return false;
  }
  if (formModel.value.publishMethod === 'active' && formModel.value.estimatedHours == null) {
    message.warning('请输入预估工时');
    return false;
  }

  const milestone = projectMilestones.value.find(m => m.id === (formModel.value as any).milestoneId);
  if (milestone) {
    const milestoneStart = toDateStr(milestone.startDate);
    const milestoneEnd = toDateStr(milestone.endDate);
    const taskStart = new Date(formModel.value.startTime || '');
    const taskEnd = new Date(formModel.value.endTime || '');
    const msStart = new Date(milestoneStart);
    const msEnd = new Date(milestoneEnd);

    if (taskStart > taskEnd) {
      message.warning('开始时间不能晚于结束时间');
      return false;
    }

    if (taskStart < msStart || taskEnd > msEnd) {
      message.warning(`任务周期必须在里程碑时间范围内：${milestoneStart} 至 ${milestoneEnd}`);
      return false;
    }
  }
  return true;
}

async function saveTask() {
  if (formModel.value.id) {
    await updateTask(formModel.value);
    return formModel.value.id;
  }
  return createTask(formModel.value);
}

async function handleSave() {
  if (!validateForm()) {
    return;
  }

  saving.value = true;
  try {
    await saveTask();
    message.success('保存成功');
    modalVisible.value = false;
    await loadData();
  } catch (e) {
    message.error('保存失败');
  } finally {
    saving.value = false;
  }
}

async function handleSaveAndSubmit() {
  if (!validateForm()) {
    return;
  }

  submitting.value = true;
  try {
    const taskId = await saveTask();
    await submitTask(taskId);
    message.success('提交成功');
    modalVisible.value = false;
    await loadData();
  } catch (e) {
    message.error('提交失败');
  } finally {
    submitting.value = false;
  }
}

async function handleDelete(id: number) {
  try {
    await deleteTaskApi(id);
    message.success('删除成功');
    loadData();
  } catch (e) {
    message.error('删除失败');
  }
}

onMounted(() => {
  loadProjects();
  loadUsers();
  if (currentProjectId.value) {
    loadData();
  }
});

watch(currentProjectId, () => {
  loadProjects();
  loadData();
});

async function loadUsers() {
  try {
    userOptions.value = await getSimpleUserList();
  } catch {
    userOptions.value = [];
  }
}
</script>

<style scoped>
.mb-4 {
  margin-bottom: 1rem;
}
.ml-1 {
  margin-left: 0.25rem;
}
.ml-2 {
  margin-left: 0.5rem;
}
.mr-2 {
  margin-right: 0.5rem;
}
.p-8 {
  padding: 2rem;
}
.font-bold {
  font-weight: 700;
}
.text-secondary {
  color: var(--ant-color-text-description);
}
.text-xs {
  font-size: 0.75rem;
}
.text-base {
  font-size: 1rem;
}
.current-project-card {
  background: var(--ant-color-fill-quaternary);
}
.milestone-meta {
  font-size: 13px;
  color: var(--ant-color-text-description);
}
</style>
