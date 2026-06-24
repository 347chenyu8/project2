<template>
  <template v-if="embedded">
    <template v-if="task">
      <a-form layout="vertical" :model="form">
        <a-row :gutter="16">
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

        <a-row :gutter="16">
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

        <a-row :gutter="16">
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

        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="任务分类">
              <a-input :value="form.taskCategoryId || '-'" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="优先级">
              <a-radio-group :value="form.priority" disabled>
                <a-radio v-for="opt in priorityOptions" :key="String(opt.value)" :value="opt.value">{{ opt.label }}</a-radio>
              </a-radio-group>
            </a-form-item>
          </a-col>
        </a-row>

        <a-row :gutter="16">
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

        <a-form-item label="任务描述">
          <a-textarea :value="form.description" :rows="3" :maxlength="2048" disabled />
        </a-form-item>

        <a-form-item label="交付成果要求">
          <a-textarea :value="form.deliverables" :rows="2" :maxlength="2048" disabled />
        </a-form-item>

        <a-form-item label="交付成果">
          <a-textarea v-model:value="form.result" :rows="2" :maxlength="2048" :disabled="!canEdit('result')" />
        </a-form-item>

        <a-row :gutter="16">
          <a-col :span="8">
            <a-form-item label="预估工时">
              <a-input-number v-model:value="form.estimatedHours" :min="0" :step="0.5" style="width:100%" :disabled="!canEdit('estimatedHours')" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="评价">
              <a-select v-if="canEdit('rating')" v-model:value="form.rating" style="width:100%">
                <a-select-option v-for="opt in ratingOptions" :key="String(opt.value)" :value="opt.value">{{ opt.label }}</a-select-option>
              </a-select>
              <a-input v-else :value="ratingLabel(form.rating)" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="最终工时">
              <a-input-number :value="form.finalHours" style="width:100%" disabled />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </template>
    <a-empty v-else-if="!loading" description="任务不存在" />
  </template>

  <div v-else class="p-4">
    <a-card>
      <template #title>
        <div class="header-row">
          <span>{{ task ? task.title : '任务详情' }}</span>
          <a-space>
            <a-tag v-if="task" :color="statusColor(task.status)">{{ statusLabel(task.status) }}</a-tag>
            <a-button @click="goBack">返回</a-button>
          </a-space>
        </div>
      </template>

      <a-tabs v-model:activeKey="activeTab">
        <a-tab-pane key="detail" tab="任务详情">
          <template v-if="task">
            <a-form layout="vertical" :model="form">
              <a-row :gutter="16">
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

              <a-row :gutter="16">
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

              <a-row :gutter="16">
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

              <a-row :gutter="16">
                <a-col :span="12">
                  <a-form-item label="任务分类">
                    <a-input :value="form.taskCategoryId || '-'" disabled />
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item label="优先级">
                    <a-radio-group :value="form.priority" disabled>
                      <a-radio v-for="opt in priorityOptions" :key="String(opt.value)" :value="opt.value">{{ opt.label }}</a-radio>
                    </a-radio-group>
                  </a-form-item>
                </a-col>
              </a-row>

              <a-row :gutter="16">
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

              <a-form-item label="任务描述">
                <a-textarea :value="form.description" :rows="3" :maxlength="2048" disabled />
              </a-form-item>

              <a-form-item label="交付成果要求">
                <a-textarea :value="form.deliverables" :rows="2" :maxlength="2048" disabled />
              </a-form-item>

              <a-form-item label="交付成果">
                <a-textarea v-model:value="form.result" :rows="2" :maxlength="2048" :disabled="!canEdit('result')" />
              </a-form-item>

              <a-row :gutter="16">
                <a-col :span="8">
                  <a-form-item label="预估工时">
                    <a-input-number v-model:value="form.estimatedHours" :min="0" :step="0.5" style="width:100%" :disabled="!canEdit('estimatedHours')" />
                  </a-form-item>
                </a-col>
                <a-col :span="8">
                  <a-form-item label="评价">
                    <a-select v-if="canEdit('rating')" v-model:value="form.rating" style="width:100%">
                      <a-select-option v-for="opt in ratingOptions" :key="String(opt.value)" :value="opt.value">{{ opt.label }}</a-select-option>
                    </a-select>
                    <a-input v-else :value="ratingLabel(form.rating)" disabled />
                  </a-form-item>
                </a-col>
                <a-col :span="8">
                  <a-form-item label="最终工时">
                    <a-input-number :value="form.finalHours" style="width:100%" disabled />
                  </a-form-item>
                </a-col>
              </a-row>
            </a-form>
          </template>
          <a-empty v-else-if="!loading" description="任务不存在" />
        </a-tab-pane>

        <a-tab-pane key="timeline" tab="审批时间线" :disabled="!task?.processInstanceId">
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
            {{ task?.processInstanceId ? '正在加载审批时间线...' : '任务尚未提交工作流，无审批记录' }}
          </div>
        </a-tab-pane>
      </a-tabs>
    </a-card>
  </div>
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
  Space as ASpace,
  Step as AStep,
  Steps as ASteps,
  TabPane as ATabPane,
  Tabs as ATabs,
  Tag as ATag,
  Textarea as ATextarea,
  message,
} from 'ant-design-vue';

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
  result: ['办理人提交结果', '认领人提交结果', '发起人办理'],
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
    message.warning('请输入交付成果');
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
  if (canEdit('estimatedHours')) {
    payload.estimatedHours = form.estimatedHours;
  }
  if (canEdit('result')) {
    payload.result = form.result;
  }
  if (canEdit('rating')) {
    payload.rating = form.rating;
  }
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
    task.value = await getTask(taskId);
    Object.assign(form, task.value);

    if (task.value?.processInstanceId) {
      const detail = await getApprovalDetail({ processInstanceId: task.value.processInstanceId });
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

<style scoped>
.p-4 { padding: 1rem; }
.header-row { display: flex; justify-content: space-between; align-items: center; }
.timeline-empty { text-align: center; color: #999; }
</style>
