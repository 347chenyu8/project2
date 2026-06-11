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
        <a-col :span="4">
          <a-card size="small">
            <a-statistic title="总天数 (所选月)" :value="stats.total" suffix="天" />
          </a-card>
        </a-col>
        <a-col :span="5">
          <a-card size="small">
            <a-statistic title="工作日" :value="stats.workday" suffix="天" :value-style="{ color: '#1890ff' }" />
          </a-card>
        </a-col>
        <a-col :span="5">
          <a-card size="small">
            <a-statistic title="周末" :value="stats.weekend" suffix="天" :value-style="{ color: '#52c41a' }" />
          </a-card>
        </a-col>
        <a-col :span="5">
          <a-card size="small">
            <a-statistic title="节假日" :value="stats.holiday" suffix="天" :value-style="{ color: '#f5222d' }" />
          </a-card>
        </a-col>
        <a-col :span="5">
          <a-card size="small">
            <a-statistic title="补班日" :value="stats.makeup" suffix="天" :value-style="{ color: '#fa8c16' }" />
          </a-card>
        </a-col>
      </a-row>

      <!-- 控制及批量设置区 -->
      <a-card class="mb-4">
        <div class="flex justify-between items-center" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
          <!-- 月份选择 -->
          <a-space>
            <a-button @click="changeMonth(-1)">上个月</a-button>
            <span class="font-bold text-lg" style="min-width: 100px; text-align: center;">
              {{ currentYear }} 年 {{ currentMonth + 1 }} 月
            </span>
            <a-button @click="changeMonth(1)">下个月</a-button>
            <a-select v-model:value="currentMonth" style="width: 100px" @change="loadMonthDays">
              <a-select-option v-for="m in 12" :key="m-1" :value="m-1">{{ m }} 月</a-select-option>
            </a-select>
          </a-space>

          <!-- 图例 -->
          <a-space>
            <span class="font-bold mr-2">图例:</span>
            <a-badge color="#e6f7ff" text="工作日" style="padding: 2px 8px; border-radius: 4px; border: 1px solid #91d5ff;" />
            <a-badge color="#f6ffed" text="周末" style="padding: 2px 8px; border-radius: 4px; border: 1px solid #b7eb8f;" />
            <a-badge color="#fff1f0" text="法定节假日" style="padding: 2px 8px; border-radius: 4px; border: 1px solid #ffa39e;" />
            <a-badge color="#fff7e6" text="补班日" style="padding: 2px 8px; border-radius: 4px; border: 1px solid #ffd591;" />
          </a-space>

          <!-- 批量设置 -->
          <a-space>
            <span class="text-secondary">批量操作当前月:</span>
            <a-button type="primary" size="small" @click="setAllWorkday">设为全部工作日</a-button>
            <a-button size="small" @click="resetCalendar">恢复周末设置</a-button>
            <a-button size="small" @click="openImportModal">导入</a-button>
            <a-button size="small" @click="openExportModal">导出</a-button>
          </a-space>
        </div>
      </a-card>

      <a-card class="mb-4" size="small">
        <div class="backup-row">
          <a-radio-group v-model:value="selectedBackupKey">
            <a-radio-button v-for="item in backups" :key="item.key" :value="item.key">
              {{ item.label }}
            </a-radio-button>
          </a-radio-group>
          <a-space wrap>
            <a-input v-model:value="backupLabel" style="width: 180px" placeholder="备份名称" />
            <a-button type="primary" @click="saveBackup">保存</a-button>
            <a-button :disabled="!selectedBackupKey" @click="applyBackup">切换备份</a-button>
          </a-space>
        </div>
      </a-card>

      <!-- 日历网格 -->
      <a-card title="点击某天切换该天的工作状态" class="mb-4">
        <div class="calendar-grid">
          <!-- 星期头 -->
            <div class="week-header-row">
            <div class="week-day-header">周一</div>
            <div class="week-day-header">周二</div>
            <div class="week-day-header">周三</div>
            <div class="week-day-header">周四</div>
            <div class="week-day-header">周五</div>
            <div class="week-day-header">周六</div>
            <div class="week-day-header">周日</div>
          </div>

          <!-- 日期格子 -->
          <div class="days-container">
            <!-- 占位格子 -->
            <div v-for="empty in firstDayOffset" :key="'empty-'+empty" class="day-cell day-empty"></div>

            <!-- 实际日期格子 -->
            <div
              v-for="day in monthDays"
              :key="day.dateStr"
              class="day-cell"
              :class="day.type"
              @click="toggleDayType(day)"
            >
              <div class="day-number">{{ day.dayNum }}</div>
              <div class="day-label">{{ getDayLabel(day.type) }}</div>
            </div>
          </div>
        </div>
      </a-card>
    </div>

    <a-modal v-model:visible="importVisible" title="导入工作日历" @ok="handleImport" @cancel="importVisible = false">
      <a-textarea v-model:value="importJson" :rows="8" placeholder="粘贴导出的 JSON 数据" />
    </a-modal>
    <a-modal v-model:visible="exportVisible" title="导出工作日历" ok-text="复制" cancel-text="关闭" @ok="copyExport" @cancel="exportVisible = false">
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
  Badge as ABadge,
  RadioGroup as ARadioGroup,
  RadioButton as ARadioButton,
  Input as AInput,
  Modal as AModal,
  Textarea as ATextarea,
  message
} from 'ant-design-vue';
import {
  applyProjectCalendarBackup,
  getProjectCalendar,
  saveProjectCalendarBackup,
  saveProjectCalendarSpecial,
} from '#/api/workinghour/calendar';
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

// 日历状态
const currentYear = ref(2026);
const currentMonth = ref(5); // 默认6月 (0-based: 5)
const monthDays = ref<any[]>([]);
const backups = ref<Array<{ key: string; label: string }>>([]);
const selectedBackupKey = ref('');
const backupLabel = ref('');
const importVisible = ref(false);
const importJson = ref('');
const exportVisible = ref(false);
const exportJson = ref('');
const currentSpecialDates = ref<Record<string, 'workday' | 'holiday' | 'weekend' | 'makeup'>>({});

// 统计
const stats = ref({
  total: 0,
  workday: 0,
  weekend: 0,
  holiday: 0,
  makeup: 0
});

// 计算当月第一天的星期偏移量 (0:周日, 1:周一...)
const firstDayOffset = computed(() => {
  const day = new Date(currentYear.value, currentMonth.value, 1).getDay();
  return day === 0 ? 6 : day - 1;
});

async function loadProjects() {
  await loadCurrentProjectList();
  if (currentProjectId.value) {
    switchingProjectId.value = currentProjectId.value;
  }
}

async function confirmProject() {
  if (tempProjectId.value) {
    setCurrentProjectId(tempProjectId.value);
    switchingProjectId.value = tempProjectId.value;
    message.success('已选择项目，日历载入成功');
    await loadMonthDays();
    await loadBackups();
  } else {
    message.warning('请先选择一个项目');
  }
}

async function switchProject(val: any) {
  setCurrentProjectId(val);
  message.success('已切换项目上下文');
  await loadMonthDays();
  await loadBackups();
}

function clearContext() {
  setCurrentProjectId(null);
  tempProjectId.value = undefined;
  message.info('已清除选定项目');
}

function goToMyProjects() {
  router.push('/project-manage/my-project');
}

// 载入当月的所有日期及它们的状态
async function loadMonthDays() {
  if (!currentProjectId.value) return;

  const projId = currentProjectId.value;
  const daysInMonth = new Date(currentYear.value, currentMonth.value + 1, 0).getDate();
  const list = [];
  const calendar = await getProjectCalendar(projId);
  currentSpecialDates.value = calendar.specialDates ? JSON.parse(calendar.specialDates) : {};
  const specials = currentSpecialDates.value;

  let tc = 0, wc = 0, sec = 0, hc = 0, mc = 0;

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(currentYear.value, currentMonth.value, d);
    const dateStr = `${currentYear.value}-${String(currentMonth.value + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dayOfWeek = date.getDay();

    let type: 'workday' | 'weekend' | 'holiday' | 'makeup' = 'workday';

    // 默认逻辑
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      type = 'weekend';
    }

    // 覆盖逻辑
    if (specials[dateStr]) {
      type = specials[dateStr];
    }

    list.push({
      dateStr,
      dayNum: d,
      dayOfWeek,
      type
    });

    // 统计
    tc++;
    if (type === 'workday') wc++;
    else if (type === 'weekend') sec++;
    else if (type === 'holiday') hc++;
    else if (type === 'makeup') mc++;
  }

  monthDays.value = list;
  stats.value = {
    total: tc,
    workday: wc,
    weekend: sec,
    holiday: hc,
    makeup: mc
  };
}

async function loadBackups() {
  if (!currentProjectId.value) return;
  const calendar = await getProjectCalendar(currentProjectId.value);
  const allBackups = calendar.backups ? JSON.parse(calendar.backups) : [];
  backups.value = allBackups.map((item: any) => ({
    key: item.key,
    label: item.label,
  }));
  if (backups.value.length > 0 && !selectedBackupKey.value) {
    selectedBackupKey.value = backups.value[backups.value.length - 1]!.key;
  }
}

function getDayLabel(type: string) {
  switch (type) {
    case 'workday': return '工作日';
    case 'weekend': return '周末';
    case 'holiday': return '节假日';
    case 'makeup': return '补班';
    default: return '';
  }
}

// 点击日期循环切换状态
async function toggleDayType(day: any) {
  if (!currentProjectId.value) return;

  const types: ('workday' | 'weekend' | 'holiday' | 'makeup')[] = ['workday', 'weekend', 'holiday', 'makeup'];
  const nextIdx = (types.indexOf(day.type) + 1) % types.length;
  const nextType = types[nextIdx]!;

  day.type = nextType;

  // 保存到 localStorage
  const projId = currentProjectId.value;
  const specials = { ...currentSpecialDates.value };
  specials[day.dateStr] = nextType;
  await saveProjectCalendarSpecial(projId, JSON.stringify(specials));
  currentSpecialDates.value = specials;

  // 刷新统计
  await loadMonthDays();
}

// 设为全部工作日
async function setAllWorkday() {
  if (!currentProjectId.value) return;
  const projId = currentProjectId.value;
  const specials = { ...currentSpecialDates.value };

  monthDays.value.forEach(day => {
    day.type = 'workday';
    specials[day.dateStr] = 'workday';
  });

  await saveProjectCalendarSpecial(projId, JSON.stringify(specials));
  currentSpecialDates.value = specials;
  await loadMonthDays();
  message.success('当前月份已批量设为全部工作日');
}

// 恢复默认日历
async function resetCalendar() {
  if (!currentProjectId.value) return;
  const projId = currentProjectId.value;
  const specials = { ...currentSpecialDates.value };

  monthDays.value.forEach(day => {
    delete specials[day.dateStr];
  });

  await saveProjectCalendarSpecial(projId, JSON.stringify(specials));
  currentSpecialDates.value = specials;
  await loadMonthDays();
  message.success('当前月份已恢复周末设置');
}

async function saveBackup() {
  if (!currentProjectId.value) return;
  const label = backupLabel.value || `备份${backups.value.length + 1}`;
  const result = await saveProjectCalendarBackup(
    currentProjectId.value,
    label,
    JSON.stringify(currentSpecialDates.value),
  );
  const backupsResult = result.backups ? JSON.parse(result.backups) : [];
  backups.value = backupsResult.map((item: any) => ({ key: item.key, label: item.label }));
  selectedBackupKey.value = backups.value[backups.value.length - 1]!.key;
  backupLabel.value = '';
  message.success('日历备份已保存');
}

async function applyBackup() {
  if (!currentProjectId.value || !selectedBackupKey.value) return;
  await applyProjectCalendarBackup(currentProjectId.value, selectedBackupKey.value);
  await loadMonthDays();
  await loadBackups();
  const selected = backups.value.find(item => item.key === selectedBackupKey.value);
  message.success(`已切换到备份：${selected?.label || ''}`);
}

function openImportModal() {
  importJson.value = '';
  importVisible.value = true;
}

async function handleImport() {
  if (!currentProjectId.value) return;
  try {
    const parsed = JSON.parse(importJson.value);
    await saveProjectCalendarSpecial(currentProjectId.value, JSON.stringify(parsed));
    importVisible.value = false;
    await loadMonthDays();
    message.success('工作日历导入成功');
  } catch {
    message.error('导入失败，请检查 JSON 格式');
  }
}

function openExportModal() {
  if (!currentProjectId.value) return;
  exportJson.value = JSON.stringify(currentSpecialDates.value || {}, null, 2);
  exportVisible.value = true;
}

function copyExport() {
  navigator.clipboard.writeText(exportJson.value);
  exportVisible.value = false;
  message.success('工作日历已复制');
}

async function changeMonth(delta: number) {
  let nextMonth = currentMonth.value + delta;
  let nextYear = currentYear.value;
  if (nextMonth < 0) {
    nextMonth = 11;
    nextYear--;
  } else if (nextMonth > 11) {
    nextMonth = 0;
    nextYear++;
  }
  currentMonth.value = nextMonth;
  currentYear.value = nextYear;
  await loadMonthDays();
}

onMounted(() => {
  loadProjects();
  if (currentProjectId.value) {
    loadMonthDays();
    loadBackups();
  }
});

watch(currentProjectId, () => {
  loadProjects();
  loadMonthDays();
  loadBackups();
});
</script>

<style scoped>
.mb-4 {
  margin-bottom: 1rem;
}
.ml-2 {
  margin-left: 0.5rem;
}
.mr-2 {
  margin-right: 0.5rem;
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
.current-project-card {
  background: var(--ant-color-fill-quaternary);
}
.backup-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.calendar-grid {
  border: 1px solid #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
}

.week-header-row {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  background-color: #fafafa;
  border-bottom: 1px solid #f0f0f0;
}

.week-day-header {
  padding: 12px 0;
  text-align: center;
  font-weight: 600;
}

.days-container {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
}

.day-cell {
  aspect-ratio: 1.2;
  padding: 8px;
  border-right: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.day-cell:nth-child(7n) {
  border-right: none;
}

.day-cell:hover {
  background-color: #f5f5f5 !important;
}

.day-empty {
  cursor: default;
  background-color: #fafafa;
}
.day-empty:hover {
  background-color: #fafafa !important;
}

.day-number {
  font-weight: bold;
  font-size: 16px;
}

.day-label {
  font-size: 12px;
  text-align: right;
  padding: 2px 4px;
  border-radius: 3px;
}

/* 状态样式颜色及边框 */
.workday {
  background-color: #e6f7ff;
}
.workday .day-label {
  color: #1890ff;
  border: 1px solid #91d5ff;
}

.weekend {
  background-color: #f6ffed;
}
.weekend .day-label {
  color: #52c41a;
  border: 1px solid #b7eb8f;
}

.holiday {
  background-color: #fff1f0;
}
.holiday .day-label {
  color: #f5222d;
  border: 1px solid #ffa39e;
}

.makeup {
  background-color: #fff7e6;
}
.makeup .day-label {
  color: #fa8c16;
  border: 1px solid #ffd591;
}
</style>
