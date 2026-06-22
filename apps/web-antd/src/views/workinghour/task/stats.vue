<template>
  <div class="p-4">
    <a-row :gutter="16" class="mb-4">
      <a-col :span="8">
        <a-card size="small">
          <a-statistic title="本部门任务数" :value="summary.taskCount" suffix="个" />
        </a-card>
      </a-col>
      <a-col :span="8">
        <a-card size="small">
          <a-statistic title="本部门总预估工时" :value="summary.totalEstimatedHours" suffix="小时" />
        </a-card>
      </a-col>
      <a-col :span="8">
        <a-card size="small">
          <a-statistic
            title="本部门总实际工时"
            :value="summary.totalFinalHours"
            suffix="小时"
            :value-style="{ color: '#1890ff' }"
          />
        </a-card>
      </a-col>
    </a-row>

    <a-card :title="`${deptName}工时统计`">
      <a-table
        :columns="columns"
        :data-source="rankList"
        :row-key="(record) => record.userId"
        :loading="loading"
        :pagination="false"
      />
    </a-card>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue';

import {
  Card as ACard,
  Col as ACol,
  Row as ARow,
  Statistic as AStatistic,
  Table as ATable,
} from 'ant-design-vue';

import { getSimpleUserList } from '#/api/system/user';
import { getUserProfile } from '#/api/system/user/profile';
import { getTaskPage, type WorkinghourTaskApi } from '#/api/workinghour/task';

interface DeptUserStat {
  userId: number;
  userName: string;
  estimatedHours: number;
  finalHours: number;
  taskCount: number;
}

const loading = ref(false);
const deptName = ref('本部门');
const currentDeptName = ref('');
const currentDeptId = ref<number>();
const allTasks = ref<WorkinghourTaskApi.Task[]>([]);
const userMap = ref<Record<number, string>>({});

const columns = [
  { title: '排名', dataIndex: 'rank', key: 'rank', width: 80 },
  { title: '姓名', dataIndex: 'userName', key: 'userName' },
  { title: '任务数', dataIndex: 'taskCount', key: 'taskCount', width: 100 },
  { title: '预估工时', dataIndex: 'estimatedHours', key: 'estimatedHours', width: 120 },
  { title: '实际工时', dataIndex: 'finalHours', key: 'finalHours', width: 120 },
];

const deptTasks = computed(() =>
  allTasks.value.filter((item) => item.applyDeptId === currentDeptId.value),
);

const summary = computed(() => {
  return deptTasks.value.reduce(
    (acc, item) => {
      acc.taskCount += 1;
      acc.totalEstimatedHours += Number(item.estimatedHours || 0);
      acc.totalFinalHours += Number(item.finalHours || 0);
      return acc;
    },
    { taskCount: 0, totalEstimatedHours: 0, totalFinalHours: 0 },
  );
});

const rankList = computed(() => {
  const statMap = new Map<number, DeptUserStat>();
  for (const task of deptTasks.value) {
    const userId = resolveTaskOwnerId(task);
    if (!userId) {
      continue;
    }
    const current = statMap.get(userId) || {
      userId,
      userName: userMap.value[userId] || String(userId),
      estimatedHours: 0,
      finalHours: 0,
      taskCount: 0,
    };
    current.taskCount += 1;
    current.estimatedHours += Number(task.estimatedHours || 0);
    current.finalHours += Number(task.finalHours || 0);
    current.userName = userMap.value[userId] || current.userName;
    statMap.set(userId, current);
  }
  return Array.from(statMap.values())
    .sort((a, b) => b.finalHours - a.finalHours)
    .map((item, index) => ({
      ...item,
      rank: index + 1,
      estimatedHours: Number(item.estimatedHours.toFixed(2)),
      finalHours: Number(item.finalHours.toFixed(2)),
    }));
});

function resolveTaskOwnerId(task: WorkinghourTaskApi.Task) {
  if (task.publishMethod === 'claim') {
    return task.claimantId;
  }
  if (task.publishMethod === 'active') {
    return task.assigneeId || task.claimantId || undefined;
  }
  return task.assigneeId;
}

async function loadBaseData() {
  loading.value = true;
  try {
    const [profile, users, taskPage] = await Promise.all([
      getUserProfile(),
      getSimpleUserList(),
      getTaskPage({ pageNo: 1, pageSize: 999 }),
    ]);
    currentDeptId.value = profile.dept?.id;
    currentDeptName.value = profile.dept?.name || '';
    deptName.value = currentDeptName.value || deptName.value;
    userMap.value = users.reduce<Record<number, string>>((acc, item) => {
      if (item.id) {
        acc[item.id] = item.nickname || item.username;
      }
      return acc;
    }, {});
    allTasks.value = taskPage.list.filter((item) => item.status === 2);
  } finally {
    loading.value = false;
  }
}

onMounted(() => loadBaseData());
</script>

<style scoped>
.p-4 {
  padding: 1rem;
}

.mb-4 {
  margin-bottom: 1rem;
}
</style>
