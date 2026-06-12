<template>
  <div class="p-4">
    <div v-if="!currentProjectId" class="p-4">
      <a-card class="text-center" style="margin-top: 100px; padding: 40px 0">
        <a-result
          status="warning"
          title="请先选择一个项目进行管理"
          sub-title="里程碑管理需要在具体的项目上下文中进行，请先选择一个项目。"
        >
          <template #extra>
            <a-space wrap>
              <a-select
                v-model:value="tempProjectId"
                style="width: 300px"
                placeholder="请选择要管理的项目"
              >
                <a-select-option
                  v-for="item in projectList"
                  :key="item.id"
                  :value="item.id"
                >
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

    <div v-else>
      <a-card class="mb-4 current-project-card" size="small">
        <div class="toolbar-row">
          <div>
            <span class="text-secondary">当前管理项目：</span>
            <span class="font-bold text-lg text-primary">{{
              currentProject?.name
            }}</span>
            <a-tag color="blue" class="ml-2">{{ currentProject?.code }}</a-tag>
          </div>
          <a-space wrap>
            <a-select
              v-model:value="switchingProjectId"
              style="width: 250px"
              placeholder="切换项目"
              size="small"
              @change="(v: any) => switchProject(Number(v))"
            >
              <a-select-option
                v-for="item in projectList"
                :key="item.id"
                :value="item.id"
              >
                {{ item.name }}
              </a-select-option>
            </a-select>
            <a-button size="small" @click="clearContext">清除当前选定</a-button>
          </a-space>
        </div>
      </a-card>

      <a-row :gutter="16" class="mb-4">
        <a-col :span="6">
          <a-card size="small">
            <a-statistic title="里程碑总数" :value="stats.totalCount" suffix="个" />
          </a-card>
        </a-col>
        <a-col :span="6">
          <a-card size="small">
            <a-statistic
              title="已完成里程碑"
              :value="stats.completedCount"
              suffix="个"
              :value-style="{ color: '#52c41a' }"
            />
          </a-card>
        </a-col>
        <a-col :span="6">
          <a-card size="small">
            <a-statistic
              title="总计划工作日"
              :value="stats.totalWorkdays"
              suffix="天"
              :value-style="{ color: '#1890ff' }"
            />
          </a-card>
        </a-col>
        <a-col :span="6">
          <a-card size="small" class="payment-progress-card">
            <a-statistic
              title="付款进度"
              :value="stats.paymentProgress"
              suffix="%"
              :value-style="{ color: '#d46b08' }"
            />
          </a-card>
        </a-col>
      </a-row>

      <a-card class="mb-4" size="small">
        <div class="toolbar-row">
          <h3 class="font-bold text-base" style="margin: 0">里程碑主计划</h3>
          <a-space wrap>
            <a-button type="primary" @click="handleAdd">新建里程碑</a-button>
            <a-button @click="triggerImport">导入备份</a-button>
            <a-button @click="exportMilestones">导出备份</a-button>
          </a-space>
        </div>
      </a-card>

      <a-card>
        <a-table
          :columns="columns"
          :data-source="milestones"
          :loading="loading"
          :pagination="false"
          :row-key="(record: any) => record.id"
        >
          <template #bodyCell="{ column, record, index, text }">
            <template v-if="column.key === 'index'">
              {{ index + 1 }}
            </template>
            <template v-else-if="column.key === 'startDate'">
              {{ toDateStr(record.startDate) || '-' }}
            </template>
            <template v-else-if="column.key === 'endDate'">
              {{ toDateStr(record.endDate) || '-' }}
            </template>
            <template v-else-if="column.key === 'paymentPercent'">
              <span v-if="record.isPaymentNode || record.paymentPercent > 0">
                <a-tag color="warning">{{ record.paymentPercent }}%</a-tag>
              </span>
              <span v-else>-</span>
            </template>
            <template v-else-if="column.key === 'status'">
              <a-tag
                :color="
                  record.status === '已完成'
                    ? 'green'
                    : record.status === '进行中'
                      ? 'blue'
                      : 'default'
                "
              >
                {{ record.status }}
              </a-tag>
            </template>
            <template v-else-if="column.key === 'action'">
              <a-space>
                <a-button type="link" size="small" @click="handleEdit(record as any)">编辑</a-button>
                <a-button type="link" size="small" @click="handleInsert(index)">插入</a-button>
                <a-popconfirm
                  title="确定要删除这个里程碑吗？"
                  ok-text="是"
                  cancel-text="否"
                  @confirm="handleDelete(record.id)"
                >
                  <a-button type="link" size="small" style="color: #ff4d4f">删除</a-button>
                </a-popconfirm>
              </a-space>
            </template>
            <template v-else>
              {{ text }}
            </template>
          </template>
        </a-table>
      </a-card>
    </div>

    <a-modal
      v-model:visible="modalVisible"
      :title="modalTitle"
      @ok="handleSave"
      @cancel="modalVisible = false"
      :confirm-loading="saving"
    >
      <a-form layout="vertical" :model="formModel">
        <a-form-item label="里程碑名称" required>
          <a-input v-model:value="formModel.name" placeholder="请输入里程碑名称" />
        </a-form-item>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="开始日期" required>
              <a-date-picker v-model:value="formModel.startDate" value-format="YYYY-MM-DD" style="width: 100%" placeholder="开始日期" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="结束日期" required>
              <a-date-picker v-model:value="formModel.endDate" value-format="YYYY-MM-DD" style="width: 100%" placeholder="结束日期" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="工作日（自动计算）">
          <a-input-number :value="formModel.workdays" disabled style="width: 100%" />
        </a-form-item>
        <a-form-item label="状态" required>
          <a-select v-model:value="formModel.status">
            <a-select-option value="未开始">未开始</a-select-option>
            <a-select-option value="进行中">进行中</a-select-option>
            <a-select-option value="已完成">已完成</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="付款节点">
          <a-switch v-model:checked="formModel.isPaymentNode" />
        </a-form-item>
        <a-form-item v-if="formModel.isPaymentNode" label="付款比例 (%)">
          <a-input-number
            v-model:value="formModel.paymentPercent"
            :min="0"
            :max="100"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="备注">
          <a-textarea v-model:value="formModel.remark" :rows="2" />
        </a-form-item>
      </a-form>
    </a-modal>

    <input
      ref="importInputRef"
      class="hidden-input"
      type="file"
      accept=".json,application/json"
      @change="handleImportFile"
    />
  </div>
</template>

<script lang="ts" setup>
import type { WorkinghourMilestoneApi } from '#/api/workinghour/milestone';

import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

import { downloadFileFromBlob } from '@vben/utils';

import {
  Button as AButton,
  Card as ACard,
  Col as ACol,
  DatePicker as ADatePicker,
  Form as AForm,
  FormItem as AFormItem,
  Input as AInput,
  InputNumber as AInputNumber,
  Modal as AModal,
  Popconfirm as APopconfirm,
  Result as AResult,
  Row as ARow,
  Select as ASelect,
  SelectOption as ASelectOption,
  Space as ASpace,
  Statistic as AStatistic,
  Switch as ASwitch,
  Table as ATable,
  Tag as ATag,
  Textarea as ATextarea,
  message,
} from 'ant-design-vue';

import {
  deleteMilestone,
  exportMilestones as exportMilestonesApi,
  getMilestoneList,
  importMilestones,
  saveMilestone,
} from '#/api/workinghour/milestone';

import { getProjectCalendar, type WorkinghourCalendarApi } from '#/api/workinghour/calendar';

import {
  currentProject,
  currentProjectId,
  currentProjectList,
  loadCurrentProjectList,
  setCurrentProjectId,
} from '../utils/context';

defineOptions({ name: 'WorkingHourPlanMilestones' });

const router = useRouter();

const tempProjectId = ref<number>();
const switchingProjectId = ref<number>();
const projectList = currentProjectList;
const milestones = ref<WorkinghourMilestoneApi.Milestone[]>([]);
const loading = ref(false);
const saving = ref(false);
const importInputRef = ref<HTMLInputElement>();

// ---- 日历特殊日期（用于计算工作日）----
const calendarSpecials = ref<Record<string, WorkinghourCalendarApi.DayType>>({});

async function loadCalendar() {
  if (!currentProjectId.value) {
    calendarSpecials.value = {};
    return;
  }
  try {
    const cal = await getProjectCalendar(currentProjectId.value);
    if (cal?.specialDates) {
      calendarSpecials.value = JSON.parse(cal.specialDates);
    } else {
      calendarSpecials.value = {};
    }
  } catch {
    calendarSpecials.value = {};
  }
}

/** 根据开始/结束日期计算工作日天数 */
function calcWorkdays(startStr: string, endStr: string): number {
  if (!startStr || !endStr) return 0;
  const start = parseDateStr(startStr);
  const end = parseDateStr(endStr);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return 0;
  if (end < start) return 0;

  let count = 0;
  const cur = new Date(start);
  while (cur <= end) {
    const key = formatDateToYMD(cur);
    const special = calendarSpecials.value[key];
    const dow = cur.getDay(); // 0=Sun, 6=Sat

    // 有特殊标记则以标记为准，否则按默认周一~周五算工作日
    if (special === 'makeup' || special === 'workday') {
      count++;
    } else if (special === 'holiday' || special === 'weekend') {
      // 不算工作日
    } else if (dow !== 0 && dow !== 6) {
      count++;
    }
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

/** 根据 formModel 的起止日期实时计算工作日并写入 formModel.workdays */
function recalcWorkdays() {
  if (formModel.value.startDate && formModel.value.endDate) {
    formModel.value.workdays = calcWorkdays(formModel.value.startDate, formModel.value.endDate);
  }
}

const stats = computed(() => {
  const list = milestones.value;
  const totalCount = list.length;
  const completedCount = list.filter((m) => m.status === '已完成').length;
  const totalWorkdays = list.reduce((sum, m) => sum + (m.workdays || 0), 0);
  const paymentProgress = list
    .filter((m) => m.isPaymentNode && m.status === '已完成')
    .reduce((sum, m) => sum + (m.paymentPercent || 0), 0);
  return { totalCount, completedCount, totalWorkdays, paymentProgress };
});

const columns = [
  { title: '序号', key: 'index', width: 70 },
  { title: '里程碑名称', dataIndex: 'name', key: 'name' },
  { title: '开始日期', dataIndex: 'startDate', key: 'startDate' },
  { title: '结束日期', dataIndex: 'endDate', key: 'endDate' },
  { title: '工作日', dataIndex: 'workdays', key: 'workdays' },
  { title: '付款比例', key: 'paymentPercent', width: 120 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '备注', dataIndex: 'remark', key: 'remark' },
  { title: '操作', key: 'action', width: 200 },
];

// ---- 弹窗 ----
const modalVisible = ref(false);
const modalTitle = ref('新建里程碑');

const emptyForm = (): WorkinghourMilestoneApi.Milestone => ({
  projectId: currentProjectId.value!,
  name: '',
  startDate: '',
  endDate: '',
  workdays: 0,
  paymentPercent: 0,
  isPaymentNode: false,
  status: '未开始',
  remark: '',
});

const formModel = ref<WorkinghourMilestoneApi.Milestone>(emptyForm());

// ---- 数据加载 ----
async function loadMilestones() {
  if (!currentProjectId.value) return;
  loading.value = true;
  try {
    // 每次加载里程碑前先刷新日历，确保日历变更立刻生效
    await loadCalendar();
    const list = await getMilestoneList(currentProjectId.value);
    // 根据当前日历重新计算所有里程碑的工作日
    for (const m of list) {
      if (m.startDate && m.endDate) {
        m.workdays = calcWorkdays(toDateStr(m.startDate), toDateStr(m.endDate));
      }
    }
    milestones.value = list;
  } finally {
    loading.value = false;
  }
}

async function loadProjects() {
  await loadCurrentProjectList();
  if (currentProjectId.value) {
    switchingProjectId.value = currentProjectId.value;
  }
}

function confirmProject() {
  if (!tempProjectId.value) {
    message.warning('请选择一个项目');
    return;
  }
  setCurrentProjectId(tempProjectId.value);
  switchingProjectId.value = tempProjectId.value;
  message.success('里程碑数据载入成功');
  loadMilestones();
}

function switchProject(val: number) {
  setCurrentProjectId(val);
  message.success('已切换项目上下文');
  loadMilestones();
}

function clearContext() {
  setCurrentProjectId(null);
  tempProjectId.value = undefined;
  switchingProjectId.value = undefined;
  milestones.value = [];
  message.info('已清除选定项目');
}

function goToMyProjects() {
  router.push('/project-manage/my-project');
}

// ---- 新增 ----
function handleAdd() {
  modalTitle.value = '新建里程碑';
  const last = milestones.value[milestones.value.length - 1];
  const defaultStart = last
    ? nextDay(last.endDate)
    : '2026-06-01';
  const defaultEnd = last
    ? nextDay(defaultStart, 14)
    : '2026-06-15';
  formModel.value = {
    ...emptyForm(),
    startDate: defaultStart,
    endDate: defaultEnd,
  };
  recalcWorkdays();
  modalVisible.value = true;
}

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
  // 已经是 YYYY-MM-DD 格式
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.substring(0, 10);
  // 尝试作为时间戳解析
  const num = Number(str);
  if (!isNaN(num) && num > 1000000000000) {
    return toDateStr(num);
  }
  return '';
}

function parseDateStr(dateStr: string | number): Date {
  const formatted = toDateStr(dateStr);
  if (!formatted) return new Date(2026, 5, 1);
  const parts = formatted.split('-');
  const year = parseInt(parts[0] || '2026', 10);
  const month = parseInt(parts[1] || '6', 10) - 1;
  const day = parseInt(parts[2] || '1', 10);
  return new Date(year, month, day);
}

function formatDateToYMD(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function nextDay(dateStr: string | number, offset = 1): string {
  if (dateStr === undefined || dateStr === null || dateStr === '') return '';
  const d = parseDateStr(dateStr);
  d.setDate(d.getDate() + offset);
  return formatDateToYMD(d);
}

function prevDay(dateStr: string | number): string {
  return nextDay(dateStr, -1);
}

// ---- 编辑 ----
function handleEdit(record: WorkinghourMilestoneApi.Milestone) {
  modalTitle.value = '编辑里程碑';
  formModel.value = {
    ...record,
    startDate: toDateStr(record.startDate),
    endDate: toDateStr(record.endDate),
    isPaymentNode: record.isPaymentNode ?? (record.paymentPercent || 0) > 0,
  };
  recalcWorkdays();
  modalVisible.value = true;
}

// ---- 插入 ----
function handleInsert(index: number) {
  modalTitle.value = '插入里程碑';
  const prev = milestones.value[index];
  const next = milestones.value[index + 1];
  const defaultStart = prev ? nextDay(prev.endDate) : '2026-06-01';
  const defaultEnd = next
    ? prevDay(next.startDate)
    : nextDay(defaultStart, 14);
  formModel.value = {
    ...emptyForm(),
    name: '插入的新阶段',
    startDate: defaultStart,
    endDate: defaultEnd,
  };
  recalcWorkdays();
  modalVisible.value = true;
}

// ---- 保存 ----
async function handleSave() {
  if (!formModel.value.name || !formModel.value.startDate || !formModel.value.endDate) {
    message.warning('请填写名称、开始和结束日期');
    return;
  }
  if (!formModel.value.isPaymentNode) {
    formModel.value.paymentPercent = 0;
  }
  formModel.value.projectId = currentProjectId.value!;
  saving.value = true;
  try {
    await saveMilestone(formModel.value);
    message.success('保存里程碑成功');
    modalVisible.value = false;
    await loadMilestones();
  } catch (e: any) {
    message.error(e?.message || '保存失败，请检查数据');
  } finally {
    saving.value = false;
  }
}

// ---- 删除 ----
async function handleDelete(id: number) {
  await deleteMilestone(id);
  message.success('删除里程碑成功');
  await loadMilestones();
}

// ---- 导入导出 ----
function triggerImport() {
  importInputRef.value?.click();
}

async function handleImportFile(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text()) as WorkinghourMilestoneApi.Milestone[];
    if (!Array.isArray(parsed)) {
      message.error('导入数据必须是 JSON 数组格式');
      return;
    }
    await importMilestones(currentProjectId.value!, parsed);
    message.success('里程碑导入成功');
    await loadMilestones();
  } catch (e: any) {
    message.error(e?.message || '导入失败，请检查文件格式');
  } finally {
    input.value = '';
  }
}

async function exportMilestones() {
  const list = await exportMilestonesApi(currentProjectId.value!);
  downloadFileFromBlob({
    fileName: `${currentProject.value?.code || 'project'}-milestones.json`,
    source: new Blob([JSON.stringify(list, null, 2)], {
      type: 'application/json;charset=utf-8',
    }),
  });
}

onMounted(async () => {
  await loadProjects();
  await loadCalendar();
  if (currentProjectId.value) {
    await loadMilestones();
  }
});

watch(currentProjectId, async () => {
  await loadProjects();
  await loadCalendar();
  await loadMilestones();
});

// 编辑弹窗中日期改变时实时重算工作日
watch(
  () => [formModel.value.startDate, formModel.value.endDate],
  () => {
    if (modalVisible.value) {
      recalcWorkdays();
    }
  },
);
</script>

<style scoped>
.mb-4 {
  margin-bottom: 1rem;
}
.ml-2 {
  margin-left: 0.5rem;
}
.font-bold {
  font-weight: 700;
}
.text-base {
  font-size: 1rem;
}
.text-lg {
  font-size: 1.125rem;
}
.text-secondary {
  color: var(--ant-color-text-description);
}
.current-project-card {
  background: var(--ant-color-fill-quaternary);
}
.toolbar-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.payment-progress-card {
  border: 1px solid #ffd700;
  background: linear-gradient(135deg, #fffbf0 0%, #fff7d6 100%);
  box-shadow: 0 2px 8px rgba(255, 215, 0, 0.15);
}
.hidden-input {
  display: none;
}
</style>

