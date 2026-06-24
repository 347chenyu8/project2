<template>
  <div class="p-4">
    <a-card>
      <template #title>
        <div class="header-row">
          <span>{{ isEdit ? '编辑任务' : '发起新任务' }}</span>
          <a-button @click="goBack">返回</a-button>
        </div>
      </template>

      <a-form layout="vertical" :model="form">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="任务编码">
              <a-input :value="form.code || '自动生成'" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="任务标题" required>
              <a-input v-model:value="form.title" placeholder="请输入任务标题" :maxlength="255" />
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
              <a-input :value="(form.applyTime || '').slice(0,10) || '-'" disabled />
            </a-form-item>
          </a-col>
        </a-row>

        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="发布方式" required>
              <a-select v-model:value="form.publishMethod" placeholder="选择发布方式">
                <a-select-option v-for="opt in publishMethodOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="所属项目" required>
              <a-select v-model:value="form.projectId" placeholder="选择项目" @change="onProjectChange">
                <a-select-option v-for="item in projectList" :key="item.id" :value="item.id">
                  {{ item.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>

        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="任务分类" required>
              <a-select v-model:value="form.taskCategoryId" placeholder="先选择所属项目" :disabled="!form.projectId">
                <a-select-option v-for="item in categoryList" :key="item.id" :value="item.id">
                  {{ item.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="优先级" required>
              <a-radio-group v-model:value="form.priority">
                <a-radio v-for="opt in priorityOptions" :key="String(opt.value)" :value="opt.value">
                  {{ opt.label }}
                </a-radio>
              </a-radio-group>
            </a-form-item>
          </a-col>
        </a-row>

        <a-row :gutter="16" v-if="form.publishMethod === 'order_xiangmu'">
          <a-col :span="12">
            <a-form-item label="办理人" required>
              <a-select v-model:value="form.assigneeId" placeholder="请选择办理人">
                <a-select-option v-for="item in userOptions" :key="item.id" :value="item.id">
                  {{ item.nickname || item.username }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>

        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="开始时间" required>
              <a-date-picker v-model:value="form.startTime" style="width:100%" placeholder="选择开始时间" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="结束时间" required>
              <a-date-picker v-model:value="form.endTime" style="width:100%" placeholder="选择结束时间" />
            </a-form-item>
          </a-col>
        </a-row>

        <a-form-item label="任务描述">
          <a-textarea v-model:value="form.description" placeholder="请输入任务描述（选填）" :rows="3" :maxlength="2048" />
        </a-form-item>

        <a-form-item label="交付成果要求" required>
          <a-textarea v-model:value="form.deliverables" placeholder="请输入交付成果要求" :rows="2" :maxlength="2048" />
        </a-form-item>

        <a-form-item label="交付成果">
          <a-textarea v-model:value="form.result" placeholder="审批环节填写交付成果" :rows="2" :maxlength="2048" disabled />
        </a-form-item>

        <a-row :gutter="16">
          <a-col :span="8">
            <a-form-item label="预估工时" :required="form.publishMethod === 'active'">
              <a-input-number v-model:value="form.estimatedHours" :min="0" :step="0.5"
                style="width:100%" placeholder="请输入预估工时（小时）"
                :disabled="form.publishMethod !== 'active'" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="评价" required>
              <a-select v-model:value="form.rating" placeholder="评价在对应环节填写" :disabled="true">
                <a-select-option v-for="opt in ratingOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="最终工时">
              <a-input-number :value="form.finalHours" style="width:100%" disabled placeholder="自动计算" />
            </a-form-item>
          </a-col>
        </a-row>

        <div class="form-footer">
          <a-space>
            <a-button @click="handleSave" :loading="saving">保存</a-button>
            <a-button type="primary" @click="handleSaveAndSubmit" :loading="submitting">提交</a-button>
          </a-space>
        </div>
      </a-form>
    </a-card>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive, ref, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';

import {
  Button as AButton, Card as ACard, Col as ACol, DatePicker as ADatePicker,
  Form as AForm, FormItem as AFormItem, Input as AInput,
  InputNumber as AInputNumber, Radio as ARadio, RadioGroup as ARadioGroup,
  Row as ARow, Select as ASelect, SelectOption as ASelectOption,
  Space as ASpace, Textarea as ATextarea, message,
} from 'ant-design-vue';

import { getDictOptions } from '@vben/hooks';
import { useUserStore } from '@vben/stores';

import { createTask, updateTask, submitTask, getTask, type WorkinghourTaskApi } from '#/api/workinghour/task';
import { getProjectApprovalSimpleList } from '#/api/workinghour/approval';
import { getTaskCategoryList } from '#/api/workinghour/category';
import { getSimpleUserList, type SystemUserApi } from '#/api/system/user';
import {
  getUserProfile,
  type SystemUserProfileApi,
} from '#/api/system/user/profile';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();
const isEdit = route.query.mode === 'edit';
const editId = Number(route.query.id);

const saving = ref(false);
const submitting = ref(false);
const projectList = ref<any[]>([]);
const categoryList = ref<any[]>([]);
const userOptions = ref<SystemUserApi.User[]>([]);

const publishMethodOptions = getDictOptions('wh_task_publish_type');
const priorityOptions = getDictOptions('wh_task_priority');
const ratingOptions = getDictOptions('wh_task_evaluate');

const form = reactive<WorkinghourTaskApi.Task>({
  title: '',
  description: '',
  deliverables: '',
  result: undefined,
  publishMethod: 'order_xiangmu',
  projectId: undefined,
  taskCategoryId: undefined,
  priority: 'medium',
  estimatedHours: undefined,
  rating: undefined,
  startTime: undefined,
  endTime: undefined,
});

function resolveApplicantName(userInfo: Record<string, any> | null) {
  return userInfo?.nickname || userInfo?.username || '';
}

function applyCurrentUserProfile(
  profile: Partial<SystemUserProfileApi.UserProfileRespVO> | null | undefined,
) {
  if (isEdit || !profile) {
    return;
  }
  if (profile.nickname || profile.username) {
    form.applicant = profile.nickname || profile.username || form.applicant;
  }
  const deptName = profile.dept?.name;
  if (deptName) {
    form.applyDept = deptName;
  }
  if (profile.dept?.id) {
    form.applyDeptId = profile.dept.id;
  }
}

async function fillCurrentUserInfo() {
  if (isEdit) {
    return;
  }
  const userInfo = userStore.userInfo as Record<string, any> | null;
  if (!form.applicant) {
    form.applicant = resolveApplicantName(userInfo);
  }
  if (!form.applyTime) {
    form.applyTime = new Date().toISOString().slice(0, 10);
  }
  try {
    const profile = await getUserProfile();
    applyCurrentUserProfile(profile);
  } catch {
    // 获取当前用户完整资料失败时，保留已有默认值
  }
}

function onProjectChange(projectId?: any) {
  form.taskCategoryId = undefined;
  categoryList.value = [];
  const normalizedProjectId = typeof projectId === 'number' ? projectId : Number(projectId);
  if (!Number.isNaN(normalizedProjectId) && normalizedProjectId > 0) {
    getTaskCategoryList(normalizedProjectId).then((list) => {
      categoryList.value = list;
    }).catch(() => { /* */ });
  }
}

async function loadEditData() {
  if (!isEdit || !editId) return;
  const task = await getTask(editId);
  Object.assign(form, task);
  if (task.projectId) {
    onProjectChange(task.projectId);
  }
}

function validateRequired(): boolean {
  if (!form.title) { message.warning('请输入任务标题'); return false; }
  if (!form.publishMethod) { message.warning('请选择发布方式'); return false; }
  if (!form.projectId) { message.warning('请选择所属项目'); return false; }
  if (!form.taskCategoryId) { message.warning('请选择任务分类'); return false; }
  if (!form.startTime) { message.warning('请选择开始时间'); return false; }
  if (!form.endTime) { message.warning('请选择结束时间'); return false; }
  if (!form.priority) { message.warning('请选择优先级'); return false; }
  if (!form.deliverables) { message.warning('请输入交付成果要求'); return false; }
  if (form.publishMethod === 'order_xiangmu' && !form.assigneeId) {
    message.warning('请选择办理人'); return false;
  }
  if (form.publishMethod === 'active' && form.estimatedHours == null) {
    message.warning('请输入预估工时'); return false;
  }
  return true;
}

async function handleSave() {
  if (!validateRequired()) return;
  saving.value = true;
  try {
    if (isEdit && editId) {
      await updateTask({ ...form, id: editId });
      message.success('已保存');
    } else {
      await createTask(form);
      message.success('已保存');
    }
    router.push('/workinghour/task/publish');
  } finally {
    saving.value = false;
  }
}

async function handleSaveAndSubmit() {
  if (!validateRequired()) return;
  submitting.value = true;
  try {
    let taskId: number;
    if (isEdit && editId) {
      await updateTask({ ...form, id: editId });
      taskId = editId;
    } else {
      taskId = await createTask(form);
    }
    await submitTask(taskId);
    message.success('已提交工作流');
    router.push('/workinghour/task/publish');
  } finally {
    submitting.value = false;
  }
}

function goBack() {
  router.back();
}

onMounted(async () => {
  await fillCurrentUserInfo();
  try { projectList.value = await getProjectApprovalSimpleList(); } catch { /* */ }
  try { userOptions.value = await getSimpleUserList(); } catch { /* */ }
  await loadEditData();
});

watch(
  () => userStore.userInfo,
  async (userInfo) => {
    if (isEdit) {
      return;
    }
    const nextUserInfo = userInfo as Record<string, any> | null;
    if (!form.applicant) {
      form.applicant = resolveApplicantName(nextUserInfo);
    }
    if (!form.applyTime) {
      form.applyTime = new Date().toISOString().slice(0, 10);
    }
    try {
      const profile = await getUserProfile();
      applyCurrentUserProfile(profile);
    } catch {
      // 获取当前用户完整资料失败时，保留已有默认值
    }
  },
);
</script>

<style scoped>
.p-4 { padding: 1rem; }
.header-row { display: flex; justify-content: space-between; align-items: center; }
.form-footer { display: flex; justify-content: flex-end; margin-top: 16px; }
</style>
