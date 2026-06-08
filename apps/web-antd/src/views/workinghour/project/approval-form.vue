<template>
  <div class="p-4">
    <a-card>
      <template #title>
        <div class="header-row">
          <span>{{ pageTitle }}</span>
          <a-button @click="goBack">返回</a-button>
        </div>
      </template>

      <a-form v-if="formModel" layout="vertical">
        <div class="notice-box">
          <strong>立项流程说明：</strong>
          销售发起申请 -> 二级部门负责人审批 -> 部门负责人审批 -> 确认立项
        </div>

        <h3 class="section-title">基础信息</h3>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="项目编码">
              <a-input :value="formModel.code" disabled placeholder="保存后自动生成" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="申请人">
              <a-input :value="formModel.applicant" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="申请部门">
              <a-input :value="formModel.applyDept" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="申请时间">
              <a-input :value="formModel.applyTime" disabled />
            </a-form-item>
          </a-col>
        </a-row>

        <h3 class="section-title">基础业务信息</h3>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="项目名称" required>
              <a-input v-model:value="formModel.name" :disabled="isReadonly" placeholder="请输入项目名称" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="客户单位" required>
              <a-select v-model:value="formModel.customerUnit" :disabled="isReadonly" placeholder="请选择客户单位" show-search>
                <a-select-option v-for="item in DICTIONARY.customerUnits" :key="item" :value="item">
                  {{ item }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="省份" required>
              <a-select v-model:value="formModel.province" :disabled="isReadonly" placeholder="请选择省份" show-search>
                <a-select-option v-for="item in DICTIONARY.provinces" :key="item" :value="item">
                  {{ item }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="商机类型" required>
              <a-select v-model:value="formModel.opportunityType" :disabled="isReadonly" placeholder="请选择商机类型">
                <a-select-option value="力求">力求</a-select-option>
                <a-select-option value="必争">必争</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="业务类型" required>
              <a-select v-model:value="formModel.bizType" :disabled="isReadonly" placeholder="请选择业务类型">
                <a-select-option v-for="item in DICTIONARY.businessTypes" :key="item" :value="item">
                  {{ item }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="交付类型" required>
              <a-select v-model:value="formModel.delType" :disabled="isReadonly" placeholder="请选择交付类型">
                <a-select-option v-for="item in DICTIONARY.deliveryTypes" :key="item" :value="item">
                  {{ item }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="预估金额 (万元)" required>
              <a-input-number v-model:value="formModel.amount" :disabled="isReadonly" style="width: 100%" :min="0" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="预计发标时间" required>
              <a-input v-model:value="formModel.expectedBidTime" type="date" :disabled="isReadonly" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="竞争对手">
              <a-input v-model:value="formModel.competitor" :disabled="isReadonly" placeholder="请输入竞争对手名称，多个可用顿号分隔" />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="项目简述" required>
              <a-textarea v-model:value="formModel.summary" :disabled="isReadonly" :rows="4" />
            </a-form-item>
          </a-col>
        </a-row>

        <h3 class="section-title">审批流程跟踪</h3>
        <a-steps :current="getApprovalStepIndex(formModel.status)" class="mb-4" size="small">
          <a-step title="销售发起" description="张三" />
          <a-step title="二级部门负责人审批" description="交付负责人" />
          <a-step title="部门负责人审批" description="部门负责人" />
          <a-step title="确认立项" description="系统自动" />
        </a-steps>

        <a-table
          v-if="formModel.flowRecords.length > 0"
          size="small"
          :pagination="false"
          :columns="recordColumns"
          :data-source="formModel.flowRecords"
          :row-key="(_, index) => index ?? 0"
          class="mb-4"
        >
          <template #bodyCell="{ column, text }">
            <template v-if="column.dataIndex === 'status'">
              <a-tag :color="text === '通过' || text === '已完成' ? 'green' : 'orange'">{{ text }}</a-tag>
            </template>
          </template>
        </a-table>

        <div v-if="canSimulateApprove" class="approve-box">
          <a-form-item label="审批意见">
            <a-textarea v-model:value="approvalOpinion" :rows="3" placeholder="请输入审批意见" />
          </a-form-item>
        </div>

        <div class="footer-actions">
          <a-button @click="goBack">返回</a-button>
          <template v-if="mode === 'create' || mode === 'edit'">
            <a-button @click="saveDraft">保存草稿</a-button>
            <a-button type="primary" @click="submitApprovalForm">提交审批</a-button>
          </template>
          <template v-else-if="canSimulateApprove">
            <a-button danger @click="doApprove(false)">驳回</a-button>
            <a-button type="primary" @click="doApprove(true)">推进审批</a-button>
          </template>
        </div>
      </a-form>
    </a-card>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  Card as ACard,
  Button as AButton,
  Form as AForm,
  FormItem as AFormItem,
  Row as ARow,
  Col as ACol,
  Input as AInput,
  Select as ASelect,
  SelectOption as ASelectOption,
  InputNumber as AInputNumber,
  Textarea as ATextarea,
  Steps as ASteps,
  Step as AStep,
  Table as ATable,
  Tag as ATag,
  message,
} from 'ant-design-vue';
import { approvalService, DICTIONARY, type ProjectApproval } from '../mockData';

const route = useRoute();
const router = useRouter();

const mode = computed(() => (route.query.mode as 'create' | 'edit' | 'view') || 'view');
const approvalId = computed(() => Number(route.query.id));
const approvalOpinion = ref('');

const recordColumns = [
  { title: '节点名称', dataIndex: 'nodeName', key: 'nodeName' },
  { title: '处理人', dataIndex: 'operator', key: 'operator' },
  { title: '处理时间', dataIndex: 'opTime', key: 'opTime' },
  { title: '审批意见', dataIndex: 'opinion', key: 'opinion' },
  { title: '节点状态', dataIndex: 'status', key: 'status' },
];

const pageTitle = computed(() => {
  if (mode.value === 'create') return '新增立项申请';
  if (mode.value === 'edit') return '编辑立项申请';
  return '查看立项详情';
});

const formModel = ref<ProjectApproval | null>(createEmptyForm());
const isReadonly = computed(() => mode.value === 'view');
const canSimulateApprove = computed(() => {
  return mode.value === 'view' && !!formModel.value && ['pending_dept', 'pending_manager'].includes(formModel.value.status);
});

loadForm();

function createEmptyForm(): ProjectApproval {
  return {
    id: 0,
    code: '',
    name: '',
    customerUnit: DICTIONARY.customerUnits[0]!,
    province: DICTIONARY.provinces[0]!,
    salesDept: DICTIONARY.departments[0]!,
    deliveryDept: DICTIONARY.departments[2]!,
    amount: 100,
    applicant: '张三',
    applyDept: '销售一部',
    applyTime: new Date().toLocaleString('sv-SE').replace('T', ' '),
    bizType: DICTIONARY.businessTypes[0]!,
    delType: DICTIONARY.deliveryTypes[0]!,
    opportunityType: '必争',
    expectedBidTime: '2026-07-01',
    competitor: '',
    summary: '',
    status: 'draft',
    currentNode: '草稿',
    flowRecords: [],
  };
}

function loadForm() {
  if (mode.value === 'create') {
    formModel.value = createEmptyForm();
    return;
  }
  if (Number.isNaN(approvalId.value)) {
    router.replace('/project-manage/project-approval');
    return;
  }
  const record = approvalService.getApprovals().find((item) => item.id === approvalId.value);
  if (!record) {
    message.error('立项单不存在');
    router.replace('/project-manage/project-approval');
    return;
  }
  formModel.value = JSON.parse(JSON.stringify(record));
}

function validateForm() {
  if (!formModel.value?.name || !formModel.value.summary) {
    message.warning('请填写项目名称和项目简述');
    return false;
  }
  return true;
}

function saveDraft() {
  if (!validateForm() || !formModel.value) return;
  formModel.value.status = 'draft';
  formModel.value.currentNode = '草稿';
  approvalService.saveApproval(formModel.value);
  message.success('草稿已保存');
  goBack();
}

function submitApprovalForm() {
  if (!validateForm() || !formModel.value) return;
  const saved = approvalService.saveApproval(formModel.value);
  approvalService.submitApproval(saved.id);
  message.success('已提交审批');
  goBack();
}

function doApprove(pass: boolean) {
  if (!formModel.value) return;
  const operator = formModel.value.status === 'pending_dept' ? '李四' : '王五';
  if (!pass && !approvalOpinion.value) {
    message.warning('请填写驳回意见');
    return;
  }
  approvalService.approveNode(formModel.value.id, operator, approvalOpinion.value || '同意推进', pass);
  message.success(pass ? '审批已推进' : '审批已驳回');
  loadForm();
}

function getApprovalStepIndex(status: string) {
  if (status === 'draft') return 0;
  if (status === 'pending_dept') return 1;
  if (status === 'pending_manager') return 2;
  if (status === 'approved') return 3;
  return 0;
}

function goBack() {
  router.back();
}
</script>

<style scoped>
.p-4 {
  padding: 1rem;
}
.mb-4 {
  margin-bottom: 1rem;
}
.header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.notice-box {
  background: color-mix(in srgb, var(--ant-color-primary) 8%, var(--ant-color-bg-container));
  border: 1px solid color-mix(in srgb, var(--ant-color-primary) 24%, var(--ant-color-border));
  border-radius: 10px;
  padding: 12px 14px;
  margin-bottom: 16px;
}
.section-title {
  font-size: 16px;
  font-weight: 700;
  margin: 12px 0 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--ant-color-border-secondary);
}
.approve-box {
  background: color-mix(in srgb, #fa8c16 10%, var(--ant-color-bg-container));
  border: 1px solid color-mix(in srgb, #fa8c16 28%, var(--ant-color-border));
  border-radius: 10px;
  padding: 12px;
}
.footer-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
}
</style>
