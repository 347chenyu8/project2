<template>
  <div class="p-4">
    <div v-if="!currentProjectId" class="p-4">
      <a-card class="text-center" style="margin-top: 100px; padding: 40px 0">
        <a-result
          status="warning"
          title="请先选择一个项目进行管理"
          sub-title="项目工作日历需要在具体的项目上下文中维护，请先选择一个项目。"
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
              @change="(value) => switchProject(Number(value))"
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
        <a-col :span="4">
          <a-card size="small">
            <a-statistic title="总天数（所选月）" :value="stats.total" suffix="天" />
          </a-card>
        </a-col>
        <a-col :span="5">
          <a-card size="small">
            <a-statistic
              title="工作日"
              :value="stats.workday"
              suffix="天"
              :value-style="{ color: '#1890ff' }"
            />
          </a-card>
        </a-col>
        <a-col :span="5">
          <a-card size="small">
            <a-statistic
              title="周末"
              :value="stats.weekend"
              suffix="天"
              :value-style="{ color: '#52c41a' }"
            />
          </a-card>
        </a-col>
        <a-col :span="5">
          <a-card size="small">
            <a-statistic
              title="节假日"
              :value="stats.holiday"
              suffix="天"
              :value-style="{ color: '#f5222d' }"
            />
          </a-card>
        </a-col>
        <a-col :span="5">
          <a-card size="small">
            <a-statistic
              title="补班日"
              :value="stats.makeup"
              suffix="天"
              :value-style="{ color: '#fa8c16' }"
            />
          </a-card>
        </a-col>
      </a-row>

      <a-card class="mb-4">
        <div class="toolbar-row">
          <a-space wrap>
            <a-button @click="changeMonth(-1)">上个月</a-button>
            <span class="month-title">
              {{ currentYear }} 年 {{ currentMonth + 1 }} 月
            </span>
            <a-button @click="changeMonth(1)">下个月</a-button>
            <a-select
              v-model:value="currentMonth"
              style="width: 100px"
              @change="loadMonthDays"
            >
              <a-select-option v-for="m in 12" :key="m - 1" :value="m - 1">
                {{ m }} 月
              </a-select-option>
            </a-select>
          </a-space>

          <a-space wrap>
            <span class="font-bold mr-2">图例:</span>
            <a-badge
              color="#e6f7ff"
              text="工作日"
              style="padding: 2px 8px; border-radius: 4px; border: 1px solid #91d5ff"
            />
            <a-badge
              color="#f6ffed"
              text="周末"
              style="padding: 2px 8px; border-radius: 4px; border: 1px solid #b7eb8f"
            />
            <a-badge
              color="#fff1f0"
              text="法定节假日"
              style="padding: 2px 8px; border-radius: 4px; border: 1px solid #ffa39e"
            />
            <a-badge
              color="#fff7e6"
              text="补班日"
              style="padding: 2px 8px; border-radius: 4px; border: 1px solid #ffd591"
            />
          </a-space>

          <a-space wrap>
            <span class="text-secondary">批量操作当前月:</span>
            <a-button type="primary" size="small" @click="setAllWorkday">
              设为全部工作日
            </a-button>
            <a-button size="small" @click="resetCalendar">恢复默认设置</a-button>
            <a-button size="small" @click="triggerImport">导入 JSON</a-button>
            <a-button size="small" @click="exportCalendar">导出 JSON</a-button>
          </a-space>
        </div>
      </a-card>

      <a-card class="mb-4" size="small" title="日历备份">
        <div class="backup-row">
          <a-space wrap>
            <a-select
              v-model:value="selectedBackupLabel"
              style="width: 220px"
              placeholder="请选择备份"
              allow-clear
            >
              <a-select-option
                v-for="item in backups"
                :key="item.label"
                :value="item.label"
              >
                {{ item.label }}
              </a-select-option>
            </a-select>
            <a-button :disabled="!selectedBackupLabel" @click="applyBackup">
              应用备份
            </a-button>
          </a-space>
          <a-space wrap>
            <a-input
              v-model:value="backupLabel"
              style="width: 200px"
              placeholder="输入备份名称"
            />
            <a-button type="primary" @click="saveBackup">
              保存或覆盖备份
            </a-button>
          </a-space>
        </div>
      </a-card>

      <a-card title="点击某天切换该天的工作状态" class="mb-4">
        <div class="calendar-grid">
          <div class="week-header-row">
            <div class="week-day-header">周一</div>
            <div class="week-day-header">周二</div>
            <div class="week-day-header">周三</div>
            <div class="week-day-header">周四</div>
            <div class="week-day-header">周五</div>
            <div class="week-day-header">周六</div>
            <div class="week-day-header">周日</div>
          </div>

          <div class="days-container">
            <div
              v-for="empty in firstDayOffset"
              :key="`empty-${empty}`"
              class="day-cell day-empty"
            ></div>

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
import type { WorkinghourCalendarApi } from '#/api/workinghour/calendar';

import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

import { downloadFileFromBlob } from '@vben/utils';

import {
  Badge as ABadge,
  Button as AButton,
  Card as ACard,
  Col as ACol,
  Input as AInput,
  Result as AResult,
  Row as ARow,
  Select as ASelect,
  SelectOption as ASelectOption,
  Space as ASpace,
  Statistic as AStatistic,
  Tag as ATag,
  message,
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

defineOptions({
  name: 'WorkingHourPlanCalendar',
});

type DayType = WorkinghourCalendarApi.DayType;

interface CalendarDay {
  dateStr: string;
  dayNum: number;
  type: DayType;
}

const router = useRouter();
const now = new Date();

const tempProjectId = ref<number>();
const switchingProjectId = ref<number>();
const projectList = currentProjectList;
const currentYear = ref(now.getFullYear());
const currentMonth = ref(now.getMonth());
const monthDays = ref<CalendarDay[]>([]);
const backups = ref<WorkinghourCalendarApi.BackupItem[]>([]);
const selectedBackupLabel = ref<string>();
const backupLabel = ref('');
const importInputRef = ref<HTMLInputElement>();
const currentSpecialDates = ref<Record<string, DayType>>({});

const stats = ref({
  total: 0,
  workday: 0,
  weekend: 0,
  holiday: 0,
  makeup: 0,
});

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
  if (!tempProjectId.value) {
    message.warning('请先选择一个项目');
    return;
  }
  setCurrentProjectId(tempProjectId.value);
  switchingProjectId.value = tempProjectId.value;
  await refreshCalendarPage();
  message.success('已选择项目，工作日历载入成功');
}

async function switchProject(projectId: number) {
  setCurrentProjectId(projectId);
  await refreshCalendarPage();
  message.success('已切换项目上下文');
}

function clearContext() {
  setCurrentProjectId(null);
  tempProjectId.value = undefined;
  switchingProjectId.value = undefined;
  monthDays.value = [];
  backups.value = [];
  selectedBackupLabel.value = undefined;
  currentSpecialDates.value = {};
  message.info('已清除选定项目');
}

function goToMyProjects() {
  router.push('/project-manage/my-project');
}

function parseSpecialDates(value?: string) {
  if (!value) {
    return {};
  }
  try {
    return JSON.parse(value) as Record<string, DayType>;
  } catch {
    return {};
  }
}

function parseBackups(value?: string) {
  if (!value) {
    return [];
  }
  try {
    const parsed = JSON.parse(value) as WorkinghourCalendarApi.BackupItem[];
    return parsed
      .filter((item) => item?.label)
      .sort((left, right) =>
        (right.updateTime || '').localeCompare(left.updateTime || ''),
      );
  } catch {
    return [];
  }
}

async function loadMonthDays() {
  if (!currentProjectId.value) {
    return;
  }
  const daysInMonth = new Date(
    currentYear.value,
    currentMonth.value + 1,
    0,
  ).getDate();
  const calendar = await getProjectCalendar(currentProjectId.value);
  const specials = parseSpecialDates(calendar.specialDates);
  currentSpecialDates.value = specials;

  const list: CalendarDay[] = [];
  const nextStats = {
    total: 0,
    workday: 0,
    weekend: 0,
    holiday: 0,
    makeup: 0,
  };

  for (let dayNum = 1; dayNum <= daysInMonth; dayNum += 1) {
    const date = new Date(currentYear.value, currentMonth.value, dayNum);
    const dateStr = `${currentYear.value}-${String(currentMonth.value + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const type = specials[dateStr] || (isWeekend ? 'weekend' : 'workday');

    list.push({ dateStr, dayNum, type });
    nextStats.total += 1;
    nextStats[type] += 1;
  }

  monthDays.value = list;
  stats.value = nextStats;
}

async function loadBackups() {
  if (!currentProjectId.value) {
    return;
  }
  const calendar = await getProjectCalendar(currentProjectId.value);
  backups.value = parseBackups(calendar.backups);
  if (
    selectedBackupLabel.value &&
    backups.value.some((item) => item.label === selectedBackupLabel.value)
  ) {
    return;
  }
  selectedBackupLabel.value = backups.value[0]?.label;
}

async function refreshCalendarPage() {
  await Promise.all([loadMonthDays(), loadBackups()]);
}

function getDayLabel(type: DayType) {
  switch (type) {
    case 'holiday':
      return '节假日';
    case 'makeup':
      return '补班';
    case 'weekend':
      return '周末';
    default:
      return '工作日';
  }
}

async function persistSpecialDates(nextSpecialDates: Record<string, DayType>) {
  if (!currentProjectId.value) {
    return;
  }
  await saveProjectCalendarSpecial(
    currentProjectId.value,
    JSON.stringify(nextSpecialDates),
  );
  currentSpecialDates.value = nextSpecialDates;
  await loadMonthDays();
}

async function toggleDayType(day: CalendarDay) {
  const types: DayType[] = ['workday', 'weekend', 'holiday', 'makeup'];
  const nextType = types[(types.indexOf(day.type) + 1) % types.length]!;
  const nextSpecialDates = {
    ...currentSpecialDates.value,
    [day.dateStr]: nextType,
  };
  await persistSpecialDates(nextSpecialDates);
}

async function setAllWorkday() {
  const nextSpecialDates = { ...currentSpecialDates.value };
  monthDays.value.forEach((day) => {
    nextSpecialDates[day.dateStr] = 'workday';
  });
  await persistSpecialDates(nextSpecialDates);
  message.success('当前月份已批量设为全部工作日');
}

async function resetCalendar() {
  const nextSpecialDates = { ...currentSpecialDates.value };
  monthDays.value.forEach((day) => {
    delete nextSpecialDates[day.dateStr];
  });
  await persistSpecialDates(nextSpecialDates);
  message.success('当前月份已恢复默认设置');
}

async function saveBackup() {
  if (!currentProjectId.value) {
    return;
  }
  const label = backupLabel.value.trim();
  if (!label) {
    message.warning('请输入备份名称');
    return;
  }
  const result = await saveProjectCalendarBackup(
    currentProjectId.value,
    label,
    JSON.stringify(currentSpecialDates.value),
  );
  backups.value = parseBackups(result.backups);
  selectedBackupLabel.value = label;
  backupLabel.value = '';
  message.success('日历备份已保存');
}

async function applyBackup() {
  if (!currentProjectId.value || !selectedBackupLabel.value) {
    return;
  }
  await applyProjectCalendarBackup(
    currentProjectId.value,
    selectedBackupLabel.value,
  );
  await refreshCalendarPage();
  message.success(`已应用备份：${selectedBackupLabel.value}`);
}

function triggerImport() {
  importInputRef.value?.click();
}

async function handleImportFile(event: Event) {
  if (!currentProjectId.value) {
    return;
  }
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) {
    return;
  }
  try {
    const parsed = JSON.parse(await file.text()) as Record<string, DayType>;
    await persistSpecialDates(parsed);
    message.success('工作日历导入成功');
  } catch {
    message.error('导入失败，请选择格式正确的 JSON 文件');
  } finally {
    input.value = '';
  }
}

function exportCalendar() {
  downloadFileFromBlob({
    fileName: `${currentProject.value?.code || 'project'}-calendar.json`,
    source: new Blob(
      [JSON.stringify(currentSpecialDates.value || {}, null, 2)],
      { type: 'application/json;charset=utf-8' },
    ),
  });
}

async function changeMonth(delta: number) {
  let nextMonth = currentMonth.value + delta;
  let nextYear = currentYear.value;
  if (nextMonth < 0) {
    nextMonth = 11;
    nextYear -= 1;
  } else if (nextMonth > 11) {
    nextMonth = 0;
    nextYear += 1;
  }
  currentMonth.value = nextMonth;
  currentYear.value = nextYear;
  await loadMonthDays();
}

onMounted(async () => {
  await loadProjects();
  if (currentProjectId.value) {
    await refreshCalendarPage();
  }
});

watch(currentProjectId, async (projectId, oldProjectId) => {
  if (projectId === oldProjectId) {
    return;
  }
  await loadProjects();
  if (projectId) {
    await refreshCalendarPage();
  }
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

.toolbar-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.month-title {
  min-width: 100px;
  text-align: center;
  font-size: 1.125rem;
  font-weight: 700;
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
  font-weight: 700;
  font-size: 16px;
}

.day-label {
  font-size: 12px;
  text-align: right;
  padding: 2px 4px;
  border-radius: 3px;
}

.hidden-input {
  display: none;
}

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

