<template>
  <div class="p-4" v-if="task">
    <a-card>
      <template #title>
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <a-space size="middle">
            <span class="font-bold text-xl">{{ task.title }}</span>
            <a-tag :color="getStatusColor(task.status)">{{ task.status }}</a-tag>
            <a-tag color="purple">{{ task.currentNode }}</a-tag>
          </a-space>
          <a-button @click="goBack">返回</a-button>
        </div>
      </template>

      <a-form layout="vertical">
        <h3 class="section-title">基本信息</h3>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="任务编码">
              <a-input :value="task.code" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="发起人 / 部门">
              <a-input :value="`${task.publisher} (${task.publisherDept})`" disabled />
            </a-form-item>
          </a-col>
        </a-row>

        <h3 class="section-title">业务属性</h3>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="任务类型">
              <a-input :value="task.taskType" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="发布方式">
              <a-input :value="task.publishType" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="所属项目">
              <a-input :value="task.projectName" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="优先级">
              <a-input :value="task.priority" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="发布预估工时 (小时)">
              <a-input-number :value="task.estimatedHours" disabled style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="办理人 / 认领人">
              <a-input :value="task.assignee || '暂无/待认领'" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="任务标题">
              <a-input :value="task.title" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="任务描述">
              <a-textarea :value="task.description" disabled :rows="4" />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="交付成果要求">
              <a-textarea :value="task.deliverables" disabled :rows="3" />
            </a-form-item>
          </a-col>
        </a-row>

        <!-- 流程办理部分 (根据任务状态动态展现于同一个单列布局内) -->
        <template v-if="!isReadonly">
          <!-- 1. 待认领状态：认领人预估工时 -->
          <div v-if="task.status === '待认领'">
            <h3 class="section-title text-warning">认领任务办理</h3>
            <a-row :gutter="16">
              <a-col :span="12">
                <a-form-item label="认领人">
                  <a-input value="王五 (交付一部开发)" disabled />
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item label="认领人预估工时" required>
                  <a-input-number v-model:value="actionModel.claimHours" style="width: 100%" :min="1" placeholder="请输入您的认领预估工时" />
                </a-form-item>
              </a-col>
            </a-row>
          </div>

          <!-- 2. 待确认工时状态 (办理人填写工作量 OR 销售/项目经理确认) -->
          <div v-else-if="task.status === '待确认工时'">
            <div v-if="task.currentNode === '办理人填写工作量'">
              <h3 class="section-title text-warning">办理办理：填报预估工时</h3>
              <a-row :gutter="16">
                <a-col :span="12">
                  <a-form-item label="填报办理人">
                    <a-input :value="task.assignee" disabled />
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item label="认领人预估工时" required>
                    <a-input-number v-model:value="actionModel.claimHours" style="width: 100%" :min="1" placeholder="请输入您的预估工作量 (小时)" />
                  </a-form-item>
                </a-col>
              </a-row>
            </div>
            <div v-else>
              <h3 class="section-title text-warning">审批办理：审核预估工时</h3>
              <a-row :gutter="16">
                <a-col :span="24">
                  <div class="mb-4 text-warning p-2" style="background: #fffbe6; border: 1px solid #ffe58f; border-radius: 4px;">
                    办理人已填报估时 <strong>{{ task.estimatedHours }} 小时</strong>，请对其合理性进行审批。
                  </div>
                  <a-form-item label="审批意见" required>
                    <a-textarea v-model:value="actionModel.opinion" placeholder="请输入工时审核意见..." :rows="3" />
                  </a-form-item>
                </a-col>
              </a-row>
            </div>
          </div>

          <!-- 3. 进行中状态：提交成果 -->
          <div v-else-if="task.status === '进行中'">
            <h3 class="section-title text-info">任务执行办理：提交开发成果</h3>
            <div class="mb-4 text-info p-2" style="background: #e6f7ff; border: 1px solid #91d5ff; border-radius: 4px;">
              任务办理中。完成后请在下方提交实际花费工时与交付物成果说明。
            </div>
            <a-row :gutter="16">
              <a-col :span="12">
                <a-form-item label="实际花费工时 (小时)" required>
                  <a-input-number v-model:value="actionModel.actualHours" style="width: 100%" :min="0.5" :step="0.5" />
                </a-form-item>
              </a-col>
              <a-col :span="24">
                <a-form-item label="交付成果说明" required>
                  <a-textarea v-model:value="actionModel.resultsDescription" placeholder="请详细描述您的交付物完成情况..." :rows="4" />
                </a-form-item>
              </a-col>
            </a-row>
          </div>

          <!-- 4. 待评价状态：满意度评价评级 + 评价意见 -->
          <div v-else-if="task.status === '待评价'">
            <h3 class="section-title text-warning">成果评价办理：验收与归档</h3>
            <div class="mb-4 text-warning p-2" style="background: #fffbe6; border: 1px solid #ffe58f; border-radius: 4px;">
              办理人已提交成果，实际花费工时：<strong>{{ task.actualHours }} 小时</strong>。请对任务完成质量进行评价。
            </div>
            <a-row :gutter="16">
              <a-col :span="12">
                <a-form-item label="满意度评价评级" required>
                  <a-select v-model:value="actionModel.satisfaction" placeholder="请评定等级">
                    <a-select-option value="非常满意">非常满意 (系数 1.2)</a-select-option>
                    <a-select-option value="满意">满意 (系数 1.0)</a-select-option>
                    <a-select-option value="一般">一般 (系数 0.8)</a-select-option>
                    <a-select-option value="不满意">不满意 (系数 0.5)</a-select-option>
                    <a-select-option value="非常不满意">非常不满意 (系数 0.2)</a-select-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :span="24">
                <a-form-item label="折算公式说明">
                  <div style="font-size: 13px; color: rgba(0,0,0,0.45); padding: 8px; background: #fafafa; border-radius: 4px;">
                    最终工时 = 实际工时 ({{ task.actualHours }} h) × 满意度系数 ({{ getCoefficient(actionModel.satisfaction) }})
                    <br />
                    当前估算最终工时：<strong style="color: #1890ff; font-size: 16px;">{{ calcFinalHours() }} 小时</strong>
                  </div>
                </a-form-item>
              </a-col>
              <a-col :span="24">
                <a-form-item label="评价审核意见" required>
                  <a-textarea v-model:value="actionModel.opinion" placeholder="请输入针对成果的评价意见或寄语..." :rows="3" />
                </a-form-item>
              </a-col>
            </a-row>
          </div>
        </template>

        <!-- 历史完成数据展示区 -->
        <template v-if="task.status === '已完成' || task.status === '已退回' || task.status === '待评价'">
          <h3 class="section-title">流程流转结果</h3>
          <a-row :gutter="16">
            <a-col :span="12" v-if="task.actualHours !== undefined">
              <a-form-item label="实际花费工时 (小时)">
                <a-input-number :value="task.actualHours" disabled style="width: 100%" />
              </a-form-item>
            </a-col>
            <a-col :span="12" v-if="task.finalHours !== undefined">
              <a-form-item label="最终结算工时 (小时)">
                <a-input :value="`${task.finalHours} 小时 (满意度评价: ${task.satisfactionLabel || '-'})`" disabled />
              </a-form-item>
            </a-col>
            <a-col :span="24" v-if="task.resultsDescription">
              <a-form-item label="成果交付说明">
                <a-textarea :value="task.resultsDescription" disabled :rows="3" />
              </a-form-item>
            </a-col>
            <a-col :span="24" v-if="task.evaluationOpinion">
              <a-form-item label="最终评价确认意见">
                <a-textarea :value="task.evaluationOpinion" disabled :rows="3" />
              </a-form-item>
            </a-col>
          </a-row>
        </template>
      </a-form>
    </a-card>

    <!-- 审批流跟踪 -->
    <a-card class="mt-4" title="审批流程追踪">
      <div class="p-4">
        <a-timeline>
          <a-timeline-item
            v-for="(rec, idx) in task.flowRecords"
            :key="idx"
            :color="rec.status === '通过' || rec.status === '已完成' || rec.status === '归档' ? 'green' : 'blue'"
          >
            <h4 class="font-bold text-sm">{{ rec.nodeName }} (处理状态: {{ rec.status }})</h4>
            <p style="margin: 4px 0 0 0; font-size: 13px;">
              处理人: <strong>{{ rec.operator }}</strong>
              <span class="text-secondary ml-2">时间: {{ rec.opTime }}</span>
            </p>
            <div
              style="margin-top: 8px; padding: 8px; background: #fafafa; border-radius: 4px; border: 1px solid #e8e8e8;"
              v-if="rec.opinion"
            >
              <strong>处理意见：</strong>{{ rec.opinion }}
            </div>
          </a-timeline-item>
        </a-timeline>
      </div>
    </a-card>

    <!-- 底部操作按钮 -->
    <div style="display: flex; justify-content: flex-end; gap: 12px; margin-top: 20px; background: white; padding: 12px; border-radius: 8px; box-shadow: 0 -2px 8px rgba(0,0,0,0.05);">
      <a-button @click="goBack" size="large">返回</a-button>

      <template v-if="!isReadonly">
        <a-button v-if="task.status === '待认领'" type="primary" size="large" @click="doClaim">认领任务</a-button>

        <template v-else-if="task.status === '待确认工时'">
          <template v-if="task.currentNode === '办理人填写工作量'">
            <a-button type="primary" size="large" @click="doFillHours">提交预估工时</a-button>
          </template>
          <template v-else>
            <a-button danger style="background-color: #ff4d4f; color: white;" size="large" @click="doConfirmHours(false)">退回修改</a-button>
            <a-button type="primary" size="large" @click="doConfirmHours(true)">确认通过</a-button>
          </template>
        </template>

        <a-button v-else-if="task.status === '进行中'" type="primary" size="large" @click="doSubmitResults">提交开发成果</a-button>

        <a-button v-else-if="task.status === '待评价'" type="primary" size="large" @click="doEvaluate">完成评价并归档</a-button>
      </template>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  Card as ACard,
  Row as ARow,
  Col as ACol,
  Space as ASpace,
  Button as AButton,
  Tag as ATag,
  Form as AForm,
  FormItem as AFormItem,
  Input as AInput,
  Textarea as ATextarea,
  InputNumber as AInputNumber,
  Select as ASelect,
  SelectOption as ASelectOption,
  Timeline as ATimeline,
  TimelineItem as ATimelineItem,
  message
} from 'ant-design-vue';
import { taskService, SATISFACTION_MAP, type IncentiveTask } from '../mockData';

const route = useRoute();
const router = useRouter();

const task = ref<IncentiveTask | null>(null);
const isReadonly = computed(() => route.query.mode === 'view');

// 办理表单绑定
const actionModel = ref({
  claimHours: 8,
  actualHours: 8,
  resultsDescription: '',
  satisfaction: '满意',
  opinion: ''
});

function loadTask() {
  const id = Number(route.query.id);
  if (!isNaN(id)) {
    const t = taskService.getIncentiveTaskById(id);
    if (t) {
      task.value = t;
      actionModel.value.claimHours = t.estimatedHours;
      actionModel.value.actualHours = t.actualHours || t.estimatedHours;
      actionModel.value.resultsDescription = t.resultsDescription || '';
      actionModel.value.satisfaction = t.satisfactionLabel || '满意';
      actionModel.value.opinion = '';
      return;
    }
  }
  message.error('任务数据不存在');
  router.push('/task-manage/my-tasks');
}

function goBack() {
  router.back();
}

function getCoefficient(satisfaction: string): number {
  return SATISFACTION_MAP[satisfaction]?.weight || 1.0;
}

function calcFinalHours(): number {
  if (!task.value) return 0;
  const actual = actionModel.value.actualHours;
  const coeff = getCoefficient(actionModel.value.satisfaction);
  return Math.round(actual * coeff * 10) / 10;
}

// 办理操作：执行认领
function doClaim() {
  if (!task.value) return;
  taskService.claimTask(task.value.id, '王五', actionModel.value.claimHours);
  message.success('认领任务成功！当前状态已更新为工时待确认。');
  loadTask();
}

// 办理人指派任务估时填报
function doFillHours() {
  if (!task.value) return;
  taskService.fillEstimatedHours(task.value.id, actionModel.value.claimHours);
  message.success('填报预估工时成功，进入审核环节！');
  loadTask();
}

// 办理操作：确认工时
function doConfirmHours(pass: boolean) {
  if (!task.value) return;
  const operator = task.value.taskType === '售前任务' ? '张三' : '赵六';
  taskService.confirmEstimatedHours(task.value.id, operator, pass, actionModel.value.opinion);
  message.success(pass ? '已确认通过，进入办理人开发中' : '已退回修改');
  loadTask();
}

// 办理操作：提交成果
function doSubmitResults() {
  if (!task.value) return;
  if (!actionModel.value.resultsDescription) {
    message.warning('请填写成果交付物说明');
    return;
  }
  taskService.submitResults(task.value.id, actionModel.value.actualHours, actionModel.value.resultsDescription);
  message.success('开发成果已提交，等待负责人评价验收！');
  loadTask();
}

// 办理操作：评价归档
function doEvaluate() {
  if (!task.value) return;
  if (!actionModel.value.opinion) {
    message.warning('请填写评价意见说明');
    return;
  }
  const operator = task.value.taskType === '售前任务' ? '张三' : '赵六';
  taskService.evaluateTask(task.value.id, operator, actionModel.value.satisfaction, actionModel.value.opinion);
  message.success('评价归档完成！已结算最终工时及激励。');
  loadTask();
}

function getStatusColor(status: string) {
  switch (status) {
    case '待认领': return 'orange';
    case '待确认工时': return 'purple';
    case '进行中': return 'processing';
    case '待评价': return 'warning';
    case '已完成': return 'green';
    case '已退回': return 'red';
    default: return 'default';
  }
}

onMounted(() => {
  loadTask();
});
</script>

<style scoped>
.mb-4 {
  margin-bottom: 1rem;
}
.mt-4 {
  margin-top: 1rem;
}
.ml-2 {
  margin-left: 0.5rem;
}
.mr-2 {
  margin-right: 0.5rem;
}
.p-4 {
  padding: 1rem;
}
.font-bold {
  font-weight: 700;
}
.text-lg {
  font-size: 1.125rem;
}
.text-xl {
  font-size: 1.25rem;
}
.text-secondary {
  color: rgba(0, 0, 0, 0.45);
}
.section-title {
  margin-top: 24px;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
  font-size: 16px;
  font-weight: 700;
}
</style>