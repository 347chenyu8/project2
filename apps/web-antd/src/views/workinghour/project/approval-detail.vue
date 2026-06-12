<template>
  <div class="p-4">
    <a-card>
      <template #title>
        <div class="header-row">
          <span>查看立项申请</span>
          <a-button @click="goBack">返回</a-button>
        </div>
      </template>

      <a-tabs v-model:activeKey="activeTab">
        <a-tab-pane key="detail" tab="立项详情">
          <a-form v-if="record" layout="vertical">
            <a-row :gutter="16">
              <a-col :span="12">
                <a-form-item label="项目编码">
                  <a-input :value="record.code" disabled />
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item label="申请人">
                  <a-input :value="record.applicant" disabled />
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item label="申请部门">
                  <a-input :value="record.applyDept" disabled />
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item label="申请时间">
                  <a-input :value="record.applyTime" disabled />
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item label="项目名称">
                  <a-input :value="record.name" disabled />
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item label="客户单位">
                  <a-select :value="record.customerUnit" disabled>
                    <a-select-option v-for="item in DICTIONARY.customerUnits" :key="item" :value="item">
                      {{ item }}
                    </a-select-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item label="省份">
                  <a-select :value="record.province" disabled>
                    <a-select-option v-for="item in DICTIONARY.provinces" :key="item" :value="item">
                      {{ item }}
                    </a-select-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item label="商机类型">
                  <a-select :value="record.opportunityType" disabled>
                    <a-select-option value="力求">力求</a-select-option>
                    <a-select-option value="必争">必争</a-select-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item label="业务类型">
                  <a-select :value="record.bizType" disabled>
                    <a-select-option v-for="item in DICTIONARY.businessTypes" :key="item" :value="item">
                      {{ item }}
                    </a-select-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item label="交付类型">
                  <a-select :value="record.delType" disabled>
                    <a-select-option v-for="item in DICTIONARY.deliveryTypes" :key="item" :value="item">
                      {{ item }}
                    </a-select-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item label="预估金额（万元）">
                  <a-input-number :value="record.amount" disabled style="width: 100%" />
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item label="预计发标时间">
                  <a-date-picker :value="toDateStr(record.expectedBidTime)" disabled style="width: 100%" />
                </a-form-item>
              </a-col>
              <a-col :span="24">
                <a-form-item label="竞争对手">
                  <a-input :value="record.competitor" disabled />
                </a-form-item>
              </a-col>
              <a-col :span="24">
                <a-form-item label="项目简述">
                  <a-textarea :value="record.summary" :rows="4" disabled />
                </a-form-item>
              </a-col>
            </a-row>
          </a-form>
        </a-tab-pane>

        <a-tab-pane key="timeline" tab="审批时间线">
          <div v-if="activityNodes.length" class="p-4">
            <a-steps direction="vertical" :current="activityNodes.length - 1">
              <a-step
                v-for="node in activityNodes"
                :key="node.id"
                :title="node.name"
                :description="buildNodeDescription(node)"
              />
            </a-steps>
          </div>
          <div v-else class="timeline-empty p-4">
            暂无审批时间线数据
          </div>
        </a-tab-pane>
      </a-tabs>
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
  Col as ACol,
  DatePicker as ADatePicker,
  Form as AForm,
  FormItem as AFormItem,
  Input as AInput,
  InputNumber as AInputNumber,
  Row as ARow,
  Select as ASelect,
  SelectOption as ASelectOption,
  Space as ASpace,
  Step as AStep,
  Steps as ASteps,
  TabPane as ATabPane,
  Tabs as ATabs,
  Textarea as ATextarea,
  message,
} from 'ant-design-vue';

import { getApprovalDetail } from '#/api/bpm/processInstance';
import { getProjectApproval, type WorkinghourApprovalApi } from '#/api/workinghour/approval';

import { DICTIONARY } from '../mockData';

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

const activeTab = ref('detail');
const record = ref<WorkinghourApprovalApi.ProjectApproval>();
const activityNodes = ref<BpmProcessInstanceApi.ApprovalNodeInfo[]>([]);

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
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.substring(0, 10);
  const num = Number(str);
  if (!isNaN(num) && num > 1000000000000) return toDateStr(num);
  return '';
}

loadDetail();

async function loadDetail() {
  const approvalId = Number(route.query.id);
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

function goBack() {
  router.push('/project-manage/project-approval');
}
</script>

<style scoped>
.p-4 {
  padding: 1rem;
}
.header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.timeline-empty {
  text-align: center;
  color: #999;
}
</style>
