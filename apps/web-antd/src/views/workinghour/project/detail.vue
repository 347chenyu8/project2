<template>
  <!-- 嵌入式：BPM 审批详情内嵌，只渲染表单 -->
  <template v-if="embedded">
    <a-form v-if="record" layout="vertical" class="modern-form pt-6">
      <!-- 申请信息 -->
      <div class="form-section">
        <div class="section-header">
          <div class="section-icon-rounded bg-blue-500 text-white shadow-sm shadow-blue-500/20"><i class="lucide-user w-4 h-4"></i></div>
          <span class="section-title-text">申请信息</span>
        </div>
        <a-row :gutter="32">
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
        </a-row>
      </div>

      <!-- 项目概况 -->
      <div class="form-section mt-12">
        <div class="section-header">
          <div class="section-icon-rounded bg-indigo-500 text-white shadow-sm shadow-indigo-500/20"><i class="lucide-layers w-4 h-4"></i></div>
          <span class="section-title-text">项目概况</span>
        </div>
        <a-row :gutter="32">
          <a-col :span="12">
            <a-form-item label="项目名称">
              <a-input :value="record.name" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="客户单位">
              <a-input :value="record.customerUnit" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="所属省份">
              <a-input :value="record.province" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="预估金额（万元）">
              <a-input-number :value="record.amount" disabled style="width: 100%" />
            </a-form-item>
          </a-col>
        </a-row>
      </div>

      <!-- 业务详情 -->
      <div class="form-section mt-12">
        <div class="section-header">
          <div class="section-icon-rounded bg-orange-500 text-white shadow-sm shadow-orange-500/20"><i class="lucide-briefcase w-4 h-4"></i></div>
          <span class="section-title-text">业务详情</span>
        </div>
        <a-row :gutter="32">
          <a-col :span="8">
            <a-form-item label="商机类型">
              <a-input :value="record.opportunityType" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="业务领域">
              <a-input :value="record.bizType" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="交付模式">
              <a-input :value="record.delType" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="预计发标时间">
              <a-input :value="toDateStr(record.expectedBidTime)" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="主要竞争对手">
              <a-input :value="record.competitor" disabled />
            </a-form-item>
          </a-col>
        </a-row>
      </div>

      <!-- 项目简述 -->
      <div class="form-section mt-12 mb-6">
        <div class="section-header">
          <div class="section-icon-rounded bg-emerald-500 text-white shadow-sm shadow-emerald-500/20"><i class="lucide-text-quote w-4 h-4"></i></div>
          <span class="section-title-text">项目简述</span>
        </div>
        <a-form-item label="核心需求与背景说明">
          <a-textarea :value="record.summary" :rows="5" disabled />
        </a-form-item>
      </div>
    </a-form>
  </template>

  <!-- 独立模式：完整页面 -->
  <Page v-else :header="false">
    <div class="mx-auto max-w-5xl px-4 py-10">
      <div class="mb-8 flex items-center justify-between">
        <div class="flex items-center gap-4">
          <a-button shape="circle" @click="goBack" class="flex items-center justify-center border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 shadow-sm hover:text-blue-500">
            <i class="lucide-chevron-left w-5 h-5"></i>
          </a-button>
          <div>
            <h1 class="text-2xl font-bold text-gray-900 dark:text-white">{{ record ? record.name : '项目详情' }}</h1>
            <p class="text-sm text-gray-500">查看项目立项申请详细信息及审批轨迹</p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <a-tag v-if="record" :color="statusColor(record.status)" class="status-tag-large">{{ statusLabel(record.status) }}</a-tag>
        </div>
      </div>

      <a-card :bordered="false" class="form-main-card shadow-xl dark:bg-zinc-900/50 backdrop-blur-sm border border-white/10 dark:border-zinc-800">
        <a-tabs v-model:activeKey="activeTab" class="modern-tabs">
          <a-tab-pane key="detail" tab="立项表单">
            <a-form v-if="record" layout="vertical" class="modern-form pt-6">
              <div class="form-section">
                <div class="section-header">
                  <div class="section-icon-rounded bg-blue-500 text-white shadow-sm shadow-blue-500/20"><i class="lucide-user w-4 h-4"></i></div>
                  <span class="section-title-text">申请信息</span>
                </div>
                <a-row :gutter="32">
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
                </a-row>
              </div>
              <div class="form-section mt-12">
                <div class="section-header">
                  <div class="section-icon-rounded bg-indigo-500 text-white shadow-sm shadow-indigo-500/20"><i class="lucide-layers w-4 h-4"></i></div>
                  <span class="section-title-text">项目概况</span>
                </div>
                <a-row :gutter="32">
                  <a-col :span="12">
                    <a-form-item label="项目名称">
                      <a-input :value="record.name" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="客户单位">
                      <a-input :value="record.customerUnit" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="所属省份">
                      <a-input :value="record.province" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="预估金额（万元）">
                      <a-input-number :value="record.amount" disabled style="width: 100%" />
                    </a-form-item>
                  </a-col>
                </a-row>
              </div>
              <div class="form-section mt-12">
                <div class="section-header">
                  <div class="section-icon-rounded bg-orange-500 text-white shadow-sm shadow-orange-500/20"><i class="lucide-briefcase w-4 h-4"></i></div>
                  <span class="section-title-text">业务详情</span>
                </div>
                <a-row :gutter="32">
                  <a-col :span="8">
                    <a-form-item label="商机类型">
                      <a-input :value="record.opportunityType" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="8">
                    <a-form-item label="业务领域">
                      <a-input :value="record.bizType" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="8">
                    <a-form-item label="交付模式">
                      <a-input :value="record.delType" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="预计发标时间">
                      <a-input :value="toDateStr(record.expectedBidTime)" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="主要竞争对手">
                      <a-input :value="record.competitor" disabled />
                    </a-form-item>
                  </a-col>
                </a-row>
              </div>
              <div class="form-section mt-12 mb-6">
                <div class="section-header">
                  <div class="section-icon-rounded bg-emerald-500 text-white shadow-sm shadow-emerald-500/20"><i class="lucide-text-quote w-4 h-4"></i></div>
                  <span class="section-title-text">项目简述</span>
                </div>
                <a-form-item label="核心需求与背景说明">
                  <a-textarea :value="record.summary" :rows="5" disabled />
                </a-form-item>
              </div>
            </a-form>
          </a-tab-pane>

          <a-tab-pane key="timeline" tab="审批记录" :disabled="!record?.processInstanceId">
            <div v-if="activityNodes.length" class="p-8">
              <a-steps direction="vertical" :current="activityNodes.length - 1" size="small">
                <a-step
                  v-for="node in activityNodes"
                  :key="node.id"
                  :title="node.name"
                  :description="buildNodeDescription(node)"
                />
              </a-steps>
            </div>
            <div v-else class="timeline-empty p-12">
              <a-empty :description="record?.processInstanceId ? '正在加载审批轨迹...' : '该立项单暂无审批轨迹'" />
            </div>
          </a-tab-pane>
        </a-tabs>
      </a-card>
    </div>
  </Page>
</template>

<script lang="ts" setup>
import type { BpmProcessInstanceApi } from '#/api/bpm/processInstance';

import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import {
  Button as AButton,
  Card as ACard,
  Col as ACol,
  Empty as AEmpty,
  Form as AForm,
  FormItem as AFormItem,
  Input as AInput,
  InputNumber as AInputNumber,
  Row as ARow,
  Step as AStep,
  Steps as ASteps,
  TabPane as ATabPane,
  Tabs as ATabs,
  Tag as ATag,
  Textarea as ATextarea,
  message,
} from 'ant-design-vue';

import { Page } from '@vben/common-ui';
import { getApprovalDetail } from '#/api/bpm/processInstance';
import { getProjectApproval, type WorkinghourApprovalApi } from '#/api/workinghour/approval';

const props = defineProps<{ id?: string }>();

const route = useRoute();
const router = useRouter();

const embedded = computed(() => Boolean(props.id));
const approvalId = computed(() => Number(props.id || route.query.id));

const activeTab = ref('detail');
const loading = ref(false);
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

async function loadDetail() {
  if (Number.isNaN(approvalId.value) || approvalId.value <= 0) return;
  loading.value = true;
  try {
    record.value = await getProjectApproval(approvalId.value);
    if (record.value && record.value.processInstanceId) {
      const detail = await getApprovalDetail({ processInstanceId: record.value.processInstanceId });
      activityNodes.value = detail.activityNodes || [];
    }
  } catch (err) {
    console.error('Load detail failed:', err);
    message.error('加载立项详情失败');
  } finally {
    loading.value = false;
  }
}

function buildNodeDescription(node: BpmProcessInstanceApi.ApprovalNodeInfo) {
  const users = (node.tasks || [])
    .map((task) => task.assigneeUser?.nickname)
    .filter(Boolean)
    .join('、');
  return [users || '待处理', node.startTime || '', node.endTime || ''].filter(Boolean).join(' | ');
}

function statusColor(s?: number) {
  const v = s ?? -1;
  return v === -1 ? 'default' : v === 1 ? 'processing' : v === 2 ? 'green' : 'red';
}

function statusLabel(s?: number) {
  const v = s ?? -1;
  return { [-1]: '未开始', 1: '审批中', 2: '审批通过', 3: '审批驳回', 4: '已取消' }[v] || '未知';
}

function goBack() {
  router.back();
}

onMounted(() => {
  loadDetail();
});
</script>

<style scoped src="../styles/form-base.css"></style>
<style scoped src="../styles/detail-page.css"></style>
