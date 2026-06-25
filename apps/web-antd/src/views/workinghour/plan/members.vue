<template>
  <Page :header="false">
    <div class="mx-auto max-w-7xl px-4 py-8">
      <!-- 1. Selection State -->
      <div v-if="!currentProjectId" class="flex flex-col items-center justify-center min-h-[60vh]">
        <div class="w-full max-w-md">
           <div class="text-center mb-8">
             <div class="w-20 h-20 bg-blue-50 dark:bg-blue-900/20 text-blue-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
               <i class="lucide-users w-10 h-10"></i>
             </div>
             <h1 class="text-2xl font-black text-gray-900 dark:text-white">项目成员管理</h1>
             <p class="text-gray-500 mt-2">请先选择一个项目以配置其团队成员及查看贡献</p>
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
                  进入成员管理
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
              <span class="px-2 py-0.5 bg-indigo-500 text-white text-[10px] font-bold uppercase tracking-wider rounded">Team Workspace</span>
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
             <a-button type="primary" size="large" @click="openEditModal" class="rounded-xl px-6 shadow-md shadow-indigo-500/20 flex items-center gap-2">
               <i class="lucide-user-plus w-5 h-5"></i>
               <span>配置项目成员</span>
             </a-button>
          </div>
        </div>

        <!-- Team Highlights -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
           <div class="stat-box primary">
             <div class="stat-label">团队成员总数</div>
             <div class="stat-value">{{ members.length }} <span class="unit">人</span></div>
           </div>
           <div class="stat-box success">
             <div class="stat-label">累计确认总工时</div>
             <div class="stat-value">
               {{ Array.from(userHoursMap.values()).reduce((a,b)=>a+b, 0).toFixed(1) }} <span class="unit">h</span>
             </div>
           </div>
           <div class="stat-box">
             <div class="stat-label">当前待处理任务</div>
             <div class="stat-value">{{ allTasks.filter(t=>t.status === 1).length }}</div>
           </div>
        </div>

        <a-card :bordered="false" class="shadow-sm rounded-2xl overflow-hidden border border-gray-100 dark:border-zinc-800">
          <div class="px-6 py-4 border-b border-gray-50 dark:border-zinc-800">
             <h3 class="text-base font-bold text-gray-800 dark:text-gray-200">团队成员贡献名录</h3>
          </div>
          <a-table
            :columns="columns"
            :data-source="members"
            :loading="loading"
            :pagination="false"
            :row-key="(r: any) => r.id"
            size="middle"
            class="custom-table"
          >
            <template #bodyCell="{ column, record, index }">
              <template v-if="column.key === 'index'">
                <span class="text-xs text-gray-400 font-mono">{{ index + 1 }}</span>
              </template>
              <template v-else-if="column.key === 'nickname'">
                 <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                       {{ record.nickname?.charAt(0) || '?' }}
                    </div>
                    <span class="font-bold text-gray-700 dark:text-gray-300">{{ record.nickname }}</span>
                 </div>
              </template>
              <template v-else-if="column.key === 'hours'">
                <span class="font-bold text-blue-600">
                  {{ userHoursMap.get(record.userId)?.toFixed(1) || '0.0' }} <span class="text-[10px] font-normal opacity-50">h</span>
                </span>
              </template>
            </template>
          </a-table>
        </a-card>
      </div>
    </div>

    <!-- Edit Modal -->
    <a-modal
      v-model:open="editModalVisible"
      title="配置项目团队成员"
      width="800px"
      @ok="handleSaveMembers"
      @cancel="editModalVisible = false"
      :confirm-loading="saving"
      centered
      class="custom-modal"
    >
      <div class="py-4">
        <div class="transfer-container bg-gray-50/50 dark:bg-zinc-900/50 p-6 rounded-2xl border border-dashed border-gray-200 dark:border-zinc-800">
          <div class="transfer-panel">
            <div class="transfer-panel-header">组织架构 / 可选人员</div>
            <div class="transfer-panel-body">
              <a-tree
                v-if="sourceTree.length"
                v-model:expanded-keys="sourceExpandedKeys"
                :tree-data="sourceTree"
                :field-names="{ children: 'children', title: 'title', key: 'key' }"
                checkable
                :checked-keys="checkedSourceKeys"
                check-strictly
                @check="onSourceCheck"
                class="modern-tree"
              />
              <div v-else class="transfer-empty">加载中...</div>
            </div>
          </div>

          <div class="transfer-actions">
            <a-button
              type="primary"
              shape="circle"
              :disabled="checkedSourceKeys.length === 0"
              @click="moveToTarget"
              class="shadow-md"
            >
              <i class="lucide-chevron-right w-4 h-4"></i>
            </a-button>
            <a-button
              shape="circle"
              :disabled="checkedTargetKeys.length === 0"
              @click="moveToSource"
              class="shadow-md"
            >
              <i class="lucide-chevron-left w-4 h-4"></i>
            </a-button>
          </div>

          <div class="transfer-panel">
            <div class="transfer-panel-header">已选择的项目成员</div>
            <div class="transfer-panel-body">
              <a-tree
                v-if="targetTree.length"
                v-model:expanded-keys="targetExpandedKeys"
                :tree-data="targetTree"
                :field-names="{ children: 'children', title: 'title', key: 'key' }"
                checkable
                :checked-keys="checkedTargetKeys"
                check-strictly
                @check="onTargetCheck"
                class="modern-tree"
              />
              <div v-else class="transfer-empty text-xs text-gray-400">暂未选择任何成员</div>
            </div>
          </div>
        </div>
      </div>
    </a-modal>
  </Page>
</template>

<script lang="ts" setup>
import type { WorkinghourMemberApi } from '#/api/workinghour/member';
import type { TableColumnType } from 'ant-design-vue';

import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import {
  Button as AButton, Card as ACard, Modal as AModal, Select as ASelect,
  Table as ATable,
  Tree as ATree, message,
} from 'ant-design-vue';
import { Page } from '@vben/common-ui';
import { getSimpleDeptList } from '#/api/system/dept/index';
import { getUserPage, type SystemUserApi } from '#/api/system/user/index';
import { batchSaveProjectMembers, getProjectMemberList } from '#/api/workinghour/member';
import { getTaskPage, type WorkinghourTaskApi } from '#/api/workinghour/task';
import {
  currentProject, currentProjectId, currentProjectList,
  loadCurrentProjectList, setCurrentProjectId,
} from '../utils/context';

defineOptions({ name: 'WorkingHourPlanMembers' });
const router = useRouter();
const tempProjectId = ref<number>();
const switchingProjectId = ref<number>();
const projectList = currentProjectList;
const members = ref<WorkinghourMemberApi.ProjectMember[]>([]);
const allTasks = ref<WorkinghourTaskApi.Task[]>([]);
const loading = ref(false);

const columns: TableColumnType[] = [
  { title: '#', key: 'index', width: 60 },
  { title: '成员姓名', dataIndex: 'nickname', key: 'nickname', minWidth: 150 },
  { title: '所属部门', dataIndex: 'deptName', key: 'deptName', width: 200 },
  { title: '累计贡献工时', key: 'hours', width: 180, align: 'right' },
];

const userHoursMap = computed(() => {
  const map = new Map<number, number>();
  for (const task of allTasks.value) { if (task.status === 2 && task.ownerId) { const cur = map.get(task.ownerId) || 0; map.set(task.ownerId, cur + Number(task.finalHours || 0)); } }
  return map;
});

const editModalVisible = ref(false);
const saving = ref(false);
const sourceTree = ref<WorkinghourMemberApi.UserTreeNode[]>([]);
const targetTree = ref<WorkinghourMemberApi.UserTreeNode[]>([]);
const sourceExpandedKeys = ref<string[]>([]);
const targetExpandedKeys = ref<string[]>([]);
const checkedSourceKeys = ref<string[]>([]);
const checkedTargetKeys = ref<string[]>([]);

const currentMemberUserIds = computed(() => members.value.map((m) => m.userId));

function collectUserKeys(nodes: WorkinghourMemberApi.UserTreeNode[]): string[] {
  const result: string[] = [];
  function walk(list: WorkinghourMemberApi.UserTreeNode[]) { for (const node of list) { if (node.isLeaf && node.key.startsWith('user-')) result.push(node.key); if (node.children) walk(node.children); } }
  walk(nodes); return result;
}

function filterTreeForTarget(nodes: WorkinghourMemberApi.UserTreeNode[], userIds: number[]): WorkinghourMemberApi.UserTreeNode[] {
  function walk(list: WorkinghourMemberApi.UserTreeNode[]): WorkinghourMemberApi.UserTreeNode[] {
    const result: WorkinghourMemberApi.UserTreeNode[] = [];
    for (const node of list) { if (node.isLeaf) { const uid = Number(node.key.replace('user-', '')); if (userIds.includes(uid)) result.push({ ...node }); } else if (node.children) { const fc = walk(node.children); if (fc.length) result.push({ ...node, children: fc }); } }
    return result;
  }
  return walk(nodes);
}

function filterTreeExcluding(nodes: WorkinghourMemberApi.UserTreeNode[], excludeUserIds: number[]): WorkinghourMemberApi.UserTreeNode[] {
  function walk(list: WorkinghourMemberApi.UserTreeNode[]): WorkinghourMemberApi.UserTreeNode[] {
    const result: WorkinghourMemberApi.UserTreeNode[] = [];
    for (const node of list) { if (node.isLeaf) { const uid = Number(node.key.replace('user-', '')); if (!excludeUserIds.includes(uid)) result.push({ ...node }); } else if (node.children) { const fc = walk(node.children); if (fc.length) result.push({ ...node, children: fc }); } }
    return result;
  }
  return walk(nodes);
}

async function loadMembers() {
  if (!currentProjectId.value) return;
  loading.value = true;
  try {
    const [ml, tp] = await Promise.all([getProjectMemberList(currentProjectId.value), getTaskPage({ projectId: currentProjectId.value, pageNo: 1, pageSize: 200 })]);
    members.value = ml; allTasks.value = tp.list;
  } catch { members.value = []; allTasks.value = []; message.error('加载项目成员失败'); } finally { loading.value = false; }
}

async function loadProjects() { await loadCurrentProjectList(); if (currentProjectId.value) switchingProjectId.value = currentProjectId.value; }
function confirmProject() { if (!tempProjectId.value) { message.warning('请选择项目'); return; } setCurrentProjectId(tempProjectId.value); switchingProjectId.value = tempProjectId.value; loadMembers(); }
function switchProject(val: number) { setCurrentProjectId(val); loadMembers(); }
function goToMyProjects() { router.push('/workinghour/project/my'); }

let cachedFullTree: WorkinghourMemberApi.UserTreeNode[] | null = null;
async function fetchAllUsers(): Promise<SystemUserApi.User[]> {
  const users: SystemUserApi.User[] = []; let pageNo = 1; const pageSize = 100; let total = 0;
  do { const res = await getUserPage({ pageNo, pageSize }); if (res?.list) { users.push(...res.list); total = res.total || 0; } else break; pageNo++; } while (users.length < total);
  return users;
}

function cleanEmptyDeptNodes(nodes: any[]): any[] {
  const result: any[] = [];
  for (const node of nodes) { if (node.isLeaf) result.push(node); else if (node.children?.length) { const cc = cleanEmptyDeptNodes(node.children); if (cc.length) result.push({ ...node, children: cc }); } }
  return result;
}

async function openEditModal() {
  try {
    const [depts, users] = await Promise.all([getSimpleDeptList(), fetchAllUsers()]);
    const deptMap: Record<number, any> = {}; const rootDepts: any[] = [];
    for (const d of depts) if (d.id) deptMap[d.id] = { key: `dept-${d.id}`, title: d.name, isLeaf: false, selectable: false, disableCheckbox: true, parentId: d.parentId, children: [] };
    for (const id in deptMap) { const n = deptMap[id]; if (n.parentId && deptMap[n.parentId]) deptMap[n.parentId].children.push(n); else rootDepts.push(n); }
    const unassigned: any[] = [];
    for (const u of users) { const un = { key: `user-${u.id}`, title: u.nickname || u.username, isLeaf: true, selectable: true }; if (u.deptId && deptMap[u.deptId]) deptMap[u.deptId].children.push(un); else unassigned.push(un); }
    if (unassigned.length) rootDepts.push({ key: 'dept-other', title: '其他人员', isLeaf: false, selectable: false, disableCheckbox: true, children: unassigned });
    const ft = cleanEmptyDeptNodes(rootDepts); cachedFullTree = ft;
    sourceTree.value = filterTreeExcluding(ft, currentMemberUserIds.value); targetTree.value = filterTreeForTarget(ft, currentMemberUserIds.value);
    checkedSourceKeys.value = []; checkedTargetKeys.value = []; editModalVisible.value = true;
  } catch { message.error('加载组织架构失败'); }
}

function getCheckedUserKeys(checked: any): string[] { const keys = Array.isArray(checked) ? checked : (checked as any).checked || []; return keys.filter((k: string) => k.startsWith('user-')); }
function onSourceCheck(checked: any) { checkedSourceKeys.value = getCheckedUserKeys(checked); }
function onTargetCheck(checked: any) { checkedTargetKeys.value = getCheckedUserKeys(checked); }

function moveToTarget() {
  if (!checkedSourceKeys.value.length || !cachedFullTree) return;
  const newIds = [...currentMemberUserIds.value, ...checkedSourceKeys.value.map(k => Number(k.replace('user-', '')))];
  targetTree.value = filterTreeForTarget(cachedFullTree, newIds); sourceTree.value = filterTreeExcluding(cachedFullTree, newIds); checkedSourceKeys.value = [];
}

function moveToSource() {
  if (!checkedTargetKeys.value.length || !cachedFullTree) return;
  const moveIds = checkedTargetKeys.value.map(k => Number(k.replace('user-', '')));
  const stayIds = currentMemberUserIds.value.filter(id => !moveIds.includes(id));
  targetTree.value = filterTreeForTarget(cachedFullTree, stayIds); sourceTree.value = filterTreeExcluding(cachedFullTree, stayIds); checkedTargetKeys.value = [];
}

async function handleSaveMembers() {
  if (!currentProjectId.value) return;
  const uids = collectUserKeys(targetTree.value).map(k => Number(k.replace('user-', '')));
  saving.value = true;
  try { await batchSaveProjectMembers(currentProjectId.value, uids); message.success('配置已更新'); editModalVisible.value = false; cachedFullTree = null; await loadMembers(); } finally { saving.value = false; }
}

onMounted(async () => { await loadProjects(); if (currentProjectId.value) await loadMembers(); });
watch(currentProjectId, async () => { await loadProjects(); await loadMembers(); });
</script>

<style scoped>
.stat-box { background: white; padding: 24px; border-radius: 20px; border: 1px solid #f3f4f6; transition: all 0.3s; }
:deep(.dark) .stat-box { background: #18181b; border-color: #27272a; }
.stat-box.primary { border-bottom: 4px solid #3b82f6; }
.stat-box.success { border-bottom: 4px solid #10b981; }
.stat-label { font-size: 13px; color: #9ca3af; font-weight: 500; margin-bottom: 8px; }
.stat-value { font-size: 28px; font-weight: 800; color: #111827; }
:deep(.dark) .stat-value { color: #f9fafb; }
.unit { font-size: 14px; font-weight: normal; margin-left: 4px; opacity: 0.5; }
.transfer-container { display: flex; gap: 16px; align-items: stretch; }
.transfer-panel { flex: 1; border: 1px solid #f3f4f6; background: white; border-radius: 12px; overflow: hidden; display: flex; flex-direction: column; min-height: 500px; }
:deep(.dark) .transfer-panel { background: #18181b; border-color: #27272a; }
.transfer-panel-header { padding: 12px 16px; font-weight: 700; font-size: 13px; color: #6b7280; border-bottom: 1px solid #f3f4f6; background: #f9fafb; }
:deep(.dark) .transfer-panel-header { background: #18181b; border-bottom-color: #27272a; }
.transfer-panel-body { flex: 1; overflow: auto; padding: 12px; }
.transfer-actions { display: flex; flex-direction: column; justify-content: center; gap: 12px; }
.transfer-empty { display: flex; align-items: center; justify-content: center; height: 100%; }
.modern-tree :deep(.ant-tree-title) { font-size: 13px; }
.modern-tree :deep(.ant-tree-node-content-wrapper:hover) { background-color: #eff6ff; }
:deep(.dark) .modern-tree :deep(.ant-tree-node-content-wrapper:hover) { background-color: #1e293b; }
</style>
