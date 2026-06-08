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
        <h3 class="section-title">基本信息</h3>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="任务编码">
              <a-input :value="formModel.code || ''" disabled placeholder="保存后自动生成" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="发起人 / 部门">
              <a-input value="张三 (销售一部)" disabled />
            </a-form-item>
          </a-col>
        </a-row>

        <h3 class="section-title">业务属性</h3>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="任务类型" required>
              <a-select v-model:value="formModel.taskType" :disabled="isReadonly">
                <a-select-option value="售前任务">售前任务</a-select-option>
                <a-select-option value="实施任务">实施任务</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="发布方式" required>
              <a-select v-model:value="formModel.publishType" :disabled="isReadonly">
                <a-select-option value="指派任务">指派任务</a-select-option>
                <a-select-option value="认领任务">认领任务</a-select-option>
                <a-select-option value="主动任务">主动任务</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="所属项目" required>
              <a-select v-model:value="formModel.projectId" :disabled="isReadonly" @change="onProjectSelect">
                <a-select-option v-for="item in projectList" :key="item.id" :value="item.id">
                  {{ item.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="优先级" required>
              <a-select v-model:value="formModel.priority" :disabled="isReadonly">
                <a-select-option value="高">高</a-select-option>
                <a-select-option value="中">中</a-select-option>
                <a-select-option value="低">低</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="预估工时 (小时)" required>
              <a-input-number v-model:value="formModel.estimatedHours" :disabled="isReadonly" style="width: 100%" :min="1" />
            </a-form-item>
          </a-col>
          <a-col v-if="formModel.publishType !== '认领任务'" :span="12">
            <a-form-item :label="formModel.publishType === '主动任务' ? '办理人' : '指派办理人'">
              <a-select v-model:value="formModel.assignee" :disabled="isReadonly">
                <a-select-option v-for="member in projectMembers" :key="member.name" :value="member.name">
                  {{ member.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="任务标题" required>
              <a-input v-model:value="formModel.title" :disabled="isReadonly" />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="任务描述" required>
              <a-textarea v-model:value="formModel.description" :disabled="isReadonly" :rows="4" />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="交付成果要求" required>
              <a-textarea v-model:value="formModel.deliverables" :disabled="isReadonly" :rows="3" />
            </a-form-item>
          </a-col>
        </a-row>

        <h3 class="section-title">流程预览</h3>
        <a-steps direction="vertical" size="small" :current="-1" class="mb-4">
          <a-step v-for="(step, index) in currentFlowPreview" :key="index" :title="step" />
        </a-steps>

        <div class="footer-actions">
          <a-button @click="goBack">返回</a-button>
          <a-button v-if="!isReadonly" type="primary" @click="handleSave">{{ mode === 'edit' ? '保存修改' : '发布任务' }}</a-button>
        </div>
      </a-form>
    </a-card>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue';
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
  message,
} from 'ant-design-vue';
import { memberService, projectService, taskService, type IncentiveTask } from '../mockData';

const route = useRoute();
const router = useRouter();
const mode = computed(() => (route.query.mode as 'create' | 'edit' | 'view') || 'view');
const taskId = computed(() => Number(route.query.id));

const projectList = ref<any[]>([]);
const projectMembers = ref<any[]>([]);
const formModel = ref<Partial<IncentiveTask> | null>(null);
const isReadonly = computed(() => mode.value === 'view');
const pageTitle = computed(() => {
  if (mode.value === 'create') return '发起新任务';
  if (mode.value === 'edit') return '编辑任务';
  return '查看任务';
});

const currentFlowPreview = computed(() => {
  const typeKey = `${formModel.value?.taskType}+${formModel.value?.publishType}`;
  switch (typeKey) {
    case '售前任务+指派任务':
      return ['销售发布申请', '销售确认工时', '办理人办理', '发起人评价'];
    case '售前任务+认领任务':
      return ['销售发布任务', '认领并填报工时', '销售确认工时', '认领人办理', '发起人评价'];
    case '售前任务+主动任务':
      return ['办理人主动发起', '销售确认工时', '办理人办理', '销售评价'];
    case '实施任务+指派任务':
      return ['项目经理指派任务', '项目经理确认工时', '办理人办理', '项目经理评价'];
    case '实施任务+认领任务':
      return ['项目经理发布任务', '认领并填报工时', '项目经理确认工时', '认领人办理', '项目经理评价'];
    case '实施任务+主动任务':
      return ['办理人主动发起', '项目经理确认工时', '办理人办理', '项目经理评价'];
    default:
      return [];
  }
});

function createDefaultForm(): Partial<IncentiveTask> {
  const firstProject = projectList.value[0];
  const members = firstProject ? memberService.getMembers(firstProject.id) : [];
  return {
    taskType: '实施任务',
    publishType: '指派任务',
    projectId: firstProject?.id,
    projectName: firstProject?.name || '',
    priority: '中',
    estimatedHours: 8,
    assignee: members[0]?.name || '',
    title: '',
    description: '',
    deliverables: '',
    publisher: '张三',
    publisherDept: '销售一部',
  };
}

function loadPage() {
  projectList.value = projectService.getProjects();
  if (mode.value === 'create') {
    formModel.value = createDefaultForm();
    return;
  }
  const record = taskService.getIncentiveTaskById(taskId.value);
  if (!record) {
    message.error('任务不存在');
    router.replace('/task-manage/publish');
    return;
  }
  formModel.value = JSON.parse(JSON.stringify(record));
  onProjectSelect(record.projectId);
}

function onProjectSelect(projectId: any) {
  const project = projectList.value.find((item) => item.id === projectId);
  if (!project || !formModel.value) return;
  formModel.value.projectName = project.name;
  projectMembers.value = memberService.getMembers(projectId);
  if (formModel.value.publishType !== '认领任务' && !formModel.value.assignee) {
    formModel.value.assignee = projectMembers.value[0]?.name || '';
  }
}

function handleSave() {
  if (!formModel.value?.title || !formModel.value.description || !formModel.value.deliverables) {
    message.warning('请完整填写标题、任务描述和交付成果要求');
    return;
  }
  taskService.saveIncentiveTask(formModel.value as IncentiveTask);
  message.success(mode.value === 'edit' ? '任务已保存' : '任务已发布');
  goBack();
}

function goBack() {
  router.back();
}

onMounted(() => {
  loadPage();
});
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
.section-title {
  font-size: 16px;
  font-weight: 700;
  margin: 12px 0 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--ant-color-border-secondary);
}
.footer-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
