<template>
  <div class="p-4">
    <a-card>
      <template #title>
        <div class="header-row">
          <span>立项详情</span>
          <a-space>
            <a-button v-if="record?.processInstanceId" type="primary" ghost @click="openProcessDetail">
              查看流程详情
            </a-button>
            <a-button @click="goBack">返回</a-button>
          </a-space>
        </div>
      </template>

      <a-descriptions v-if="record" bordered :column="2">
        <a-descriptions-item label="项目编码">{{ record.code || '-' }}</a-descriptions-item>
        <a-descriptions-item label="当前审批状态">{{ statusText }}</a-descriptions-item>
        <a-descriptions-item label="项目名称">{{ record.name }}</a-descriptions-item>
        <a-descriptions-item label="业务阶段">{{ bizStatusText }}</a-descriptions-item>
        <a-descriptions-item label="客户单位">{{ record.customerUnit }}</a-descriptions-item>
        <a-descriptions-item label="省份">{{ record.province }}</a-descriptions-item>
        <a-descriptions-item label="销售部门">{{ record.salesDept }}</a-descriptions-item>
        <a-descriptions-item label="交付部门">{{ record.deliveryDept }}</a-descriptions-item>
        <a-descriptions-item label="申请人">{{ record.applicant }}</a-descriptions-item>
        <a-descriptions-item label="申请部门">{{ record.applyDept }}</a-descriptions-item>
        <a-descriptions-item label="业务类型">{{ record.bizType }}</a-descriptions-item>
        <a-descriptions-item label="交付类型">{{ record.delType }}</a-descriptions-item>
        <a-descriptions-item label="商机类型">{{ record.opportunityType }}</a-descriptions-item>
        <a-descriptions-item label="预估金额">{{ record.amount }} 万元</a-descriptions-item>
        <a-descriptions-item label="预计发标时间">{{ record.expectedBidTime || '-' }}</a-descriptions-item>
        <a-descriptions-item label="流程实例">{{ record.processInstanceId || '-' }}</a-descriptions-item>
        <a-descriptions-item label="竞争对手" :span="2">{{ record.competitor || '-' }}</a-descriptions-item>
        <a-descriptions-item label="项目简述" :span="2">{{ record.summary }}</a-descriptions-item>
      </a-descriptions>

      <a-card v-if="activityNodes.length" class="mt-4" title="审批时间线" size="small">
        <a-steps direction="vertical" :current="activityNodes.length - 1">
          <a-step
            v-for="node in activityNodes"
            :key="node.id"
            :title="node.name"
            :description="buildNodeDescription(node)"
          />
        </a-steps>
      </a-card>
    </a-card>
  </div>
</template>

<script lang="ts" setup>
import type { BpmProcessInstanceApi } from '#/api/bpm/processInstance';

import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import {
  Button as AButton,
  Card as ACard,
  Descriptions as ADescriptions,
  DescriptionsItem as ADescriptionsItem,
  Space as ASpace,
  Steps as ASteps,
  Step as AStep,
  message,
} from 'ant-design-vue';

import { getApprovalDetail } from '#/api/bpm/processInstance';
import { getProjectApproval, type WorkinghourApprovalApi } from '#/api/workinghour/approval';

const STATUS_MAP: Record<number, string> = {
  '-1': '未开始',
  1: '审批中',
  2: '审批通过',
  3: '审批驳回',
  4: '已取消',
};

const BIZ_STATUS_MAP: Record<string, string> = {
  draft: '草稿',
  initiation: '立项',
  pre_sales: '售前',
  bidding: '投标',
  handover: '项目交接',
  survey: '需求调研',
  budget: '预算上报',
  implementation: '项目实施',
  closed: '结项',
};

const route = useRoute();
const router = useRouter();

const record = ref<WorkinghourApprovalApi.ProjectApproval>();
const activityNodes = ref<BpmProcessInstanceApi.ApprovalNodeInfo[]>([]);
const approvalId = Number(route.query.id);

const statusText = computed(() => STATUS_MAP[record.value?.status ?? -1] || '未知');
const bizStatusText = computed(() => BIZ_STATUS_MAP[record.value?.bizStatus || 'draft'] || record.value?.bizStatus || '-');

loadDetail();

async function loadDetail() {
  if (Number.isNaN(approvalId)) {
    router.replace('/project-manage/project-approval');
    return;
  }
  try {
    record.value = await getProjectApproval(approvalId);
    if (record.value.processInstanceId) {
      const detail = await getApprovalDetail({ processInstanceId: record.value.processInstanceId });
      activityNodes.value = detail.activityNodes || [];
    }
  } catch {
    message.error('加载立项详情失败');
    router.replace('/project-manage/project-approval');
  }
}

function buildNodeDescription(node: BpmProcessInstanceApi.ApprovalNodeInfo) {
  const users = (node.tasks || [])
    .map((task) => task.assigneeUser?.nickname)
    .filter(Boolean)
    .join('、');
  return [users || '待处理', node.startTime || '', node.endTime || ''].filter(Boolean).join(' | ');
}

function openProcessDetail() {
  if (!record.value?.processInstanceId) return;
  router.push({
    name: 'BpmProcessInstanceDetail',
    query: {
      id: record.value.processInstanceId,
    },
  });
}

function goBack() {
  router.push('/project-manage/project-approval');
}
</script>

<style scoped>
.p-4 {
  padding: 1rem;
}
.mt-4 {
  margin-top: 1rem;
}
.header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
