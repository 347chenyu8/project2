<template>
  <Page :header="false">
    <div class="mx-auto max-w-7xl px-4 py-8">
      <!-- Integrated Header -->
      <div class="mb-8 flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">项目管理中心</h1>
          <p class="text-sm text-gray-500">查看及追踪项目立项、执行进度与各阶段预览</p>
        </div>
      </div>

      <div class="search-form-container mb-6">
        <a-card :bordered="false" class="shadow-sm rounded-xl border border-gray-100 dark:border-zinc-800">
          <a-form layout="vertical">
            <a-row :gutter="24">
              <a-col :xs="24" :sm="12" :md="8">
                <a-form-item label="项目名称">
                  <a-input v-model:value="queryParams.name" placeholder="关键字搜索" allow-clear />
                </a-form-item>
              </a-col>
              <a-col :xs="24" :sm="12" :md="8">
                <a-form-item label="项目编号">
                  <a-input v-model:value="queryParams.code" placeholder="输入编号搜索" allow-clear />
                </a-form-item>
              </a-col>
              <a-col :xs="24" :sm="12" :md="8">
                <a-form-item label="客户单位">
                  <a-input v-model:value="queryParams.customerUnit" placeholder="客户全称" allow-clear />
                </a-form-item>
              </a-col>
              <a-col :span="24">
                <div class="flex justify-end gap-3 mt-2">
                  <a-button @click="resetQuery" class="rounded-lg">重置</a-button>
                  <a-button type="primary" :loading="loading" @click="loadProjects" class="rounded-lg px-8">查询</a-button>
                </div>
              </a-col>
            </a-row>
          </a-form>
        </a-card>
      </div>

      <div class="table-container min-h-[500px]">
        <a-card :bordered="false" class="shadow-sm rounded-xl overflow-hidden border border-gray-100 dark:border-zinc-800">
          <a-table
            :columns="columns"
            :data-source="projects"
            :loading="loading"
            :pagination="{ pageSize: 10, position: ['bottomRight'] }"
            :row-key="(record) => record.id!"
            size="middle"
            class="custom-table fixed-pagination-table"
          >
            <template #expandedRowRender="{ record }">
              <div class="expanded-panel p-6 bg-gray-50/50 dark:bg-zinc-900/50 rounded-xl m-2 border border-gray-200 dark:border-zinc-800">
                <div class="flex items-center justify-between mb-6">
                  <div class="text-sm font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                     <div class="w-1 h-4 bg-blue-500 rounded-full"></div>
                     <span>项目生命周期预览</span>
                  </div>
                  <div class="text-xs text-gray-400">点击下方节点查看对应阶段预览</div>
                </div>
                
                <a-steps 
                  :current="getStageIndex(record.bizStatus)" 
                  size="small" 
                  class="custom-steps px-4"
                >
                  <a-step
                    v-for="item in PROJECT_STAGE_LIST"
                    :key="item.value"
                    :title="item.label"
                    class="cursor-pointer hover:opacity-80 transition-opacity"
                    @click="handlePreviewStage(record, item.value)"
                  />
                </a-steps>

                <!-- Stage Preview Area -->
                <div v-if="previewStageMap[record.id!]" class="mt-8">
                   <a-card :bordered="false" class="preview-inner-card bg-white dark:bg-zinc-900 shadow-md rounded-xl border border-blue-100 dark:border-blue-900/30">
                      <template #title>
                         <div class="flex items-center justify-between">
                            <span class="text-sm font-bold text-blue-600">阶段详情预览：{{ getStageLabel(previewStageMap[record.id!]) }}</span>
                            <a-button type="link" size="small" @click="previewStageMap[record.id!] = ''">收起预览</a-button>
                         </div>
                      </template>
                      
                      <div v-if="previewStageMap[record.id!] === 'approval'" class="py-4">
                         <div class="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
                            <div>
                              <div class="mb-3 text-xs font-bold text-gray-500">立项表单预览</div>
                              <a-descriptions bordered size="small" :column="2">
                                <a-descriptions-item label="立项编码">{{ record.code || '-' }}</a-descriptions-item>
                                <a-descriptions-item label="项目名称">{{ record.name || '-' }}</a-descriptions-item>
                                <a-descriptions-item label="申请人">{{ record.applicant || '-' }}</a-descriptions-item>
                                <a-descriptions-item label="申请部门">{{ record.applyDept || '-' }}</a-descriptions-item>
                                <a-descriptions-item label="申请时间">{{ formatDateValue(record.applyTime) }}</a-descriptions-item>
                                <a-descriptions-item label="客户单位">{{ record.customerUnit || '-' }}</a-descriptions-item>
                                <a-descriptions-item label="所在省份">{{ record.province || '-' }}</a-descriptions-item>
                                <a-descriptions-item label="预估金额">{{ record.amount ?? '-' }} 万元</a-descriptions-item>
                                <a-descriptions-item label="商机类型">{{ record.opportunityType || '-' }}</a-descriptions-item>
                                <a-descriptions-item label="业务类型">{{ record.bizType || '-' }}</a-descriptions-item>
                                <a-descriptions-item label="交付类型">{{ record.delType || '-' }}</a-descriptions-item>
                                <a-descriptions-item label="预计投标时间">{{ formatDateValue(record.expectedBidTime) }}</a-descriptions-item>
                                <a-descriptions-item label="竞争对手" :span="2">{{ record.competitor || '-' }}</a-descriptions-item>
                                <a-descriptions-item label="项目概述" :span="2">{{ record.summary || '-' }}</a-descriptions-item>
                              </a-descriptions>
                            </div>
                            <div class="approval-flow-preview rounded-xl border border-gray-100 bg-gray-50/60 p-4 dark:border-zinc-800 dark:bg-zinc-950/40">
                              <div class="mb-3 text-xs font-bold text-gray-500">工作流预览</div>
                              <template v-if="record.processInstanceId">
                                <div v-if="approvalPreviewLoadingMap[record.id!]" class="py-8 text-center text-sm text-gray-400">
                                  正在加载审批流程...
                                </div>
                                <a-steps
                                  v-else-if="getApprovalPreviewNodes(record.id!).length"
                                  direction="vertical"
                                  size="small"
                                  :current="getApprovalPreviewNodes(record.id!).length - 1"
                                >
                                  <a-step
                                    v-for="node in getApprovalPreviewNodes(record.id!)"
                                    :key="node.id"
                                    :title="node.name"
                                    :description="buildNodeDescription(node)"
                                  />
                                </a-steps>
                                <div v-else class="py-8 text-center text-sm text-gray-400">
                                  暂无审批节点数据
                                </div>
                              </template>
                              <div v-else class="py-8 text-center text-sm text-gray-400">
                                该立项单暂无流程实例
                              </div>
                            </div>
                         </div>
                         <div class="mt-4 text-center">
                            <a-button type="primary" ghost size="small" @click="goToFullDetail(record)">查看完整立项单</a-button>
                         </div>
                      </div>
                      <div v-else class="py-12 text-center text-gray-400 italic">
                         该阶段 ({{ getStageLabel(previewStageMap[record.id!]) }}) 暂无在线预览内容
                      </div>
                   </a-card>
                </div>

                <div class="mt-8 flex justify-end gap-4 border-t border-gray-100 dark:border-zinc-800 pt-4">
                  <a-button type="primary" ghost class="rounded-lg" @click="managePlan(record)">进入计划管理</a-button>
                  <a-button
                    v-if="canProgress(record)"
                    class="rounded-lg px-6"
                    type="primary"
                    @click="advanceStage(record)"
                  >
                    推进到下一阶段
                  </a-button>
                </div>
              </div>
            </template>
            
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'amount'">
                <span class="font-bold text-orange-600">{{ record.amount }}</span> <span class="text-[10px] text-gray-400 ml-1">万元</span>
              </template>
              <template v-else-if="column.key === 'bizStatus'">
                <a-tag color="blue" class="rounded-md border-none px-2 bg-blue-50 text-blue-600 dark:bg-blue-900/20">
                  {{ getStageLabel(record.bizStatus) }}
                </a-tag>
              </template>
              <template v-else-if="column.key === 'status'">
                <a-badge :status="record.status === 2 ? 'success' : record.status === 1 ? 'processing' : 'default'" :text="getStatusLabel(record.status)" />
              </template>
              <template v-if="column.key === 'action'">
                <a-space>
                  <a-button type="link" size="small" @click="managePlan(record)">管理计划</a-button>
                </a-space>
              </template>
            </template>
          </a-table>
        </a-card>
      </div>
    </div>
  </Page>
</template>

<script lang="ts" setup>
import type { BpmProcessInstanceApi } from '#/api/bpm/processInstance';
import type { WorkinghourApprovalApi } from '#/api/workinghour/approval';

import { onMounted, reactive, ref } from 'vue';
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
  Badge as ABadge,
  Descriptions as ADescriptions,
  DescriptionsItem as ADescriptionsItem,
  message,
} from 'ant-design-vue';

import { Page } from '@vben/common-ui';
import { getApprovalDetail } from '#/api/bpm/processInstance';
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

const router = useRouter();
const loading = ref(false);
const projects = ref<WorkinghourApprovalApi.ProjectApproval[]>([]);
const queryParams = ref<WorkinghourApprovalApi.ProjectApprovalPageReq>({
  pageNo: 1,
  pageSize: 100,
  name: undefined,
  code: undefined,
  customerUnit: undefined,
});

const columns = [
  { title: '项目名称', dataIndex: 'name', key: 'name' },
  { title: '项目编号', dataIndex: 'code', key: 'code', width: 140 },
  { title: '客户单位', dataIndex: 'customerUnit', key: 'customerUnit' },
  { title: '预估金额', dataIndex: 'amount', key: 'amount', width: 120 },
  { title: '当前阶段', dataIndex: 'bizStatus', key: 'bizStatus', width: 140 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 120 },
  { title: '操作', key: 'action', width: 120, fixed: 'right' as const },
];

// 预览状态管理
const previewStageMap = reactive<Record<number, string>>({});
const approvalPreviewNodesMap = reactive<Record<number, BpmProcessInstanceApi.ApprovalNodeInfo[]>>({});
const approvalPreviewLoadingMap = reactive<Record<number, boolean>>({});

async function loadProjects() {
  loading.value = true;
  try {
    const res = await getMyProjectPage(queryParams.value);
    projects.value = res.list || [];
  } catch (err) {
    console.error('Load projects failed:', err);
    message.error('加载项目列表失败');
  } finally {
    loading.value = false;
  }
}

function resetQuery() {
  queryParams.value = {
    pageNo: 1,
    pageSize: 100,
    name: undefined,
    code: undefined,
    customerUnit: undefined,
  };
  loadProjects();
}

function getStageIndex(status?: string) {
  return getProjectStageIndex(status || '');
}

function getStageLabel(status?: string) {
  return getProjectStageLabel(status || '');
}

function getStatusLabel(status: number) {
  return { [-1]: '未开始', 1: '审批中', 2: '已通过', 3: '已驳回', 4: '已取消' }[status] || String(status);
}

function formatDateValue(value?: unknown) {
  if (value === undefined || value === null || value === '') return '-';
  if (Array.isArray(value) && value.length >= 3) {
    const year = String(value[0]).padStart(4, '0');
    const month = String(value[1]).padStart(2, '0');
    const day = String(value[2]).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  const text = String(value);
  return /^\d{4}-\d{2}-\d{2}/.test(text) ? text.slice(0, 10) : text;
}

function buildNodeDescription(node: BpmProcessInstanceApi.ApprovalNodeInfo) {
  const users = (node.tasks || [])
    .map((item) => item.assigneeUser?.nickname)
    .filter(Boolean)
    .join('、');
  return [users || '待处理', formatDateValue(node.startTime), formatDateValue(node.endTime)]
    .filter((item) => item && item !== '-')
    .join(' | ');
}

function getApprovalPreviewNodes(id: number) {
  return approvalPreviewNodesMap[id] || [];
}

function canProgress(record: WorkinghourApprovalApi.ProjectApproval) {
  return record.status === 2 && record.bizStatus !== 'finish';
}

async function advanceStage(record: WorkinghourApprovalApi.ProjectApproval) {
  try {
    await progressProjectStage(record.id!);
    message.success('已推进到下一阶段');
    loadProjects();
  } catch (error) {
    message.error('推进失败');
  }
}

async function handlePreviewStage(record: WorkinghourApprovalApi.ProjectApproval, stage: string) {
  previewStageMap[record.id!] = stage;
  if (stage !== 'approval' || !record.id || !record.processInstanceId || approvalPreviewNodesMap[record.id]) {
    return;
  }
  approvalPreviewLoadingMap[record.id] = true;
  try {
    const detail = await getApprovalDetail({ processInstanceId: record.processInstanceId });
    approvalPreviewNodesMap[record.id] = detail.activityNodes || [];
  } catch (error) {
    console.error('Load approval preview failed:', error);
    message.error('加载审批流程预览失败');
  } finally {
    approvalPreviewLoadingMap[record.id] = false;
  }
}

function goToFullDetail(record: WorkinghourApprovalApi.ProjectApproval) {
  router.push({ path: '/workinghour/project/detail', query: { id: String(record.id) } });
}

function managePlan(record: Partial<WorkinghourApprovalApi.ProjectApproval>) {
  if (!record.id) return;
  setCurrentProjectId(record.id);
  router.push('/workinghour/plan/milestone');
}

onMounted(() => {
  loadProjects();
});
</script>

<style scoped src="../styles/project-stage.css"></style>
<style scoped src="../styles/form-base.css"></style>
<style scoped>
.custom-table :deep(.ant-table-thead > tr > th) {
  background-color: #f9fafb;
}

:deep(.dark) .custom-table :deep(.ant-table-thead > tr > th) {
  background-color: #18181b;
}

:deep(.ant-card-body) {
  padding: 24px;
}

.preview-inner-card :deep(.ant-card-head) {
  min-height: 40px;
  padding: 0 16px;
  background-color: #f0f7ff;
}

:deep(.dark) .preview-inner-card :deep(.ant-card-head) {
  background-color: #111d2c;
}

.fixed-pagination-table :deep(.ant-table-pagination) {
  margin: 16px 24px !important;
  margin-top: auto !important;
}

.fixed-pagination-table :deep(.ant-spin-container) {
  display: flex;
  min-height: 500px;
  flex-direction: column;
}

.fixed-pagination-table :deep(.ant-table) {
  flex: 1;
}

.fixed-pagination-table :deep(.ant-table-container) {
  min-height: 420px;
}

.table-container {
  width: 100%;
}
</style>
