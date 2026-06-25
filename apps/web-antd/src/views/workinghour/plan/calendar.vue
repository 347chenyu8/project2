<template>
  <Page :header="false">
    <div class="mx-auto max-w-7xl px-4 py-8">
      <!-- 1. Selection State -->
      <div v-if="!currentProjectId" class="flex flex-col items-center justify-center min-h-[60vh]">
        <div class="w-full max-w-md">
           <div class="text-center mb-8">
             <div class="w-20 h-20 bg-blue-50 dark:bg-blue-900/20 text-blue-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
               <i class="lucide-calendar w-10 h-10"></i>
             </div>
             <h1 class="text-2xl font-black text-gray-900 dark:text-white">项目工作日历</h1>
             <p class="text-gray-500 mt-2">维护特定项目的工作日、节假日及补班规则</p>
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
                  确认进入日历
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
              <span class="px-2 py-0.5 bg-blue-500 text-white text-[10px] font-bold uppercase tracking-wider rounded">Project Calendar</span>
              <span class="text-xs font-mono text-gray-400">{{ currentProject?.code }}</span>
            </div>
            <h1 class="text-3xl font-black text-gray-900 dark:text-white">{{ currentProject?.name }}</h1>
            <div class="mt-4 flex items-center gap-4">
               <a-select
                v-model:value="switchingProjectId"
                style="width: 200px"
                placeholder="切换项目"
               
                @change="(v: any) => switchProject(Number(v))"
                :options="projectList.map(p => ({ value: p.id, label: p.name }))"
              />
            </div>
          </div>
          <div class="flex gap-3">
             <a-button @click="exportCalendar" class="rounded-lg">导出 JSON</a-button>
             <a-button @click="triggerImport" class="rounded-lg">导入 JSON</a-button>
          </div>
        </div>

        <!-- Month Stats Grid -->
        <div class="grid grid-cols-2 md:grid-cols-5 gap-6 mb-8">
           <div class="stat-box">
             <div class="stat-label">当月总天数</div>
             <div class="stat-value">{{ stats.total }}</div>
           </div>
           <div class="stat-box primary">
             <div class="stat-label">工作日</div>
             <div class="stat-value">{{ stats.workday }}</div>
           </div>
           <div class="stat-box success">
             <div class="stat-label">周末</div>
             <div class="stat-value">{{ stats.weekend }}</div>
           </div>
           <div class="stat-box danger">
             <div class="stat-label">节假日</div>
             <div class="stat-value">{{ stats.holiday }}</div>
           </div>
           <div class="stat-box warning">
             <div class="stat-label">补班日</div>
             <div class="stat-value">{{ stats.makeup }}</div>
           </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-4 gap-8">
           <!-- Sidebar: Controls & Legend -->
           <div class="flex flex-col gap-6">
              <a-card :bordered="false" title="月份切换" class="shadow-sm rounded-2xl border-none">
                 <div class="flex flex-col gap-4">
                    <div class="flex items-center justify-between bg-gray-50 dark:bg-zinc-900 p-2 rounded-xl border border-gray-100 dark:border-zinc-800">
                       <a-button shape="circle" size="large" @click="changeMonth(-1)" class="nav-btn prev">
                          <i class="lucide-arrow-left w-5 h-5"></i>
                       </a-button>
                       <div
                         class="flex flex-col items-center cursor-pointer hover:text-blue-500 transition-colors px-4"
                         title="点击切换年份和月份"
                         @click="openMonthPicker"
                       >
                          <span class="text-xs text-gray-400 font-bold">{{ currentYear }}</span>
                          <span class="text-lg font-black">{{ currentMonth + 1 }}月</span>
                       </div>
                       <a-button shape="circle" size="large" @click="changeMonth(1)" class="nav-btn next">
                          <i class="lucide-arrow-right w-5 h-5"></i>
                       </a-button>
                    </div>
                 </div>
              </a-card>

              <a-card :bordered="false" title="图例提示" class="shadow-sm rounded-2xl border-none">
                 <div class="flex flex-col gap-3">
                    <div class="flex items-center justify-between text-sm px-2">
                       <span class="text-gray-400 font-medium">正常工作日</span>
                       <div class="w-3 h-3 rounded-full bg-blue-500 shadow-sm shadow-blue-500/30"></div>
                    </div>
                    <div class="flex items-center justify-between text-sm px-2">
                       <span class="text-gray-400 font-medium">双休/周末</span>
                       <div class="w-3 h-3 rounded-full bg-green-500 shadow-sm shadow-green-500/30"></div>
                    </div>
                    <div class="flex items-center justify-between text-sm px-2">
                       <span class="text-gray-400 font-medium">法定节假日</span>
                       <div class="w-3 h-3 rounded-full bg-red-500 shadow-sm shadow-red-500/30"></div>
                    </div>
                    <div class="flex items-center justify-between text-sm px-2">
                       <span class="text-gray-400 font-medium">调休补班</span>
                       <div class="w-3 h-3 rounded-full bg-orange-500 shadow-sm shadow-orange-500/30"></div>
                    </div>
                    <a-divider class="my-4" />
                    <p class="text-xs text-gray-400 px-2 leading-relaxed">点击日历中的具体日期可循环切换该天的类型。补班日将被计入工时核算范围。</p>
                 </div>
              </a-card>

              <a-card :bordered="false" title="备份管理" class="shadow-sm rounded-2xl border-none">
                 <div class="flex flex-col gap-4">
                    <a-auto-complete
                      v-model:value="backupLabel"
                      :options="autoCompleteOptions"
                      placeholder="新备份名称..."
                      allow-clear
                      @select="handleSelectBackup"
                     
                    />
                    <a-button type="primary" block @click="saveBackup" class="rounded-lg h-10 font-bold">
                      保存当前备份
                    </a-button>
                 </div>
              </a-card>
           </div>

           <!-- Main Calendar Grid -->
           <div class="lg:col-span-3">
              <a-card :bordered="false" class="shadow-xl rounded-3xl overflow-hidden border border-white/10 dark:border-zinc-800">
                <div class="calendar-grid">
                  <div class="week-header-row bg-gray-50/50 dark:bg-zinc-800/30 border-b border-gray-100 dark:border-zinc-800">
                    <div v-for="d in ['一', '二', '三', '四', '五', '六', '日']" :key="d" class="week-day-header py-4 text-xs font-bold text-gray-400">
                      周{{ d }}
                    </div>
                  </div>

                  <div class="days-container p-3 gap-2">
                    <div
                      v-for="empty in firstDayOffset"
                      :key="`empty-${empty}`"
                      class="day-cell day-empty bg-transparent opacity-10"
                    ></div>

                    <div
                      v-for="day in monthDays"
                      :key="day.dateStr"
                      class="day-cell group"
                      :class="day.type"
                      @click="toggleDayType(day)"
                    >
                      <div class="flex justify-between items-start">
                         <span class="day-number group-hover:scale-125 transition-transform origin-top-left">{{ day.dayNum }}</span>
                         <div class="type-indicator w-2 h-2 rounded-full border border-white dark:border-zinc-900"></div>
                      </div>
                      <div class="day-label">{{ getDayLabel(day.type) }}</div>
                    </div>
                  </div>
                </div>
              </a-card>
              
              <div class="mt-6 flex justify-between items-center px-4">
                 <div class="flex gap-3">
                   <a-button @click="setAllWorkday" ghost type="primary" class="rounded-lg border-blue-200">本月全部设为工作日</a-button>
                   <a-button @click="resetCalendar" class="rounded-lg">恢复默认设置</a-button>
                 </div>
                 <span class="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Project Operation Center</span>
              </div>
           </div>
        </div>
      </div>
    </div>

    <input ref="importInputRef" class="hidden-input" type="file" accept=".json,application/json" @change="handleImportFile" />

    <a-modal
      v-model:open="monthPickerOpen"
      title="切换年份月份"
      centered
      @ok="applyMonthPicker"
    >
      <div class="grid grid-cols-2 gap-4">
        <a-select v-model:value="pendingYear" placeholder="选择年份">
          <a-select-option v-for="year in yearOptions" :key="year" :value="year">
            {{ year }} 年
          </a-select-option>
        </a-select>
        <a-select v-model:value="pendingMonth" placeholder="选择月份">
          <a-select-option v-for="month in 12" :key="month - 1" :value="month - 1">
            {{ month }} 月
          </a-select-option>
        </a-select>
      </div>
    </a-modal>
  </Page>
</template>

<script lang="ts" setup>
import type { WorkinghourCalendarApi } from '#/api/workinghour/calendar';

import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { downloadFileFromBlob } from '@vben/utils';

import {
  AutoComplete as AAutoComplete,
  Button as AButton,
  Card as ACard,
  Divider as ADivider,
  Modal,
  Select as ASelect,
  SelectOption as ASelectOption,
  message,
} from 'ant-design-vue';

import { Page } from '@vben/common-ui';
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

defineOptions({ name: 'WorkingHourPlanCalendar' });

type DayType = WorkinghourCalendarApi.DayType;
interface CalendarDay { dateStr: string; dayNum: number; type: DayType; }

const router = useRouter();
const now = new Date();

const tempProjectId = ref<number>();
const switchingProjectId = ref<number>();
const projectList = currentProjectList;
const currentYear = ref(now.getFullYear());
const currentMonth = ref(now.getMonth());
const monthPickerOpen = ref(false);
const pendingYear = ref(currentYear.value);
const pendingMonth = ref(currentMonth.value);
const monthDays = ref<CalendarDay[]>([]);
const backups = ref<WorkinghourCalendarApi.BackupItem[]>([]);
const selectedBackupLabel = ref<string>();
const backupLabel = ref('');
const importInputRef = ref<HTMLInputElement>();
const currentSpecialDates = ref<Record<string, DayType>>({});

const stats = ref({ total: 0, workday: 0, weekend: 0, holiday: 0, makeup: 0 });

const autoCompleteOptions = computed(() => backups.value.map((item) => ({ value: item.label })));
const yearOptions = computed(() => {
  const baseYear = now.getFullYear();
  return Array.from({ length: 11 }, (_, index) => baseYear - 5 + index);
});

async function handleSelectBackup(val: any) {
  const label = String(val?.value ?? val);
  Modal.confirm({
    title: '确认应用备份',
    content: `是否应用备份 "${label}" 的日历数据？当前未保存的修改将丢失。`,
    centered: true,
    onOk: async () => {
      await applyProjectCalendarBackup(currentProjectId.value!, label);
      await refreshCalendarPage();
      message.success(`已成功应用备份：${label}`);
    },
  });
}

const firstDayOffset = computed(() => {
  const day = new Date(currentYear.value, currentMonth.value, 1).getDay();
  return day === 0 ? 6 : day - 1;
});

async function loadProjects() {
  await loadCurrentProjectList();
  if (currentProjectId.value) switchingProjectId.value = currentProjectId.value;
}

async function confirmProject() {
  if (!tempProjectId.value) { message.warning('请选择一个项目'); return; }
  setCurrentProjectId(tempProjectId.value);
  switchingProjectId.value = tempProjectId.value;
  await refreshCalendarPage();
}

async function switchProject(projectId: number) {
  setCurrentProjectId(projectId);
  await refreshCalendarPage();
}

function goToMyProjects() { router.push('/workinghour/project/my'); }

function parseSpecialDates(value?: string) {
  if (!value) return {};
  try { return JSON.parse(value) as Record<string, DayType>; } catch { return {}; }
}

function parseBackups(value?: string) {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value) as WorkinghourCalendarApi.BackupItem[];
    return parsed.filter((item) => item?.label).sort((a, b) => (b.updateTime || '').localeCompare(a.updateTime || ''));
  } catch { return []; }
}

async function loadMonthDays() {
  if (!currentProjectId.value) return;
  const daysInMonth = new Date(currentYear.value, currentMonth.value + 1, 0).getDate();
  const calendar = await getProjectCalendar(currentProjectId.value);
  const specials = parseSpecialDates(calendar.specialDates);
  currentSpecialDates.value = specials;

  const list: CalendarDay[] = [];
  const nextStats = { total: 0, workday: 0, weekend: 0, holiday: 0, makeup: 0 };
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
  if (!currentProjectId.value) return;
  const calendar = await getProjectCalendar(currentProjectId.value);
  backups.value = parseBackups(calendar.backups);
  if (!selectedBackupLabel.value || !backups.value.some(i=>i.label === selectedBackupLabel.value)) {
    selectedBackupLabel.value = backups.value[0]?.label;
  }
}

async function refreshCalendarPage() { await Promise.all([loadMonthDays(), loadBackups()]); }

function getDayLabel(type: DayType) {
  return { holiday: '节', makeup: '补', weekend: '休', workday: '班' }[type] || '班';
}

async function persistSpecialDates(nextSpecialDates: Record<string, DayType>) {
  if (!currentProjectId.value) return;
  await saveProjectCalendarSpecial(currentProjectId.value, JSON.stringify(nextSpecialDates));
  currentSpecialDates.value = nextSpecialDates;
  await loadMonthDays();
}

async function toggleDayType(day: CalendarDay) {
  const types: DayType[] = ['workday', 'weekend', 'holiday', 'makeup'];
  const nextType = types[(types.indexOf(day.type) + 1) % types.length]!;
  await persistSpecialDates({ ...currentSpecialDates.value, [day.dateStr]: nextType });
}

async function setAllWorkday() {
  const next = { ...currentSpecialDates.value };
  monthDays.value.forEach(d => next[d.dateStr] = 'workday');
  await persistSpecialDates(next);
  message.success('已全部设为工作日');
}

async function resetCalendar() {
  const next = { ...currentSpecialDates.value };
  monthDays.value.forEach(d => delete next[d.dateStr]);
  await persistSpecialDates(next);
  message.success('已重置设置');
}

async function saveBackup() {
  if (!currentProjectId.value) return;
  const label = backupLabel.value.trim();
  if (!label) { message.warning('请输入备份名称'); return; }
  const res = await saveProjectCalendarBackup(currentProjectId.value, label, JSON.stringify(currentSpecialDates.value));
  backups.value = parseBackups(res.backups);
  backupLabel.value = '';
  message.success('备份成功');
}

function triggerImport() { importInputRef.value?.click(); }
async function handleImportFile(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file || !currentProjectId.value) return;
  try {
    await persistSpecialDates(JSON.parse(await file.text()));
    message.success('导入成功');
  } catch { message.error('导入失败'); } finally { input.value = ''; }
}

function exportCalendar() {
  downloadFileFromBlob({
    fileName: `${currentProject.value?.code || 'project'}-calendar.json`,
    source: new Blob([JSON.stringify(currentSpecialDates.value || {}, null, 2)], { type: 'application/json;charset=utf-8' }),
  });
}

async function changeMonth(delta: number) {
  let m = currentMonth.value + delta; let y = currentYear.value;
  if (m < 0) { m = 11; y -= 1; } else if (m > 11) { m = 0; y += 1; }
  currentMonth.value = m; currentYear.value = y;
  await loadMonthDays();
}

function openMonthPicker() {
  pendingYear.value = currentYear.value;
  pendingMonth.value = currentMonth.value;
  monthPickerOpen.value = true;
}

async function applyMonthPicker() {
  currentYear.value = pendingYear.value;
  currentMonth.value = pendingMonth.value;
  monthPickerOpen.value = false;
  await loadMonthDays();
}

onMounted(async () => {
  await loadProjects();
  if (currentProjectId.value) await refreshCalendarPage();
});

watch(currentProjectId, async (id, old) => {
  if (id !== old) { await loadProjects(); if (id) await refreshCalendarPage(); }
});
</script>

<style scoped>
.stat-box {
  background: white; padding: 20px; border-radius: 20px; border: 1px solid #f3f4f6;
}
:deep(.dark) .stat-box { background: #18181b; border-color: #27272a; }
.stat-box.primary { border-bottom: 4px solid #3b82f6; }
.stat-box.success { border-bottom: 4px solid #10b981; }
.stat-box.danger { border-bottom: 4px solid #ef4444; }
.stat-box.warning { border-bottom: 4px solid #f59e0b; }

.stat-label { font-size: 11px; color: #9ca3af; font-weight: 700; text-transform: uppercase; margin-bottom: 6px; }
.stat-value { font-size: 24px; font-weight: 800; }

.nav-btn {
  border: none !important; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1) !important;
  display: flex !important; align-items: center !important; justify-content: center !important;
}
.nav-btn.prev { background-color: #fee2e2 !important; color: #ef4444 !important; }
.nav-btn.next { background-color: #dcfce7 !important; color: #10b981 !important; }

.calendar-grid { background: white; }
:deep(.dark) .calendar-grid { background: #18181b; }
.week-header-row { display: grid; grid-template-columns: repeat(7, 1fr); }
.week-day-header { text-align: center; }

.days-container { display: grid; grid-template-columns: repeat(7, 1fr); }
.day-cell {
  aspect-ratio: 1.1; border-radius: 16px; cursor: pointer; display: flex; flex-direction: column; justify-content: space-between; padding: 12px; transition: all 0.2s;
  border: 2px solid transparent;
}
.day-cell:hover { transform: scale(1.02); z-index: 10; border-color: rgba(0,0,0,0.05); }

.day-number { font-weight: 800; font-size: 18px; color: #374151; }
:deep(.dark) .day-number { color: #d1d5db; }
.day-label { font-size: 10px; font-weight: 800; text-align: right; }

.workday { background: #eff6ff; } .workday .type-indicator { background: #3b82f6; } .workday .day-label { color: #3b82f6; }
.weekend { background: #f0fdf4; } .weekend .type-indicator { background: #10b981; } .weekend .day-label { color: #10b981; }
.holiday { background: #fef2f2; } .holiday .type-indicator { background: #ef4444; } .holiday .day-label { color: #ef4444; }
.makeup { background: #fffbeb; } .makeup .type-indicator { background: #f59e0b; } .makeup .day-label { color: #f59e0b; }

:deep(.dark) .workday { background: #172554; } :deep(.dark) .weekend { background: #064e3b; } :deep(.dark) .holiday { background: #450a0a; } :deep(.dark) .makeup { background: #451a03; }

.hidden-input { display: none; }
</style>
