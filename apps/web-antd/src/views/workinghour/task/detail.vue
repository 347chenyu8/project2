<template>
  <!-- 嵌入式：BPM 审批详情内嵌，只渲染表单 -->
  <template v-if="embedded">
    <a-form layout="vertical" :model="form" class="modern-form">
      <!-- 基础信息 -->
      <div class="form-section">
        <div class="section-header">
          <div class="section-icon-rounded bg-blue-500 text-white shadow-sm shadow-blue-500/20"><i class="lucide-info w-4 h-4"></i></div>
          <span class="section-title-text">基础信息</span>
        </div>
        <a-row :gutter="32">
          <a-col :span="12">
            <a-form-item label="任务编码">
              <a-input :value="form.code || '-'" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="任务标题">
              <a-input :value="form.title" disabled />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="32">
          <a-col :span="8">
            <a-form-item label="发起人">
              <a-input :value="form.applicant || '-'" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="发起部门">
              <a-input :value="form.applyDept || '-'" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="发起时间">
              <a-input :value="formatDateValue(form.applyTime)" disabled />
            </a-form-item>
          </a-col>
        </a-row>
      </div>

      <!-- 任务规划 -->
      <div class="form-section mt-12">
        <div class="section-header">
          <div class="section-icon-rounded bg-indigo-500 text-white shadow-sm shadow-indigo-500/20"><i class="lucide-calendar w-4 h-4"></i></div>
          <span class="section-title-text">任务规划</span>
        </div>
        <a-row :gutter="32">
          <a-col :span="12">
            <a-form-item label="发布方式">
              <a-select :value="form.publishMethod" disabled>
                <a-select-option v-for="opt in publishMethodOptions" :key="String(opt.value)" :value="opt.value">{{ opt.label }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="所属项目">
              <a-input :value="form.projectId || '-'" disabled />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="32">
          <a-col :span="12">
            <a-form-item label="任务分类">
              <a-input :value="form.taskCategoryId || '-'" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="优先级">
              <a-radio-group :value="form.priority" disabled class="custom-radio-group">
                <a-radio v-for="opt in priorityOptions" :key="String(opt.value)" :value="opt.value">{{ opt.label }}</a-radio>
              </a-radio-group>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="32">
          <a-col :span="12">
            <a-form-item label="开始时间">
              <a-input :value="formatDateValue(form.startTime)" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="结束时间">
              <a-input :value="formatDateValue(form.endTime)" disabled />
            </a-form-item>
          </a-col>
        </a-row>
      </div>

      <!-- 任务描述与成果 -->
      <div class="form-section mt-12">
        <div class="section-header">
          <div class="section-icon-rounded bg-orange-500 text-white shadow-sm shadow-orange-500/20"><i class="lucide-file-text w-4 h-4"></i></div>
          <span class="section-title-text">任务描述与成果</span>
        </div>
        <a-form-item label="详细说明">
          <a-textarea :value="form.description" :rows="4" disabled />
        </a-form-item>
        <a-form-item label="交付成果标准">
          <a-textarea :value="form.deliverables" :rows="3" disabled />
        </a-form-item>
        <a-form-item label="办理结果">
          <a-textarea v-model:value="form.result" :rows="3" :maxlength="2048" :disabled="!canEdit('result')" :placeholder="canEdit('result') ? '请输入办理结果...' : '办理结果'" />
        </a-form-item>
      </div>

      <!-- 工时与评价 -->
      <div class="form-section mt-12 mb-6">
        <div class="section-header">
          <div class="section-icon-rounded bg-emerald-500 text-white shadow-sm shadow-emerald-500/20"><i class="lucide-clock w-4 h-4"></i></div>
          <span class="section-title-text">工时预估与评价</span>
        </div>
        <a-row :gutter="32">
          <a-col :span="8">
            <a-form-item label="预估工时">
              <a-input-number v-model:value="form.estimatedHours" :min="0" :step="0.5" style="width:100%" :disabled="!canEdit('estimatedHours')" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="完成评价">
              <a-select v-if="canEdit('rating')" v-model:value="form.rating" style="width:100%">
                <a-select-option v-for="opt in ratingOptions" :key="String(opt.value)" :value="opt.value">{{ opt.label }}</a-select-option>
              </a-select>
              <a-input v-else :value="ratingLabel(form.rating)" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="最终核定工时">
              <a-input-number :value="form.finalHours" style="width:100%" disabled />
            </a-form-item>
          </a-col>
        </a-row>
      </div>
    </a-form>
  </template>

  <!-- 独立模式：完整页面 -->
  <Page v-else :header="false">
    <div class="mx-auto max-w-4xl px-4 py-10">
      <div class="mb-8 flex items-center justify-between">
        <div class="flex items-center gap-4">
          <a-button shape="circle" @click="goBack" class="flex items-center justify-center border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 shadow-sm hover:text-blue-500">
            <i class="lucide-chevron-left w-5 h-5"></i>
          </a-button>
          <div>
            <h1 class="text-2xl font-bold text-gray-900 dark:text-white">{{ task ? task.title : '任务详情' }}</h1>
            <p class="text-sm text-gray-500">查看任务详细信息、执行情况及审批记录</p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <a-tag v-if="task" :color="statusColor(task.status)" class="status-tag-large">{{ statusLabel(task.status) }}</a-tag>
        </div>
      </div>

      <a-card :bordered="false" class="form-main-card shadow-xl dark:bg-zinc-900/50 backdrop-blur-sm border border-white/10 dark:border-zinc-800">
        <a-tabs v-model:activeKey="activeTab" class="modern-tabs">
          <a-tab-pane key="detail" tab="任务表单">
            <a-form layout="vertical" :model="form" class="modern-form">
              <div class="form-section">
                <div class="section-header">
                  <div class="section-icon-rounded bg-blue-500 text-white shadow-sm shadow-blue-500/20"><i class="lucide-info w-4 h-4"></i></div>
                  <span class="section-title-text">基础信息</span>
                </div>
                <a-row :gutter="32">
                  <a-col :span="12">
                    <a-form-item label="任务编码">
                      <a-input :value="form.code || '-'" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="任务标题">
                      <a-input :value="form.title" disabled />
                    </a-form-item>
                  </a-col>
                </a-row>
                <a-row :gutter="32">
                  <a-col :span="8">
                    <a-form-item label="发起人">
                      <a-input :value="form.applicant || '-'" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="8">
                    <a-form-item label="发起部门">
                      <a-input :value="form.applyDept || '-'" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="8">
                    <a-form-item label="发起时间">
                      <a-input :value="formatDateValue(form.applyTime)" disabled />
                    </a-form-item>
                  </a-col>
                </a-row>
              </div>
              <div class="form-section mt-12">
                <div class="section-header">
                  <div class="section-icon-rounded bg-indigo-500 text-white shadow-sm shadow-indigo-500/20"><i class="lucide-calendar w-4 h-4"></i></div>
                  <span class="section-title-text">任务规划</span>
                </div>
                <a-row :gutter="32">
                  <a-col :span="12">
                    <a-form-item label="发布方式">
                      <a-select :value="form.publishMethod" disabled>
                        <a-select-option v-for="opt in publishMethodOptions" :key="String(opt.value)" :value="opt.value">{{ opt.label }}</a-select-option>
                      </a-select>
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="所属项目">
                      <a-input :value="form.projectId || '-'" disabled />
                    </a-form-item>
                  </a-col>
                </a-row>
                <a-row :gutter="32">
                  <a-col :span="12">
                    <a-form-item label="任务分类">
                      <a-input :value="form.taskCategoryId || '-'" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="优先级">
                      <a-radio-group :value="form.priority" disabled class="custom-radio-group">
                        <a-radio v-for="opt in priorityOptions" :key="String(opt.value)" :value="opt.value">{{ opt.label }}</a-radio>
                      </a-radio-group>
                    </a-form-item>
                  </a-col>
                </a-row>
                <a-row :gutter="32">
                  <a-col :span="12">
                    <a-form-item label="开始时间">
                      <a-input :value="formatDateValue(form.startTime)" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="结束时间">
                      <a-input :value="formatDateValue(form.endTime)" disabled />
                    </a-form-item>
                  </a-col>
                </a-row>
              </div>
              <div class="form-section mt-12">
                <div class="section-header">
                  <div class="section-icon-rounded bg-orange-500 text-white shadow-sm shadow-orange-500/20"><i class="lucide-file-text w-4 h-4"></i></div>
                  <span class="section-title-text">任务描述与成果</span>
                </div>
                <a-form-item label="详细说明">
                  <a-textarea :value="form.description" :rows="4" disabled />
                </a-form-item>
                <a-form-item label="交付成果标准">
                  <a-textarea :value="form.deliverables" :rows="3" disabled />
                </a-form-item>
                <a-form-item label="办理结果">
                  <a-textarea v-model:value="form.result" :rows="3" :maxlength="2048" :disabled="!canEdit('result')" :placeholder="canEdit('result') ? '请输入办理结果...' : '办理结果'" />
                </a-form-item>
              </div>
              <div class="form-section mt-12 mb-6">
                <div class="section-header">
                  <div class="section-icon-rounded bg-emerald-500 text-white shadow-sm shadow-emerald-500/20"><i class="lucide-clock w-4 h-4"></i></div>
                  <span class="section-title-text">工时预估与评价</span>
                </div>
                <a-row :gutter="32">
                  <a-col :span="8">
                    <a-form-item label="预估工时">
                      <a-input-number v-model:value="form.estimatedHours" :min="0" :step="0.5" style="width:100%" :disabled="!canEdit('estimatedHours')" />
                    </a-form-item>
                  </a-col>
                  <a-col :span="8">
                    <a-form-item label="完成评价">
                      <a-select v-if="canEdit('rating')" v-model:value="form.rating" style="width:100%">
                        <a-select-option v-for="opt in ratingOptions" :key="String(opt.value)" :value="opt.value">{{ opt.label }}</a-select-option>
                      </a-select>
                      <a-input v-else :value="ratingLabel(form.rating)" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="8">
                    <a-form-item label="最终核定工时">
                      <a-input-number :value="form.finalHours" style="width:100%" disabled />
                    </a-form-item>
                  </a-col>
                </a-row>
              </div>
            </a-form>
          </a-tab-pane>

          <a-tab-pane key="timeline" tab="审批记录" :disabled="!task?.processInstanceId">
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
              <a-empty :description="task?.processInstanceId ? '正在加载审批轨迹...' : '该任务暂无审批轨迹'" />
            </div>
          </a-tab-pane>
        </a-tabs>
      </a-card>
    </div>
  </Page>
</template>

<script lang="ts" setup>
import type { BpmProcessInstanceApi } from '#/api/bpm/processInstance';
import type { WorkinghourTaskApi } from '#/api/workinghour/task';

import { onMounted, reactive, ref } from 'vue';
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
  Radio as ARadio,
  RadioGroup as ARadioGroup,
  Row as ARow,
  Select as ASelect,
  SelectOption as ASelectOption,
  Step as AStep,
  Steps as ASteps,
  TabPane as ATabPane,
  Tabs as ATabs,
  Tag as ATag,
  Textarea as ATextarea,
  message,
} from 'ant-design-vue';

import { Page } from '@vben/common-ui';
import { getDictLabel, getDictOptions } from '@vben/hooks';

import { getApprovalDetail } from '#/api/bpm/processInstance';
import { getTask } from '#/api/workinghour/task';

const props = defineProps<{ id?: string }>();

const route = useRoute();
const router = useRouter();

const embedded = !!props.id;
const taskId = embedded ? Number(props.id) : Number(route.query.id);

const activeTab = ref('detail');
const loading = ref(true);
const task = ref<WorkinghourTaskApi.Task>();
const activityNodes = ref<BpmProcessInstanceApi.ApprovalNodeInfo[]>([]);

const publishMethodOptions = getDictOptions('wh_task_publish_type');
const priorityOptions = getDictOptions('wh_task_priority');
const ratingOptions = getDictOptions('wh_task_evaluate');

const form = reactive<WorkinghourTaskApi.Task>({
  title: '',
  description: '',
  deliverables: '',
  result: '',
  publishMethod: 'order_xiangmu',
  projectId: undefined,
  taskCategoryId: undefined,
  priority: 'medium',
  estimatedHours: undefined,
  rating: undefined,
  finalHours: undefined,
  startTime: undefined,
  endTime: undefined,
});

const currentActivityKey = ref('');

const editableMap: Record<string, string[]> = {
  estimatedHours: ['办理人填写工作量', '认领并填写工作量', '申请人申请'],
  rating: ['项目经理评价', '申请人评价', '负责人评价'],
  result: ['办理人提交结果', '认领人提交结果', '申请人办理', '发起人办理'],
};

function canEdit(field: string): boolean {
  if (!embedded) return false;
  const keys = editableMap[field];
  return keys ? keys.includes(currentActivityKey.value) : false;
}

function validateForApprove() {
  if (canEdit('estimatedHours') && form.estimatedHours == null) {
    message.warning('请输入预估工时');
    return false;
  }
  if (canEdit('result') && !form.result) {
    message.warning('请输入办理结果');
    return false;
  }
  if (canEdit('rating') && !form.rating) {
    message.warning('请选择评价');
    return false;
  }
  return true;
}

function buildApprovePayload() {
  const payload: Partial<WorkinghourTaskApi.TaskApproveReq> = {};
  if (canEdit('estimatedHours')) payload.estimatedHours = form.estimatedHours;
  if (canEdit('result')) payload.result = form.result;
  if (canEdit('rating')) payload.rating = form.rating;
  return payload;
}

function ratingLabel(v?: string | null) {
  if (v == null || v === '') return '-';
  return getDictLabel('wh_task_evaluate', v) || v || '-';
}

function formatDateValue(value?: unknown): string {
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

function statusColor(s?: number) {
  const v = s ?? -1;
  return v === -1 ? 'default' : v === 1 ? 'processing' : v === 2 ? 'green' : 'red';
}

function statusLabel(s?: number) {
  const v = s ?? -1;
  return { [-1]: '草稿', 1: '运行中', 2: '已通过', 3: '已拒绝', 4: '已取消' }[v] || String(v);
}

function buildNodeDescription(node: BpmProcessInstanceApi.ApprovalNodeInfo) {
  const users = (node.tasks || [])
    .map((item) => item.assigneeUser?.nickname)
    .filter(Boolean)
    .join('、');
  return [users || '待处理', node.startTime || '', node.endTime || ''].filter(Boolean).join(' | ');
}

function goBack() {
  router.back();
}

async function loadDetail() {
  if (Number.isNaN(taskId)) {
    if (!embedded) router.replace('/workinghour/task/publish');
    return;
  }
  loading.value = true;
  try {
    const res = await getTask(taskId);
    task.value = res;
    Object.assign(form, res);

    if (res?.processInstanceId) {
      const detail = await getApprovalDetail({ processInstanceId: res.processInstanceId });
      activityNodes.value = detail.activityNodes || [];
      const activeNodes = detail.activityNodes?.filter((node) => node.status === 1) || [];
      currentActivityKey.value = activeNodes.length > 0 && activeNodes[0] ? activeNodes[0].name : '';
    }
  } catch {
    message.error('加载任务详情失败');
  } finally {
    loading.value = false;
  }
}

onMounted(() => loadDetail());

defineExpose({ validateForApprove, buildApprovePayload });
</script>

<style scoped src="../styles/form-base.css"></style>
<style scoped src="../styles/detail-page.css"></style>
<style scoped>
:deep(.modern-tabs .ant-tabs-content-holder) {
  padding-top: 32px;
}

:deep(.modern-tabs .ant-tabs-tabpane) {
  padding: 0 8px;
}
</style>
