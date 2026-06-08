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
            <a-input v-model:value="queryParams.name" placeholder="模糊搜索" allow-clear />
          </a-form-item>
          <a-form-item label="状态">
            <a-select v-model:value="queryParams.status" style="width: 120px" placeholder="全部" allow-clear>
              <a-select-option value="未开始">未开始</a-select-option>
              <a-select-option value="进行中">进行中</a-select-option>
              <a-select-option value="已完成">已完成</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item>
            <a-space>
              <a-button type="primary" @click="handleQuery">过滤</a-button>
              <a-button @click="resetQuery">重置</a-button>
              <a-button type="primary" style="background-color: #52c41a; border-color: #52c41a;" @click="handleAdd">
                新增任务计划
              </a-button>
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
            v-for="(g, index) in groupedMilestones"
            :key="String(g.milestone.id)"
          >
            <!-- 折叠面板标题（里程碑概要） -->
            <template #header>
              <div style="display: flex; justify-content: space-between; width: 100%; align-items: center; padding-right: 20px;">
                <div>
                  <span class="font-bold text-base text-primary mr-2">里程碑 {{ index + 1 }}：{{ g.milestone.name }}</span>
                  <a-tag :color="g.milestone.status === '已完成' ? 'green' : (g.milestone.status === '进行中' ? 'blue' : 'default')">
                    {{ g.milestone.status }}
                  </a-tag>
                  <a-tag v-if="g.milestone.paymentPercent > 0" color="warning" class="ml-1">付款节点 {{ g.milestone.paymentPercent }}%</a-tag>
                </div>
                <div class="milestone-meta">
                  周期：{{ g.milestone.startDate }} 至 {{ g.milestone.endDate }}
                  （{{ g.milestone.workdays }} 个工作日）
                  <a-divider type="vertical" />
                  计划任务：<strong>{{ g.tasks.length }}</strong> 项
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
                <template v-else-if="column.key === 'status'">
                  <a-tag :color="record.status === '已完成' ? 'green' : (record.status === '进行中' ? 'blue' : 'default')">
                    {{ record.status }}
                  </a-tag>
                </template>
                <template v-else-if="column.key === 'action'">
                  <a-space>
                    <a-button type="link" size="small" @click="handleEdit(record)">编辑</a-button>
                    <a-button v-if="record.status !== '已完成'" type="link" size="small" @click="markComplete(record)">
                      标为完成
                    </a-button>
                    <a-button size="small" type="text" @click="moveTask(record.id, 'up')">↑</a-button>
                    <a-button size="small" type="text" @click="moveTask(record.id, 'down')">↓</a-button>
                    <a-popconfirm title="确定删除吗？" ok-text="是" cancel-text="否" @confirm="handleDelete(record.id)">
                      <a-button type="link" size="small" style="color: #ff4d4f;">删除</a-button>
                    </a-popconfirm>
                  </a-space>
                </template>
              </template>
            </a-table>
          </a-collapse-panel>
        </a-collapse>
      </div>
    </div>

    <!-- 新增/编辑任务弹窗 -->
    <a-modal
      v-model:visible="modalVisible"
      :title="modalTitle"
      :width="650"
      @ok="handleSave"
      @cancel="modalVisible = false"
    >
      <a-form layout="vertical" :model="formModel">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="所属里程碑" required>
              <a-select v-model:value="formModel.milestoneId" placeholder="请选择里程碑" @change="onMilestoneSelect">
                <a-select-option v-for="m in projectMilestones" :key="m.id" :value="m.id">
                  {{ m.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="任务状态">
              <a-select v-model:value="formModel.status">
                <a-select-option value="未开始">未开始</a-select-option>
                <a-select-option value="进行中">进行中</a-select-option>
                <a-select-option value="已完成">已完成</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="任务名称" required>
          <a-input v-model:value="formModel.name" placeholder="请输入任务名称" />
        </a-form-item>
        <a-row :gutter="16">
          <a-col :span="8">
            <a-form-item label="任务类别" required>
              <a-select v-model:value="formModel.category" placeholder="选择类别">
                <a-select-option v-for="c in categories" :key="c.name" :value="c.name">
                  {{ c.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="计划工时 (小时)" required>
              <a-input-number v-model:value="formModel.estimatedHours" style="width: 100%" :min="0.5" :step="0.5" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="计划开始时间" required>
              <a-input v-model:value="formModel.planStart" type="date" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="计划结束时间" required>
              <a-input v-model:value="formModel.planEnd" type="date" style="width: 100%" />
            </a-form-item>
          </a-col>
        </a-row>
        <div v-if="milestoneLimitDesc" class="mb-4 text-secondary text-xs" style="color: #fa8c16;">
          注意：当前里程碑的计划周期为：{{ milestoneLimitDesc }}。请确保计划时间在此范围内。
        </div>
        <a-row :gutter="16" v-if="formModel.status === '已完成' || formModel.status === '进行中'">
          <a-col :span="12">
            <a-form-item label="实际开始时间">
              <a-input v-model:value="formModel.actualStart" type="date" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="实际结束时间">
              <a-input v-model:value="formModel.actualEnd" type="date" style="width: 100%" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="任务描述">
          <a-textarea v-model:value="formModel.description" placeholder="请输入任务描述说明..." :rows="2" />
        </a-form-item>
        <a-form-item label="交付物要求">
          <a-textarea v-model:value="formModel.deliverable" placeholder="请输入交付要求..." :rows="2" />
        </a-form-item>
      </a-form>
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
import { currentProjectId, currentProject, setCurrentProjectId } from '../utils/context';
import {
  projectService,
  milestoneService,
  planTaskService,
  memberService,
  categoryService,
  type PlanTask,
  type Milestone
} from '../mockData';

const router = useRouter();

const tempProjectId = ref<number | undefined>(undefined);
const switchingProjectId = ref<number | undefined>(undefined);
const projectList = ref<any[]>([]);

// 过滤参数
const queryParams = ref({
  name: '',
  status: undefined
});

// 数据
const projectMilestones = ref<Milestone[]>([]);
const projectMembers = ref<any[]>([]);
const categories = ref<any[]>([]);
const allTasks = ref<PlanTask[]>([]);

const activeCollapseKeys = ref<string[]>([]);

const columns = [
  { title: '序号', key: 'index', width: 70 },
  { title: '任务名称', dataIndex: 'name', key: 'name' },
  { title: '任务类别', dataIndex: 'category', key: 'category', width: 120 },
  { title: '计划工时', dataIndex: 'estimatedHours', key: 'estimatedHours', width: 90 },
  { title: '计划开始', dataIndex: 'planStart', key: 'planStart', width: 110 },
  { title: '计划结束', dataIndex: 'planEnd', key: 'planEnd', width: 110 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '操作', key: 'action', width: 220 }
];

// 分组计算属性
const groupedMilestones = computed(() => {
  if (!currentProjectId.value) return [];

  return projectMilestones.value.map(m => {
    // 过滤任务
    let tasks = allTasks.value.filter(t => t.milestoneId === m.id);

    if (queryParams.value.name) {
      tasks = tasks.filter(t => t.name.includes(queryParams.value.name));
    }
    if (queryParams.value.status) {
      tasks = tasks.filter(t => t.status === queryParams.value.status);
    }

    return {
      milestone: m,
      tasks
    };
  });
});

// 弹窗表单
const modalVisible = ref(false);
const modalTitle = ref('新增任务计划');
const formModel = ref<PlanTask>({
  id: 0,
  projectId: 0,
  milestoneId: 0,
  name: '',
  assignee: '',
  category: '',
  estimatedHours: 8,
  planStart: '',
  planEnd: '',
  actualStart: '',
  actualEnd: '',
  status: '未开始',
  description: '',
  deliverable: ''
});

const milestoneLimitDesc = computed(() => {
  const milestone = projectMilestones.value.find(m => m.id === formModel.value.milestoneId);
  if (milestone) {
    return `${milestone.startDate} 至 ${milestone.endDate}`;
  }
  return '';
});

function loadProjects() {
  projectList.value = projectService.getProjects();
  if (currentProjectId.value) {
    switchingProjectId.value = currentProjectId.value;
  }
}

function loadData() {
  if (currentProjectId.value) {
    projectMilestones.value = milestoneService.getMilestones(currentProjectId.value);
    projectMembers.value = memberService.getMembers(currentProjectId.value);
    categories.value = categoryService.getCategories();
    allTasks.value = planTaskService.getPlanTasks(currentProjectId.value);

    // 默认展开所有折叠面板
    activeCollapseKeys.value = projectMilestones.value.map(m => String(m.id));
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
  setCurrentProjectId(val);
  message.success('已切换项目上下文');
  loadData();
}

function clearContext() {
  setCurrentProjectId(null);
  tempProjectId.value = undefined;
  message.info('已清除选定项目');
}

function goToMyProjects() {
  router.push('/project-manage/my-project');
}

function handleQuery() {
  // 仅计算属性自动刷新
}

function resetQuery() {
  queryParams.value = {
    name: '',
    status: undefined
  };
}

function onMilestoneSelect(mId: any) {
  const milestone = projectMilestones.value.find(m => m.id === mId);
  if (milestone) {
    formModel.value.planStart = milestone.startDate;
    formModel.value.planEnd = milestone.endDate;
  }
}

function handleAdd() {
  if (projectMilestones.value.length === 0) {
    message.warning('请先创建项目里程碑，然后再新建任务计划！');
    return;
  }
  modalTitle.value = '新增任务计划';
  const firstMilestone = projectMilestones.value[0]!;

  formModel.value = {
    id: 0,
    projectId: currentProjectId.value!,
    milestoneId: firstMilestone.id,
    name: '',
    assignee: '',
    category: categories.value[0]?.name || '前端开发',
    estimatedHours: 8,
    planStart: firstMilestone.startDate,
    planEnd: firstMilestone.endDate,
    status: '未开始',
    description: '',
    deliverable: ''
  };
  modalVisible.value = true;
}

function handleEdit(record: any) {
  modalTitle.value = '编辑任务计划';
  formModel.value = JSON.parse(JSON.stringify(record));
  modalVisible.value = true;
}

function markComplete(record: any) {
  record.status = '已完成';
  record.actualStart = record.planStart;
  record.actualEnd = new Date().toISOString().split('T')[0]!;
  planTaskService.savePlanTask(record);
  message.success('已标记任务为已完成状态');
  loadData();
}

function handleSave() {
  if (!formModel.value.name || !formModel.value.planStart || !formModel.value.planEnd) {
    message.warning('请完整填写任务名、开始与结束计划时间');
    return;
  }

  // 里程碑时间限制警告
  const milestone = projectMilestones.value.find(m => m.id === formModel.value.milestoneId);
  if (milestone) {
    const msStart = new Date(milestone.startDate);
    const msEnd = new Date(milestone.endDate);
    const taskStart = new Date(formModel.value.planStart);
    const taskEnd = new Date(formModel.value.planEnd);

    if (taskStart < msStart || taskEnd > msEnd) {
      message.warn(`警告：任务周期超出了里程碑的时间界限【${milestone.startDate} 至 ${milestone.endDate}】！`);
    }
  }

  planTaskService.savePlanTask(formModel.value);
  message.success('保存任务计划成功');
  modalVisible.value = false;
  loadData();
}

function handleDelete(id: number) {
  planTaskService.deletePlanTask(id);
  message.success('删除任务计划成功');
  loadData();
}

// 调整顺序 (上移/下移)
function moveTask(taskId: number, direction: 'up' | 'down') {
  const list = [...allTasks.value];
  const idx = list.findIndex(t => t.id === taskId);
  if (idx === -1) return;

  const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= list.length) {
    return;
  }

  // 只能在同一个里程碑内调顺序，做简单过滤
  if (list[idx]?.milestoneId !== list[targetIdx]?.milestoneId) {
    message.info('不允许跨里程碑调整顺序');
    return;
  }

  // 互换
  const temp = list[idx]!;
  list[idx] = list[targetIdx]!;
  list[targetIdx] = temp;

  localStorage.setItem('wh_plan_tasks', JSON.stringify(list));
  loadData();
  message.success('顺序调整成功');
}

onMounted(() => {
  loadProjects();
  if (currentProjectId.value) {
    loadData();
  }
});

watch(currentProjectId, () => {
  loadProjects();
  loadData();
});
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
