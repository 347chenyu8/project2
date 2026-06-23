<template>
  <div class="p-4">
    <div v-if="!currentProjectId" class="p-4">
      <a-card class="text-center" style="margin-top: 100px; padding: 40px 0">
        <a-result
          status="warning"
          title="请先选择一个项目进行管理"
          sub-title="项目成员管理需要在具体的项目上下文中进行，请先选择一个项目。"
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

      <a-card class="mb-4" size="small">
        <div class="toolbar-row">
          <h3 class="font-bold text-base" style="margin: 0">项目成员管理</h3>
          <a-button type="primary" @click="openEditModal">编辑项目成员</a-button>
        </div>
      </a-card>

      <a-card>
        <a-table
          :columns="columns"
          :data-source="members"
          :loading="loading"
          :pagination="false"
          :row-key="(r: any) => r.id"
        >
          <template #bodyCell="{ column, record, index }">
            <template v-if="column.key === 'index'">
              {{ index + 1 }}
            </template>
            <template v-else-if="column.key === 'hours'">
              <span class="font-bold text-primary">{{
                userHoursMap.get(record.userId)?.toFixed(1) || '0.0'
              }} 小时</span>
            </template>
          </template>
        </a-table>
      </a-card>
    </div>

    <a-modal
      v-model:open="editModalVisible"
      title="编辑项目成员"
      width="50vw"
      :body-style="{ maxHeight: '80vh', overflow: 'auto', padding: '16px 24px' }"
      :style="{ top: '8vh' }"
      @ok="handleSaveMembers"
      @cancel="editModalVisible = false"
      :confirm-loading="saving"
    >
      <div class="transfer-container">
        <div class="transfer-panel">
          <div class="transfer-panel-header">可选人员</div>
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
            />
            <div v-else class="transfer-empty">加载中...</div>
          </div>
        </div>

        <div class="transfer-actions">
          <a-button
            shape="circle"
            :disabled="checkedSourceKeys.length === 0"
            @click="moveToTarget"
          >
            &gt;
          </a-button>
          <a-button
            shape="circle"
            :disabled="checkedTargetKeys.length === 0"
            @click="moveToSource"
          >
            &lt;
          </a-button>
        </div>

        <div class="transfer-panel">
          <div class="transfer-panel-header">已选成员</div>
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
            />
            <div v-else class="transfer-empty">暂未选择成员</div>
          </div>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script lang="ts" setup>
import type { WorkinghourMemberApi } from '#/api/workinghour/member';

import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

import {
  Button as AButton,
  Card as ACard,
  Modal as AModal,
  Result as AResult,
  Select as ASelect,
  SelectOption as ASelectOption,
  Space as ASpace,
  Table as ATable,
  Tag as ATag,
  Tree as ATree,
  message,
} from 'ant-design-vue';

import { getSimpleDeptList } from '#/api/system/dept/index';
import { getUserPage, type SystemUserApi } from '#/api/system/user/index';
import {
  batchSaveProjectMembers,
  getProjectMemberList,
} from '#/api/workinghour/member';
import { getTaskPage, type WorkinghourTaskApi } from '#/api/workinghour/task';

import {
  currentProject,
  currentProjectId,
  currentProjectList,
  loadCurrentProjectList,
  setCurrentProjectId,
} from '../utils/context';

defineOptions({ name: 'WorkingHourPlanMembers' });

const router = useRouter();

const tempProjectId = ref<number>();
const switchingProjectId = ref<number>();
const projectList = currentProjectList;
const members = ref<WorkinghourMemberApi.ProjectMember[]>([]);
const allTasks = ref<WorkinghourTaskApi.Task[]>([]);
const loading = ref(false);

const columns = [
  { title: '序号', key: 'index', width: 70 },
  { title: '姓名', dataIndex: 'nickname', key: 'nickname' },
  { title: '所属部门', dataIndex: 'deptName', key: 'deptName' },
  { title: '累计已确认最终工时', key: 'hours', width: 180 },
];

function resolveTaskOwnerId(task: WorkinghourTaskApi.Task) {
  if (task.publishMethod === 'claim') {
    return task.claimantId;
  }
  if (task.publishMethod === 'active') {
    return task.assigneeId || task.claimantId || undefined;
  }
  return task.assigneeId;
}

const userHoursMap = computed(() => {
  const map = new Map<number, number>();
  for (const task of allTasks.value) {
    if (task.status !== 2) continue;
    const userId = resolveTaskOwnerId(task);
    if (userId) {
      const current = map.get(userId) || 0;
      map.set(userId, current + Number(task.finalHours || 0));
    }
  }
  return map;
});

// ---- 双树编辑弹窗 ----
const editModalVisible = ref(false);
const saving = ref(false);
const sourceTree = ref<WorkinghourMemberApi.UserTreeNode[]>([]);
const targetTree = ref<WorkinghourMemberApi.UserTreeNode[]>([]);
const sourceExpandedKeys = ref<string[]>([]);
const targetExpandedKeys = ref<string[]>([]);
const checkedSourceKeys = ref<string[]>([]);
const checkedTargetKeys = ref<string[]>([]);

const currentMemberUserIds = computed(() =>
  members.value.map((m) => m.userId),
);

function collectUserKeys(nodes: WorkinghourMemberApi.UserTreeNode[]): string[] {
  const result: string[] = [];
  function walk(list: WorkinghourMemberApi.UserTreeNode[]) {
    for (const node of list) {
      if (node.isLeaf && node.key.startsWith('user-')) {
        result.push(node.key);
      }
      if (node.children) {
        walk(node.children);
      }
    }
  }
  walk(nodes);
  return result;
}

function filterTreeForTarget(
  nodes: WorkinghourMemberApi.UserTreeNode[],
  userIds: number[],
): WorkinghourMemberApi.UserTreeNode[] {
  function walk(
    list: WorkinghourMemberApi.UserTreeNode[],
  ): WorkinghourMemberApi.UserTreeNode[] {
    const result: WorkinghourMemberApi.UserTreeNode[] = [];
    for (const node of list) {
      if (node.isLeaf) {
        const uid = Number(node.key.replace('user-', ''));
        if (userIds.includes(uid)) {
          result.push({ ...node });
        }
      } else if (node.children) {
        const filteredChildren = walk(node.children);
        const depCopy = { ...node, children: filteredChildren };
        result.push(depCopy);
      }
    }
    return result;
  }
  return walk(nodes);
}

function filterTreeExcluding(
  nodes: WorkinghourMemberApi.UserTreeNode[],
  excludeUserIds: number[],
): WorkinghourMemberApi.UserTreeNode[] {
  function walk(
    list: WorkinghourMemberApi.UserTreeNode[],
  ): WorkinghourMemberApi.UserTreeNode[] {
    const result: WorkinghourMemberApi.UserTreeNode[] = [];
    for (const node of list) {
      if (node.isLeaf) {
        const uid = Number(node.key.replace('user-', ''));
        if (!excludeUserIds.includes(uid)) {
          result.push({ ...node });
        }
      } else if (node.children) {
        const filteredChildren = walk(node.children);
        const depCopy = { ...node, children: filteredChildren };
        result.push(depCopy);
      }
    }
    return result;
  }
  return walk(nodes);
}

async function loadMembers() {
  if (!currentProjectId.value) return;
  loading.value = true;
  try {
    const [memberList, taskPage] = await Promise.all([
      getProjectMemberList(currentProjectId.value),
      getTaskPage({
        projectId: currentProjectId.value,
        pageNo: 1,
        pageSize: 100,
      }),
    ]);
    members.value = memberList;
    allTasks.value = taskPage.list;
  } catch (e: any) {
    members.value = [];
    allTasks.value = [];
    message.error(e?.msg || '加载项目成员失败');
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
  message.success('项目成员载入成功');
  loadMembers();
}

function switchProject(val: number) {
  setCurrentProjectId(val);
  message.success('已切换项目上下文');
  loadMembers();
}

function clearContext() {
  setCurrentProjectId(null);
  tempProjectId.value = undefined;
  switchingProjectId.value = undefined;
  members.value = [];
  message.info('已清除选定项目');
}

function goToMyProjects() {
  router.push('/workinghour/project/my');
}

let cachedFullTree: WorkinghourMemberApi.UserTreeNode[] | null = null;

async function fetchAllUsers(): Promise<SystemUserApi.User[]> {
  const users: SystemUserApi.User[] = [];
  let pageNo = 1;
  const pageSize = 100;
  let total = 0;
  do {
    const res = await getUserPage({ pageNo, pageSize });
    if (res?.list) {
      const items = res.list;
      users.push(...items);
      total = res.total || 0;
    } else {
      break;
    }
    pageNo++;
  } while (users.length < total);
  return users;
}

function cleanEmptyDeptNodes(nodes: any[]): any[] {
  const result: any[] = [];
  for (const node of nodes) {
    if (node.isLeaf) {
      result.push(node);
    } else if (node.children && node.children.length > 0) {
      const cleanedChildren = cleanEmptyDeptNodes(node.children);
      if (cleanedChildren.length > 0) {
        result.push({ ...node, children: cleanedChildren });
      }
    }
  }
  return result;
}

async function openEditModal() {
  saving.value = false;
  try {
    const depts = await getSimpleDeptList();
    const users = await fetchAllUsers();
    
    // Build tree
    const deptMap: Record<number, any> = {};
    const rootDepts: any[] = [];
    
    // 1. Create dept nodes
    for (const dept of depts) {
      if (dept.id) {
        deptMap[dept.id] = {
          key: `dept-${dept.id}`,
          title: dept.name,
          isLeaf: false,
          selectable: false,
          disableCheckbox: true,
          parentId: dept.parentId,
          children: []
        };
      }
    }
    
    // 2. Build dept hierarchy
    for (const deptIdStr in deptMap) {
      const deptNode = deptMap[deptIdStr];
      const pId = deptNode.parentId;
      if (pId && deptMap[pId]) {
        deptMap[pId].children.push(deptNode);
      } else {
        rootDepts.push(deptNode);
      }
    }
    
    // 3. Put users into depts
    const unassignedUserNodes: any[] = [];
    for (const user of users) {
      const userNode = {
        key: `user-${user.id}`,
        title: user.nickname || user.username,
        isLeaf: true,
        selectable: true
      };
      if (user.deptId && deptMap[user.deptId]) {
        deptMap[user.deptId].children.push(userNode);
      } else {
        unassignedUserNodes.push(userNode);
      }
    }
    
    // 4. Handle other category
    if (unassignedUserNodes.length > 0) {
      rootDepts.push({
        key: 'dept-other',
        title: '其他',
        isLeaf: false,
        selectable: false,
        disableCheckbox: true,
        children: unassignedUserNodes
      });
    }
    
    // 5. Clean empty depts
    const fullTree = cleanEmptyDeptNodes(rootDepts);
    cachedFullTree = fullTree;
    
    sourceTree.value = filterTreeExcluding(fullTree, currentMemberUserIds.value);
    targetTree.value = filterTreeForTarget(fullTree, currentMemberUserIds.value);
    checkedSourceKeys.value = [];
    checkedTargetKeys.value = [];
    editModalVisible.value = true;
  } catch (e: any) {
    message.error('加载组织架构失败: ' + (e.message || e));
  }
}

function getCheckedUserKeys(checked: any): string[] {
  const keys: string[] = Array.isArray(checked) ? checked : (checked as any).checked || [];
  return keys.filter((k: string) => k.startsWith('user-'));
}

function onSourceCheck(checked: any) {
  checkedSourceKeys.value = getCheckedUserKeys(checked);
}

function onTargetCheck(checked: any) {
  checkedTargetKeys.value = getCheckedUserKeys(checked);
}

function moveToTarget() {
  const moveKeys = checkedSourceKeys.value;
  if (!moveKeys.length) return;
  const movedUserIds = moveKeys.map((k) => Number(k.replace('user-', '')));
  const newTargetIds = [...currentMemberUserIds.value, ...movedUserIds];

  if (!cachedFullTree) return;
  targetTree.value = filterTreeForTarget(cachedFullTree, newTargetIds);
  sourceTree.value = filterTreeExcluding(cachedFullTree, newTargetIds);
  checkedSourceKeys.value = [];
}

function moveToSource() {
  const moveKeys = checkedTargetKeys.value;
  if (!moveKeys.length) return;
  const movedUserIds = moveKeys.map((k) => Number(k.replace('user-', '')));
  const remainingIds = currentMemberUserIds.value.filter(
    (id) => !movedUserIds.includes(id),
  );

  if (!cachedFullTree) return;
  targetTree.value = filterTreeForTarget(cachedFullTree, remainingIds);
  sourceTree.value = filterTreeExcluding(cachedFullTree, remainingIds);
  checkedTargetKeys.value = [];
}

async function handleSaveMembers() {
  if (!currentProjectId.value) return;
  const allUserKeys = collectUserKeys(targetTree.value);
  const userIds = allUserKeys.map((k) => Number(k.replace('user-', '')));
  saving.value = true;
  try {
    await batchSaveProjectMembers(currentProjectId.value, userIds);
    message.success('项目成员保存成功');
    editModalVisible.value = false;
    cachedFullTree = null;
    await loadMembers();
  } finally {
    saving.value = false;
  }
}

onMounted(async () => {
  await loadProjects();
  if (currentProjectId.value) {
    await loadMembers();
  }
});

watch(currentProjectId, async () => {
  await loadProjects();
  await loadMembers();
});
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

.transfer-container {
  display: flex;
  gap: 12px;
  align-items: stretch;
}
.transfer-panel {
  flex: 1;
  border: 1px solid var(--ant-color-border);
  border-radius: 6px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  min-height: 520px;
  font-size: 14px;
}
.transfer-panel-header {
  padding: 10px 16px;
  font-weight: 600;
  font-size: 15px;
  border-bottom: 1px solid var(--ant-color-border);
  background: var(--ant-color-fill-quaternary);
}
.transfer-panel-body {
  flex: 1;
  overflow: auto;
  padding: 12px;
  font-size: 14px;
}
.transfer-actions {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 12px;
  padding: 0 4px;
}
.transfer-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--ant-color-text-description);
}

:deep(.transfer-panel-body .ant-tree) {
  font-size: 14px;
}
:deep(.transfer-panel-body .ant-tree-title) {
  font-size: 14px;
}
</style>
