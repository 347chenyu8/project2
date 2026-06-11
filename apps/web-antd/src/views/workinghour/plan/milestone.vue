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

      <!-- 统计卡片 -->
      <a-row :gutter="16" class="mb-4">
        <a-col :span="6">
          <a-card size="small">
            <a-statistic title="里程碑总数" :value="stats.totalCount" suffix="个" />
          </a-card>
        </a-col>
        <a-col :span="6">
          <a-card size="small">
            <a-statistic title="已完成里程碑" :value="stats.completedCount" suffix="个" :value-style="{ color: '#52c41a' }" />
          </a-card>
        </a-col>
        <a-col :span="6">
          <a-card size="small">
            <a-statistic title="总计划工作日" :value="stats.totalWorkdays" suffix="天" :value-style="{ color: '#1890ff' }" />
          </a-card>
        </a-col>
        <a-col :span="6">
          <a-card size="small" class="payment-progress-card">
            <a-statistic title="付款进度" :value="stats.paymentProgress" suffix="%" :value-style="{ color: '#d46b08' }" />
          </a-card>
        </a-col>
      </a-row>

      <!-- 操作栏 -->
      <a-card class="mb-4" size="small">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <h3 class="font-bold text-base m-0">里程碑主计划</h3>
          <a-space>
            <a-button type="primary" @click="handleAdd">新建里程碑</a-button>
            <a-button @click="showImportModal">导入备份</a-button>
            <a-button @click="exportMilestones">导出备份</a-button>
          </a-space>
        </div>
      </a-card>

      <!-- 里程碑列表 -->
      <a-card>
        <a-table
          :columns="columns"
          :data-source="milestones"
          :row-key="record => record.id"
          :pagination="false"
        >
          <template #bodyCell="{ column, record, index }">
            <template v-if="column.key === 'index'">
              <span>{{ index + 1 }}</span>
            </template>
            <template v-else-if="column.key === 'paymentPercent'">
              <span v-if="record.isPaymentNode || record.paymentPercent > 0">
                <a-tag color="warning">{{ record.paymentPercent }}%</a-tag>
              </span>
              <span v-else>-</span>
            </template>
            <template v-else-if="column.key === 'status'">
              <a-tag :color="record.status === '已完成' ? 'green' : (record.status === '进行中' ? 'blue' : 'default')">
                {{ record.status }}
              </a-tag>
            </template>
            <template v-else-if="column.key === 'action'">
              <a-space>
                <a-button type="link" size="small" @click="handleEdit(record)">编辑</a-button>
                <a-button type="link" size="small" @click="handleInsert(index)">插入</a-button>
                <a-popconfirm
                  title="确定要删除这个里程碑吗？删除将无法恢复。"
                  ok-text="确认"
                  cancel-text="取消"
                  @confirm="handleDelete(record.id)"
                >
                  <a-button type="link" size="small" style="color: #ff4d4f;">删除</a-button>
                </a-popconfirm>
              </a-space>
            </template>
            <template v-else>
              <span>{{ getCellText(record, column) }}</span>
            </template>
          </template>
        </a-table>
      </a-card>
    </div>

    <!-- 里程碑编辑弹窗 -->
    <a-modal
      v-model:visible="modalVisible"
      :title="modalTitle"
      @ok="handleSave"
      @cancel="modalVisible = false"
    >
      <a-form layout="vertical" :model="formModel">
        <a-form-item label="里程碑名称" required>
          <a-input v-model:value="formModel.name" placeholder="请输入里程碑名称" />
        </a-form-item>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="开始日期" required>
              <a-input v-model:value="formModel.startDate" type="date" style="width: 100%" @change="onDateChange" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="结束日期" required>
              <a-input v-model:value="formModel.endDate" type="date" style="width: 100%" @change="onDateChange" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="计划工作日">
              <a-input :value="calculatedWorkdays" disabled placeholder="根据日历自动计算" />
              <div class="text-secondary helper-text">基于项目工作日历自动折算</div>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="是否是付款节点">
              <a-radio-group v-model:value="formModel.isPaymentNode" style="width: 100%">
                <a-radio :value="true">是</a-radio>
                <a-radio :value="false">否</a-radio>
              </a-radio-group>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16" v-if="formModel.isPaymentNode">
          <a-col :span="24">
            <a-form-item label="付款比例 (0-100)" required>
              <a-input-number v-model:value="formModel.paymentPercent" :min="0" :max="100" style="width: 100%" placeholder="请输入0-100的数字，表示百分比" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="当前状态">
          <a-select v-model:value="formModel.status">
            <a-select-option value="未开始">未开始</a-select-option>
            <a-select-option value="进行中">进行中</a-select-option>
            <a-select-option value="已完成">已完成</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="备注">
          <a-textarea v-model:value="formModel.remark" placeholder="请输入备注内容" :rows="3" />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 导入备份弹窗 -->
    <a-modal
      v-model:visible="importVisible"
      title="导入里程碑备份数据"
      @ok="handleImport"
      @cancel="importVisible = false"
    >
      <div class="mb-2">请输入导出的 JSON 备份数据：</div>
      <a-textarea v-model:value="importJson" placeholder="粘贴里程碑的 JSON 数据到此..." :rows="8" />
    </a-modal>

    <!-- 导出展示弹窗 -->
    <a-modal
      v-model:visible="exportVisible"
      title="导出里程碑备份数据"
      ok-text="复制"
      cancel-text="关闭"
      @ok="handleCopyExport"
      @cancel="exportVisible = false"
    >
      <div class="mb-2">请复制以下 JSON 备份数据：</div>
      <a-textarea :value="exportJson" readonly :rows="8" />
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
  Row as ARow,
  Col as ACol,
  Statistic as AStatistic,
  Table as ATable,
  Modal as AModal,
  Form as AForm,
  FormItem as AFormItem,
  Input as AInput,
  Textarea as ATextarea,
  Radio as ARadio,
  RadioGroup as ARadioGroup,
  InputNumber as AInputNumber,
  Popconfirm as APopconfirm,
  message
} from 'ant-design-vue';
import {
  deleteMilestone,
  exportMilestones as exportMilestoneApi,
  getMilestoneList,
  importMilestones,
  saveMilestone,
  type WorkinghourMilestoneApi,
} from '#/api/workinghour/milestone';
import { getProjectCalendar } from '#/api/workinghour/calendar';
import {
  currentProject,
  currentProjectId,
  currentProjectList,
  loadCurrentProjectList,
  setCurrentProjectId,
} from '../utils/context';

const router = useRouter();

const tempProjectId = ref<number | undefined>(undefined);
const switchingProjectId = ref<number | undefined>(undefined);
const projectList = currentProjectList;

const milestones = ref<WorkinghourMilestoneApi.Milestone[]>([]);
const specialDates = ref<Record<string, string>>({});

const columns = [
  { title: '序号', key: 'index', width: 70 },
  { title: '里程碑名称', dataIndex: 'name', key: 'name' },
  { title: '开始日期', dataIndex: 'startDate', key: 'startDate' },
  { title: '结束日期', dataIndex: 'endDate', key: 'endDate' },
  { title: '计划工作日', dataIndex: 'workdays', key: 'workdays' },
  { title: '付款节点', dataIndex: 'paymentPercent', key: 'paymentPercent' },
  { title: '状态', dataIndex: 'status', key: 'status' },
  { title: '备注', dataIndex: 'remark', key: 'remark' },
  { title: '操作', key: 'action', width: 180 }
];

// 统计
const stats = computed(() => {
  const list = milestones.value;
  return {
    totalCount: list.length,
    completedCount: list.filter(m => m.status === '已完成').length,
    totalWorkdays: list.reduce((sum, m) => sum + (m.workdays || 0), 0),
    paymentProgress: list.filter(m => m.status === '已完成').reduce((sum, m) => sum + (m.paymentPercent || 0), 0)
  };
});

// 表单状态
const modalVisible = ref(false);
const modalTitle = ref('新建里程碑');
const formModel = ref<WorkinghourMilestoneApi.Milestone>({
  id: undefined,
  projectId: 0,
  name: '',
  startDate: '',
  endDate: '',
  workdays: 0,
  paymentPercent: 0,
  status: '未开始',
  remark: ''
});

// 日期联动计算工作日
const calculatedWorkdays = ref(0);

// 导入导出备份
const importVisible = ref(false);
const importJson = ref('');
const exportVisible = ref(false);
const exportJson = ref('');

function formatDate(value?: string) {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getCellText(record: Record<string, any>, column: Record<string, any>) {
  const dataIndex = column.dataIndex;
  if (!dataIndex) {
    return '';
  }
  const value = record[dataIndex];
  if (dataIndex === 'startDate' || dataIndex === 'endDate') {
    return formatDate(value);
  }
  return value ?? '';
}

async function loadProjects() {
  await loadCurrentProjectList();
  if (currentProjectId.value) {
    switchingProjectId.value = currentProjectId.value;
  }
}

async function loadMilestones() {
  if (!currentProjectId.value) {
    milestones.value = [];
    specialDates.value = {};
    return;
  }
  milestones.value = await getMilestoneList(currentProjectId.value);
  const calendar = await getProjectCalendar(currentProjectId.value);
  try {
    specialDates.value = calendar.specialDates ? JSON.parse(calendar.specialDates) : {};
  } catch {
    specialDates.value = {};
  }
}

async function confirmProject() {
  if (tempProjectId.value) {
    setCurrentProjectId(tempProjectId.value);
    switchingProjectId.value = tempProjectId.value;
    message.success('里程碑计划载入成功');
    await loadMilestones();
  } else {
    message.warning('请选择一个项目');
  }
}

async function switchProject(val: any) {
  setCurrentProjectId(val);
  message.success('已切换项目上下文');
  await loadMilestones();
}

function clearContext() {
  setCurrentProjectId(null);
  tempProjectId.value = undefined;
  message.info('已清除选定项目');
}

function goToMyProjects() {
  router.push('/project-manage/my-project');
}

function onDateChange() {
  if (currentProjectId.value && formModel.value.startDate && formModel.value.endDate) {
    calculatedWorkdays.value = calcWorkDays(formModel.value.startDate, formModel.value.endDate);
  } else {
    calculatedWorkdays.value = 0;
  }
}

function isWorkDay(dateStr: string) {
  const special = specialDates.value[dateStr];
  if (special) {
    return special === 'workday' || special === 'makeup';
  }
  const day = new Date(dateStr).getDay();
  return day !== 0 && day !== 6;
}

function calcWorkDays(start: string, end: string) {
  if (!start || !end) return 0;
  const s = new Date(start);
  const e = new Date(end);
  let count = 0;
  const curr = new Date(s);
  while (curr <= e) {
    const dateStr = `${curr.getFullYear()}-${String(curr.getMonth() + 1).padStart(2, '0')}-${String(curr.getDate()).padStart(2, '0')}`;
    if (isWorkDay(dateStr)) {
      count++;
    }
    curr.setDate(curr.getDate() + 1);
  }
  return count;
}

function handleAdd() {
  modalTitle.value = '新建里程碑';
  formModel.value = {
    id: undefined,
    projectId: currentProjectId.value!,
    name: '',
    startDate: '2026-06-01',
    endDate: '2026-06-15',
    workdays: 0,
    paymentPercent: 0,
    isPaymentNode: false,
    status: '未开始',
    remark: ''
  };
  onDateChange();
  modalVisible.value = true;
}

function handleEdit(record: any) {
  modalTitle.value = '编辑里程碑';
  const data = JSON.parse(JSON.stringify(record));
  if (data.isPaymentNode === undefined) {
    data.isPaymentNode = data.paymentPercent > 0;
  }
  formModel.value = data;
  onDateChange();
  modalVisible.value = true;
}

function handleInsert(index: number) {
  modalTitle.value = '插入里程碑';
  // 智能推断插入的时间段 (以前一个里程碑的终点为起点)
  const prevMilestone = milestones.value[index];
  let start = '2026-06-01';
  let end = '2026-06-15';
  if (prevMilestone) {
    const prevEnd = new Date(prevMilestone.endDate);
    prevEnd.setDate(prevEnd.getDate() + 1); // 次日
    start = prevEnd.toISOString().split('T')[0]!;
    prevEnd.setDate(prevEnd.getDate() + 10); // 往后延10天
    end = prevEnd.toISOString().split('T')[0]!;
  }

  formModel.value = {
    id: undefined,
    projectId: currentProjectId.value!,
    name: '插入的新阶段',
    startDate: start,
    endDate: end,
    workdays: 0,
    paymentPercent: 0,
    isPaymentNode: false,
    status: '未开始',
    remark: ''
  };
  onDateChange();
  modalVisible.value = true;
}

async function handleSave() {
  if (!formModel.value.name || !formModel.value.startDate || !formModel.value.endDate) {
    message.warning('请填写名称、开始 and 结束日期');
    return;
  }
  const ordered = milestones.value.filter((item) => item.id !== formModel.value.id);
  const previous = [...ordered].filter((item) => item.endDate < formModel.value.startDate).slice(-1)[0];
  const next = ordered.find((item) => item.startDate > formModel.value.endDate);
  if (previous && formModel.value.startDate <= previous.endDate) {
    message.warning(`开始时间必须晚于上一个里程碑结束时间：${previous.endDate}`);
    return;
  }
  if (next && formModel.value.endDate >= next.startDate) {
    message.warning(`结束时间必须早于下一个里程碑开始时间：${next.startDate}`);
    return;
  }
  if (!formModel.value.isPaymentNode) {
    formModel.value.paymentPercent = 0;
  }
  formModel.value.workdays = calculatedWorkdays.value;
  await saveMilestone(formModel.value);
  message.success('保存里程碑成功');
  modalVisible.value = false;
  await loadMilestones();
}

async function handleDelete(id: number) {
  await deleteMilestone(id);
  message.success('删除里程碑成功');
  await loadMilestones();
}

// 导出备份
async function exportMilestones() {
  if (!currentProjectId.value) return;
  const list = await exportMilestoneApi(currentProjectId.value);
  exportJson.value = JSON.stringify(list, null, 2);
  exportVisible.value = true;
}

function handleCopyExport() {
  navigator.clipboard.writeText(exportJson.value);
  message.success('里程碑JSON备份已复制到剪切板');
  exportVisible.value = false;
}

// 导入备份
function showImportModal() {
  importJson.value = '';
  importVisible.value = true;
}

async function handleImport() {
  try {
    const list = JSON.parse(importJson.value);
    if (Array.isArray(list)) {
      await importMilestones(currentProjectId.value!, list.map((m: any) => ({
        ...m,
        id: undefined,
        projectId: currentProjectId.value!,
      })));
      message.success('里程碑数据备份导入成功');
      importVisible.value = false;
      await loadMilestones();
    } else {
      message.error('导入数据必须是JSON数组格式');
    }
  } catch (e) {
    message.error('JSON解析失败，请检查输入格式');
  }
}

onMounted(() => {
  loadProjects();
  if (currentProjectId.value) {
    loadMilestones();
  }
});

watch(currentProjectId, () => {
  loadProjects();
  loadMilestones();
});
</script>

<style scoped>
.mb-4 {
  margin-bottom: 1rem;
}
.ml-2 {
  margin-left: 0.5rem;
}
.m-0 {
  margin: 0;
}
.font-bold {
  font-weight: 700;
}
.text-lg {
  font-size: 1.125rem;
}
.text-secondary {
  color: var(--ant-color-text-description);
}
.helper-text {
  font-size: 11px;
}
.current-project-card {
  background: var(--ant-color-fill-quaternary);
}
.payment-progress-card {
  border: 1px solid #ffd700;
  background: linear-gradient(135deg, #fffbf0 0%, #fff7d6 100%);
  box-shadow: 0 2px 8px rgba(255, 215, 0, 0.15);
}
</style>
