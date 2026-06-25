<template>
  <Page :header="false">
    <div class="mx-auto max-w-7xl px-4 py-8">
      <!-- 1. Selection State -->
      <div v-if="!currentProjectId" class="flex flex-col items-center justify-center min-h-[60vh]">
        <div class="w-full max-w-md">
           <div class="text-center mb-8">
             <div class="w-20 h-20 bg-blue-50 dark:bg-blue-900/20 text-blue-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
               <i class="lucide-list-checks w-10 h-10"></i>
             </div>
             <h1 class="text-2xl font-black text-gray-900 dark:text-white">详细任务计划</h1>
             <p class="text-gray-500 mt-2">在选定项目的里程碑框架下，精细化定义和分配具体任务</p>
           </div>
           
           <a-card :bordered="false" class="shadow-xl rounded-2xl p-4">
             <div class="flex flex-col gap-4">
                <a-select
                  v-model:value="tempProjectId"
                  size="large"
                  placeholder="搜索并选择项目..."
                 
                  show-search
                  :filter-option="(input, option) => (option?.label as string).toLowerCase().indexOf(input.toLowerCase()) >= 0"
                  :options="projectList.map(p => ({ value: p.id, label: p.name }))"
                />
                <a-button type="primary" size="large" block @click="confirmProject" class="rounded-xl h-12 font-bold shadow-lg shadow-blue-500/20">
                  确认进入计划
                </a-button>
                <a-button type="link" block @click="goToMyProjects" class="text-gray-400">返回项目列表</a-button>
             </div>
           </a-card>
        </div>
      </div>

      <!-- 2. Management State -->
      <div v-else>
        <!-- Integrated Header -->
        <div class="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div class="flex items-center gap-3 mb-2">
              <span class="px-2 py-0.5 bg-blue-500 text-white text-[10px] font-bold uppercase tracking-wider rounded">Detailed Plan</span>
              <span class="text-xs font-mono text-gray-400">{{ currentProject?.code }}</span>
            </div>
            <h1 class="text-3xl font-black text-gray-900 dark:text-white">{{ currentProject?.name }}</h1>
            <div class="mt-4 flex items-center gap-4">
               <a-select
                v-model:value="switchingProjectId"
                style="width: 200px"
                placeholder="切换项目"
               
                @change="(v: any) => switchProject(v)"
                :options="projectList.map(p => ({ value: p.id, label: p.name }))"
              />
            </div>
          </div>
          <div class="flex items-end gap-6">
             <div class="search-box">
                <a-input-search
                  v-model:value="queryParams.name"
                  placeholder="过滤任务标题..."
                  allow-clear
                  @search="handleQuery"
                  class="custom-search"
                />
             </div>
          </div>
        </div>

        <!-- Milestones Groups -->
        <div v-if="groupedMilestones.length === 0" class="flex flex-col items-center justify-center py-20 bg-gray-50 dark:bg-zinc-900/50 rounded-3xl border border-dashed border-gray-200 dark:border-zinc-800">
           <i class="lucide-alert-circle w-12 h-12 text-gray-300 mb-4"></i>
           <p class="text-gray-500">暂无里程碑计划，请先在里程碑菜单中进行配置</p>
           <a-button type="link" @click="router.push('/workinghour/plan/milestone')">前往里程碑管理</a-button>
        </div>

        <div v-else class="flex flex-col gap-6">
          <a-collapse v-model:activeKey="activeCollapseKeys" ghost class="custom-collapse">
            <a-collapse-panel
              v-for="g in groupedMilestones"
              :key="String(g.milestone.id)"
              class="milestone-panel shadow-sm bg-white dark:bg-zinc-900 rounded-2xl mb-6 overflow-hidden border border-gray-100 dark:border-zinc-800"
            >
              <template #header>
                <div class="flex flex-col md:flex-row md:items-center justify-between w-full pr-4 py-2 gap-4">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold">
                       {{ g.milestone.name.charAt(0) }}
                    </div>
                    <div>
                       <div class="flex items-center gap-2">
                         <span class="text-lg font-black text-gray-800 dark:text-gray-200">{{ g.milestone.name }}</span>
                         <a-tag :color="g.milestone.status === '已完成' ? 'green' : (g.milestone.status === '进行中' ? 'blue' : 'default')" class="rounded-full border-none px-3 text-[10px]">
                           {{ g.milestone.status }}
                         </a-tag>
                       </div>
                       <div class="text-xs text-gray-400 mt-1 font-medium">
                         周期: {{ toDateStr(g.milestone.startDate) }} ~ {{ toDateStr(g.milestone.endDate) }}
                       </div>
                    </div>
                  </div>
                  <div class="flex items-center gap-6">
                    <div class="hidden md:flex gap-4">
                       <div class="text-center">
                          <div class="text-[10px] text-gray-400 font-bold uppercase">Tasks</div>
                          <div class="text-base font-black text-gray-700 dark:text-gray-300">{{ g.tasks.length }}</div>
                       </div>
                       <div v-if="(g.milestone.paymentPercent ?? 0) > 0" class="text-center border-l border-gray-100 dark:border-zinc-800 pl-4">
                          <div class="text-[10px] text-orange-400 font-bold uppercase">Payment</div>
                          <div class="text-base font-black text-orange-500">{{ g.milestone.paymentPercent }}%</div>
                       </div>
                    </div>
                    <a-button type="primary" size="small" class="rounded-lg px-4" @click.stop="g.milestone.id != null && handleAddTask(g.milestone.id)">
                      + 新增任务
                    </a-button>
                  </div>
                </div>
              </template>

              <div class="px-2 pb-2">
                <a-table
                  size="small"
                  :columns="columns"
                  :data-source="g.tasks"
                  :row-key="record => record.id"
                  :pagination="false"
                  class="custom-table inset-table"
                >
                  <template #bodyCell="{ column, record, index: rIndex }">
                    <template v-if="column.key === 'index'">
                      <span class="text-xs text-gray-300 font-mono">{{ rIndex + 1 }}</span>
                    </template>
                    <template v-else-if="column.key === 'title'">
                      <span class="font-bold text-gray-700 dark:text-gray-300">{{ record.title }}</span>
                    </template>
                    <template v-else-if="column.key === 'publishMethod'">
                      {{ getPublishMethodLabel(record.publishMethod) }}
                    </template>
                    <template v-else-if="column.key === 'startTime'">
                      {{ toDateStr(record.startTime) }}
                    </template>
                    <template v-else-if="column.key === 'endTime'">
                      {{ toDateStr(record.endTime) }}
                    </template>
                    <template v-else-if="column.key === 'status'">
                      <a-badge :status="record.status === 2 ? 'success' : record.status === 1 ? 'processing' : 'default'" :text="getStatusLabel(record.status)" />
                    </template>
                    <template v-else-if="column.key === 'action'">
                      <a-space>
                        <a-button v-if="isDraftTask(record.status)" type="link" size="small" @click="handleEdit(record)">编辑</a-button>
                        <a-button v-else type="link" size="small" @click="handleView(record)" class="text-gray-400">详情</a-button>
                        <a-popconfirm v-if="isDraftTask(record.status)" title="确定删除吗？" @confirm="handleDelete(record.id)">
                          <a-button type="link" size="small" danger>删除</a-button>
                        </a-popconfirm>
                      </a-space>
                    </template>
                  </template>
                </a-table>
              </div>
            </a-collapse-panel>
          </a-collapse>
        </div>
      </div>
    </div>

    <!-- Task Modal -->
    <a-modal
      v-model:open="modalVisible"
      :title="modalTitle"
      :width="800"
      @cancel="modalVisible = false"
      centered
      class="custom-modal"
    >
      <a-form layout="vertical" :model="formModel" class="mt-4">
        <a-row :gutter="24">
          <a-col :span="12">
            <a-form-item label="任务标题" required>
              <a-input v-model:value="formModel.title" placeholder="输入任务名称" :disabled="isFormReadOnly" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="所属里程碑" required>
              <a-select v-model:value="formModel.milestoneId" :disabled="isFormReadOnly" @change="onMilestoneSelect">
                <a-select-option v-for="m in projectMilestones" :key="m.id" :value="m.id">{{ m.name }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>

        <a-row :gutter="24">
          <a-col :span="12">
            <a-form-item label="发布方式" required>
              <a-select v-model:value="formModel.publishMethod" :disabled="isFormReadOnly">
                <a-select-option v-for="opt in publishMethodOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="任务分类" required>
              <a-select v-model:value="formModel.taskCategoryId" :disabled="isFormReadOnly">
                <a-select-option v-for="item in categoryList" :key="item.id" :value="item.id">{{ item.name }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>

        <a-row :gutter="24" v-if="formModel.publishMethod === 'order_xiangmu'">
          <a-col :span="12">
            <a-form-item label="执行人 (办理人)" required>
              <a-select v-model:value="formModel.assigneeId" placeholder="选择团队成员" :disabled="isFormReadOnly">
                <a-select-option v-for="item in userOptions" :key="item.id" :value="item.id">{{ item.nickname || item.username }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>

        <a-row :gutter="24">
          <a-col :span="8">
            <a-form-item label="优先级" required>
              <a-select v-model:value="formModel.priority" :disabled="isFormReadOnly">
                <a-select-option v-for="opt in priorityOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="计划开始" required>
              <a-date-picker v-model:value="formModel.startTime" value-format="YYYY-MM-DD" style="width: 100%" :disabled="isFormReadOnly" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="计划截止" required>
              <a-date-picker v-model:value="formModel.endTime" value-format="YYYY-MM-DD" style="width: 100%" :disabled="isFormReadOnly" />
            </a-form-item>
          </a-col>
        </a-row>

        <a-form-item label="任务详细描述">
          <a-textarea v-model:value="formModel.description" :rows="3" :disabled="isFormReadOnly" />
        </a-form-item>
        <a-form-item label="交付成果标准 (验收项)" required>
          <a-textarea v-model:value="formModel.deliverables" :rows="2" :disabled="isFormReadOnly" />
        </a-form-item>

        <a-row :gutter="24" v-if="formModel.publishMethod === 'active'">
          <a-col :span="8">
            <a-form-item label="预估投入 (h)" required>
              <a-input-number v-model:value="formModel.estimatedHours" :min="0" :step="0.5" style="width:100%" :disabled="isFormReadOnly" />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
      <template #footer>
        <a-space>
          <a-button v-if="!isFormReadOnly" @click="handleSave" :loading="saving">仅保存</a-button>
          <a-button v-if="!isFormReadOnly" type="primary" @click="handleSaveAndSubmit" :loading="submitting" class="shadow-md">
            保存并提交
          </a-button>
          <a-button @click="modalVisible = false">{{ isFormReadOnly ? '关闭' : '取消' }}</a-button>
        </a-space>
      </template>
    </a-modal>
  </Page>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import {
  Card as ACard, Select as ASelect, SelectOption as ASelectOption,
  Button as AButton, Space as ASpace, Tag as ATag, Table as ATable,
  Modal as AModal, DatePicker as ADatePicker, Form as AForm,
  FormItem as AFormItem, Input as AInput, Textarea as ATextarea,
  InputNumber as AInputNumber, Collapse as ACollapse,
  CollapsePanel as ACollapsePanel,
  Popconfirm as APopconfirm, InputSearch as AInputSearch,
  Badge as ABadge, message
} from 'ant-design-vue';
import { Page } from '@vben/common-ui';
import { getDictOptions } from '@vben/hooks';
import {
  currentProjectId, currentProject, currentProjectList,
  loadCurrentProjectList, setCurrentProjectId
} from '../utils/context';
import { getMilestoneList, type WorkinghourMilestoneApi } from '#/api/workinghour/milestone';
import {
  createTask, updateTask, submitTask, deleteTask as deleteTaskApi,
  getTaskPage, type WorkinghourTaskApi
} from '#/api/workinghour/task';
import { getTaskCategoryList } from '#/api/workinghour/category';
import { getSimpleUserList, type SystemUserApi } from '#/api/system/user';

const router = useRouter();
const tempProjectId = ref<number>();
const switchingProjectId = ref<number>();
const projectList = currentProjectList;
const publishMethodOptions = getDictOptions('wh_task_publish_type');
const priorityOptions = getDictOptions('wh_task_priority');

const queryParams = ref({ name: '' });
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
  { title: '#', key: 'index', width: 50 },
  { title: '编号', dataIndex: 'code', key: 'code', width: 120 },
  { title: '任务标题', dataIndex: 'title', key: 'title', minWidth: 200 },
  { title: '发布方式', dataIndex: 'publishMethod', key: 'publishMethod', width: 100 },
  { title: '开始时间', dataIndex: 'startTime', key: 'startTime', width: 110 },
  { title: '截止时间', dataIndex: 'endTime', key: 'endTime', width: 110 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '操作', key: 'action', width: 150, fixed: 'right' as const }
];

function getStatusLabel(s?: number) { const v = s ?? -1; return { [-1]: '草稿', 1: '待办', 2: '完结', 3: '驳回', 4: '取消' }[v] || String(v); }
function isDraftTask(status?: number | null) { return status === -1 || status === undefined || status === null; }
function getPublishMethodLabel(value?: string) {
  return publishMethodOptions.find(item => String(item.value) === String(value))?.label || value || '';
}

const groupedMilestones = computed(() => {
  if (!currentProjectId.value) return [];
  return projectMilestones.value.map(m => {
    let tasks = allTasks.value.filter(t => (t as any).milestoneId === m.id);
    if (queryParams.value.name) tasks = tasks.filter(t => t.title.includes(queryParams.value.name));
    return { milestone: m, tasks: tasks.sort((a, b) => toDateStr(a.startTime).localeCompare(toDateStr(b.startTime))) };
  });
});

const modalVisible = ref(false);
const modalTitle = ref('新增任务');
const isFormReadOnly = computed(() => modalMode.value === 'view');
const formModel = ref<WorkinghourTaskApi.Task>({ title: '', description: '', deliverables: '', publishMethod: 'order_xiangmu', projectId: undefined, taskCategoryId: undefined, priority: 'medium', estimatedHours: undefined, startTime: '', endTime: '' });

function toDateStr(value: any): string {
  if (!value) return '';
  if (Array.isArray(value) && value.length >= 3) return `${String(value[0]).padStart(4, '0')}-${String(value[1]).padStart(2, '0')}-${String(value[2]).padStart(2, '0')}`;
  if (typeof value === 'number') { const d = new Date(value); if (isNaN(d.getTime())) return ''; return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
  const str = String(value); if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.substring(0, 10);
  const num = Number(str); if (!isNaN(num) && num > 1000000000000) return toDateStr(num);
  return '';
}

async function loadProjects() { await loadCurrentProjectList(); if (currentProjectId.value) switchingProjectId.value = currentProjectId.value; }
async function loadData() {
  if (!currentProjectId.value) return;
  loading.value = true;
  try {
    const [milestones, tasksRes, categories] = await Promise.all([getMilestoneList(currentProjectId.value), getTaskPage({ projectId: currentProjectId.value, pageNo: 1, pageSize: 200 }), getTaskCategoryList(currentProjectId.value)]);
    projectMilestones.value = milestones; allTasks.value = tasksRes.list; categoryList.value = categories;
    activeCollapseKeys.value = projectMilestones.value.map(m => String(m.id));
  } finally { loading.value = false; }
}

function confirmProject() { if (tempProjectId.value) { setCurrentProjectId(tempProjectId.value); switchingProjectId.value = tempProjectId.value; loadData(); } else { message.warning('请选择一个项目'); } }
function switchProject(val: any) { setCurrentProjectId(Number(val)); loadData(); }
function goToMyProjects() { router.push('/workinghour/project/my'); }
function handleQuery() {}

function onMilestoneSelect(mId: any) { const m = projectMilestones.value.find(i => i.id === mId); if (m) { formModel.value.startTime = toDateStr(m.startDate); formModel.value.endTime = toDateStr(m.endDate); } }

function handleAddTask(milestoneId: number) {
  modalMode.value = 'create'; modalTitle.value = '新增任务';
  const m = projectMilestones.value.find(i => i.id === milestoneId);
  formModel.value = { title: '', description: '', deliverables: '', publishMethod: 'order_xiangmu', projectId: currentProjectId.value!, taskCategoryId: categoryList.value[0]?.id, priority: 'medium', estimatedHours: 8, startTime: toDateStr(m?.startDate) || '', endTime: toDateStr(m?.endDate) || '' };
  (formModel.value as any).milestoneId = milestoneId; modalVisible.value = true;
}

function handleEdit(record: any) { modalMode.value = 'edit'; modalTitle.value = '编辑任务细节'; const data = JSON.parse(JSON.stringify(record)); data.startTime = toDateStr(data.startTime); data.endTime = toDateStr(data.endTime); formModel.value = data; modalVisible.value = true; }
function handleView(record: any) { modalMode.value = 'view'; modalTitle.value = '任务详情预览'; const data = JSON.parse(JSON.stringify(record)); data.startTime = toDateStr(data.startTime); data.endTime = toDateStr(data.endTime); formModel.value = data; modalVisible.value = true; }

function validateForm(): boolean { if (!formModel.value.title || !formModel.value.startTime || !formModel.value.endTime) { message.warning('请完整填写时间信息'); return false; } if (formModel.value.publishMethod === 'order_xiangmu' && !formModel.value.assigneeId) { message.warning('请选择办理人'); return false; } return true; }
async function saveTask() { if (formModel.value.id) { await updateTask(formModel.value); return formModel.value.id; } return createTask(formModel.value); }
async function handleSave() { if (!validateForm()) return; saving.value = true; try { await saveTask(); message.success('保存成功'); modalVisible.value = false; await loadData(); } finally { saving.value = false; } }
async function handleSaveAndSubmit() { if (!validateForm()) return; submitting.value = true; try { const id = await saveTask(); await submitTask(id); message.success('提交成功'); modalVisible.value = false; await loadData(); } finally { submitting.value = false; } }
async function handleDelete(id: number) { try { await deleteTaskApi(id); message.success('删除成功'); loadData(); } catch { message.error('删除失败'); } }

onMounted(() => { loadProjects(); loadUsers(); if (currentProjectId.value) loadData(); });
watch(currentProjectId, () => { loadProjects(); loadData(); });
async function loadUsers() { try { userOptions.value = await getSimpleUserList(); } catch { userOptions.value = []; } }
</script>

<style scoped>
.custom-collapse :deep(.ant-collapse-item) { border-bottom: none !important; }
.milestone-panel :deep(.ant-collapse-header) { padding: 20px !important; }
.custom-table.inset-table :deep(.ant-table-thead > tr > th) { background-color: #f9fafb; font-size: 11px; color: #9ca3af; }
:deep(.dark) .custom-table.inset-table :deep(.ant-table-thead > tr > th) { background-color: #18181b; }
</style>
