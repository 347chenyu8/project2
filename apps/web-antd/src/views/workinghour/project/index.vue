<template>
  <div class="p-4">
    <a-card class="mb-4" title="我的项目">
      <a-form layout="vertical">
        <a-row :gutter="16">
          <a-col :xs="24" :sm="12" :md="8">
            <a-form-item label="项目名称">
              <a-input v-model:value="queryParams.name" placeholder="请输入项目名称" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8">
            <a-form-item label="项目编号">
              <a-input v-model:value="queryParams.code" placeholder="请输入项目编号" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8">
            <a-form-item label="客户单位">
              <a-input v-model:value="queryParams.customerUnit" placeholder="请输入客户单位" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-space>
              <a-button type="primary" :loading="loading" @click="loadProjects">查询</a-button>
              <a-button @click="resetQuery">重置</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card v-if="selectedProject" class="mb-4" :title="`项目阶段流转图 - ${selectedProject.name}`">
      <div style="padding: 16px 0;">
        <a-steps :current="getStageIndex(selectedProject.bizStatus)" size="small">
          <a-step
            v-for="item in PROJECT_STAGE_LIST"
            :key="item.value"
            :title="item.label"
            style="cursor: pointer"
            @click="goToStageDetail(selectedProject, item.value)"
          />
        </a-steps>
      </div>
    </a-card>

    <a-card>
      <a-table
        :columns="columns"
        :data-source="projects"
        :loading="loading"
        :pagination="false"
        :row-key="(record) => record.id!"
      >
        <template #expandedRowRender="{ record }">
          <div class="expanded-panel">
            <a-steps :current="getStageIndex(record.bizStatus)" size="small">
              <a-step
                v-for="item in PROJECT_STAGE_LIST"
                :key="item.value"
                :title="item.label"
                style="cursor: pointer"
                @click="goToStageDetail(record, item.value)"
              />
            </a-steps>
            <div class="expanded-actions">
              <a-space>
                <a-button type="primary" @click="managePlan(record)">进入项目计划管理</a-button>
                <a-button
                  v-if="canProgress(record)"
                  @click="advanceStage(record)"
                >
                  推进到下一阶段
                </a-button>
              </a-space>
            </div>
          </div>
        </template>
        <template #bodyCell="{ column, record, text }">
          <template v-if="column.key === 'amount'">
            {{ record.amount }} 万元
          </template>
          <template v-else-if="column.key === 'bizStatus'">
            <a-tag color="blue">{{ getStageLabel(record.bizStatus) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">{{ getStatusLabel(record.status) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="selectedProject = record">查看流转图</a-button>
              <a-button type="link" size="small" @click="managePlan(record)">管理计划</a-button>
              <a-button v-if="canProgress(record)" type="link" size="small" @click="advanceStage(record)">
                推进阶段
              </a-button>
            </a-space>
          </template>
          <template v-else>
            {{ text }}
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script lang="ts" setup>
import type { WorkinghourApprovalApi } from '#/api/workinghour/approval';

import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';

import {
  Button as AButton,
  Card as ACard,
  Col as ACol,
  Form as AForm,
  FormItem as AFormItem,
  Input as AInput,
  Row as ARow,
  Space as ASpace,
  Steps as ASteps,
  Step as AStep,
  Table as ATable,
  Tag as ATag,
  message,
} from 'ant-design-vue';

import {
  getMyProjectPage,
  progressProjectStage,
} from '#/api/workinghour/approval';

import {
  PROJECT_STAGE_LIST,
  getProjectStageIndex,
  getProjectStageLabel,
} from './stage';
import { setCurrentProjectId } from '../utils/context';

const STATUS_MAP: Record<number, { color: string; label: string }> = {
  '-1': { color: 'default', label: '未开始' },
  1: { color: 'processing', label: '审批中' },
  2: { color: 'success', label: '审批通过' },
  3: { color: 'error', label: '审批驳回' },
  4: { color: 'warning', label: '已取消' },
};

const router = useRouter();
const loading = ref(false);
const projects = ref<WorkinghourApprovalApi.ProjectApproval[]>([]);
const selectedProject = ref<WorkinghourApprovalApi.ProjectApproval | null>(null);

const queryParams = ref({
  code: '',
  name: '',
  customerUnit: '',
});

const columns = [
  { title: '项目名称', dataIndex: 'name', key: 'name' },
  { title: '项目编号', dataIndex: 'code', key: 'code' },
  { title: '客户单位', dataIndex: 'customerUnit', key: 'customerUnit' },
  { title: '预估金额', dataIndex: 'amount', key: 'amount' },
  { title: '当前阶段', dataIndex: 'bizStatus', key: 'bizStatus' },
  { title: '状态', dataIndex: 'status', key: 'status' },
  { title: '操作', key: 'action', width: 240 },
];

async function loadProjects() {
  loading.value = true;
  try {
    const result = await getMyProjectPage({
      pageNo: 1,
      pageSize: 100,
      code: queryParams.value.code || undefined,
      name: queryParams.value.name || undefined,
      customerUnit: queryParams.value.customerUnit || undefined,
    });
    projects.value = result.list || result.records || [];
    if (projects.value.length > 0 && !selectedProject.value) {
      selectedProject.value = projects.value[0];
    }
  } finally {
    loading.value = false;
  }
}

function resetQuery() {
  queryParams.value = {
    code: '',
    name: '',
    customerUnit: '',
  };
  loadProjects();
}

function goToStageDetail(record: WorkinghourApprovalApi.ProjectApproval, stageValue: string) {
  if (stageValue === 'initiation' || stageValue === 'closed') {
    router.push({
      path: '/project-manage/project-approval/detail',
      query: { id: String(record.id) },
    });
    return;
  }
  const pathMap: Record<string, string> = {
    pre_sales: 'pre-sales',
    bidding: 'bidding',
    handover: 'handover',
    survey: 'survey',
    budget: 'budget',
    implementation: 'implementation',
  };
  const pathSegment = pathMap[stageValue];
  if (pathSegment) {
    setCurrentProjectId(record.id!);
    router.push({
      path: `/project-manage/${pathSegment}`,
      query: { projectId: String(record.id) },
    });
  }
}

function getStageIndex(bizStatus?: string) {
  return Math.max(getProjectStageIndex(bizStatus), 0);
}

function getStageLabel(bizStatus?: string) {
  return getProjectStageLabel(bizStatus) || bizStatus || '-';
}

function getStatusLabel(status?: number) {
  return STATUS_MAP[status ?? -1]?.label || '未知';
}

function getStatusColor(status?: number) {
  return STATUS_MAP[status ?? -1]?.color || 'default';
}

function canProgress(
  record: Partial<WorkinghourApprovalApi.ProjectApproval>,
) {
  if (!record.bizStatus || record.bizStatus === 'closed') {
    return false;
  }
  if (record.bizStatus === 'initiation') {
    return record.status === 2;
  }
  return getStageIndex(record.bizStatus) < PROJECT_STAGE_LIST.length - 1;
}

async function advanceStage(
  record: Partial<WorkinghourApprovalApi.ProjectApproval>,
) {
  if (!record.id) {
    return;
  }
  await progressProjectStage(record.id);
  message.success('项目阶段已推进');
  await loadProjects();
  if (selectedProject.value && selectedProject.value.id === record.id) {
    selectedProject.value = projects.value.find(p => p.id === record.id) || null;
  }
}

function managePlan(
  record: Partial<WorkinghourApprovalApi.ProjectApproval>,
) {
  if (!record.id) {
    return;
  }
  setCurrentProjectId(record.id);
  router.push('/project-plan/milestones');
}

onMounted(() => {
  loadProjects();
});
</script>

<style scoped>
.p-4 {
  padding: 1rem;
}
.mb-4 {
  margin-bottom: 1rem;
}
.expanded-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 8px 0;
}
.expanded-actions {
  display: flex;
  justify-content: flex-end;
}
</style>
