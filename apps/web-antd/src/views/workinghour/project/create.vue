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
          <a-col :span="12">
            <a-form-item label="项目名称" required>
              <a-input v-model:value="formModel.name" placeholder="请输入项目名称" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="客户单位" required>
              <a-select v-model:value="formModel.customerUnit" placeholder="请选择客户单位" show-search>
                <a-select-option
                  v-for="opt in customerUnitOptions"
                  :key="opt.value"
                  :value="opt.value"
                >
                  {{ opt.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="省份" required>
              <a-select v-model:value="formModel.province" placeholder="请选择省份" show-search>
                <a-select-option
                  v-for="opt in provinceOptions"
                  :key="opt.value"
                  :value="opt.value"
                >
                  {{ opt.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="商机类型" required>
              <a-select v-model:value="formModel.opportunityType" placeholder="请选择商机类型">
                <a-select-option
                  v-for="opt in opportunityTypeOptions"
                  :key="opt.value"
                  :value="opt.value"
                >
                  {{ opt.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="业务类型" required>
              <a-select v-model:value="formModel.bizType" placeholder="请选择业务类型">
                <a-select-option
                  v-for="opt in businessTypeOptions"
                  :key="opt.value"
                  :value="opt.value"
                >
                  {{ opt.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="交付类型" required>
              <a-select v-model:value="formModel.delType" placeholder="请选择交付类型">
                <a-select-option
                  v-for="opt in deliveryTypeOptions"
                  :key="opt.value"
                  :value="opt.value"
                >
                  {{ opt.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="预估金额（万元）" required>
              <a-input-number v-model:value="formModel.amount" :min="0" :precision="2" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="预计发标时间">
              <a-date-picker v-model:value="expectedBidTimeValue" value-format="YYYY-MM-DD" placeholder="请选择预计发标时间" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="竞争对手">
              <a-input v-model:value="formModel.competitor" placeholder="请输入竞争对手" />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="项目简述">
              <a-textarea v-model:value="formModel.summary" :rows="4" />
            </a-form-item>
          </a-col>
        </a-row>
        <div class="footer-actions">
          <a-button @click="goBack">返回</a-button>
          <a-button @click="saveForm">保存</a-button>
          <a-button type="primary" @click="submitForm">提交立项</a-button>
        </div>
      </a-form>
    </a-card>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { getDictOptions } from '@vben/hooks';
import { useUserStore } from '@vben/stores';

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
  Textarea as ATextarea,
  message,
} from 'ant-design-vue';

import {
  getProjectApproval,
  saveProjectApproval,
  submitProjectApproval,
  type WorkinghourApprovalApi,
} from '#/api/workinghour/approval';
import {
  getUserProfile,
  type SystemUserProfileApi,
} from '#/api/system/user/profile';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();

const approvalId = computed(() => Number(route.query.id));
const isEdit = computed(() => !Number.isNaN(approvalId.value));
const pageTitle = computed(() => (isEdit.value ? '编辑立项申请' : '新增立项申请'));

const formModel = ref<WorkinghourApprovalApi.ProjectApproval | null>(createEmptyForm());
const expectedBidTimeValue = ref('');
const deliveryTypeOptions = getDictOptions('wh_project__delivery');
const businessTypeOptions = getDictOptions('wh_project_bussiness');
const opportunityTypeOptions = getDictOptions('wh_project_opportunity');
const provinceOptions = getDictOptions('wh_project_customer_province');
const customerUnitOptions = getDictOptions('wh_project_customer');

/** 将后端返回的时间戳、数组或字符串统一转为 YYYY-MM-DD */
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

function resolveApplicantName(userInfo: Record<string, any> | null) {
  return userInfo?.nickname || userInfo?.username || '张三';
}

function createEmptyForm(): WorkinghourApprovalApi.ProjectApproval {
  const userInfo = userStore.userInfo as Record<string, any> | null;
  return {
    id: undefined,
    code: '',
    name: '',
    customerUnit: '',
    province: '',
    amount: undefined,
    applicant: resolveApplicantName(userInfo),
    applyDept: '',
    applyDeptId: undefined,
    applyTime: new Date().toLocaleString('sv-SE').replace('T', ' '),
    bizType: '',
    delType: '',
    opportunityType: '',
    expectedBidTime: '',
    competitor: '',
    summary: '',
    status: -1,
    bizStatus: 'draft',
  };
}

function applyCurrentUserProfile(
  profile: Partial<SystemUserProfileApi.UserProfileRespVO> | null | undefined,
) {
  if (isEdit.value || !formModel.value || !profile) {
    return;
  }
  if (profile.nickname || profile.username) {
    formModel.value.applicant =
      profile.nickname || profile.username || formModel.value.applicant;
  }
  const deptName = profile.dept?.name;
  if (deptName) {
    formModel.value.applyDept = deptName;
  }
  if (profile.dept?.id) {
    formModel.value.applyDeptId = profile.dept.id;
  }
}

async function fillCurrentUserInfo() {
  if (isEdit.value || !formModel.value) {
    return;
  }
  const userInfo = userStore.userInfo as Record<string, any> | null;
  if (!formModel.value.applicant) {
    formModel.value.applicant = resolveApplicantName(userInfo);
  }
  try {
    const profile = await getUserProfile();
    applyCurrentUserProfile(profile);
  } catch {
    // 获取当前用户完整资料失败时，保留已有默认值
  }
}

async function loadForm() {
  if (!isEdit.value) {
    return;
  }
  try {
    const record = await getProjectApproval(approvalId.value);
    formModel.value = {
      ...record,
      applyTime: toDateStr(record.applyTime) || record.applyTime,
      expectedBidTime: undefined, // 用 expectedBidTimeValue 单独控制
    };
    expectedBidTimeValue.value = toDateStr(record.expectedBidTime);
  } catch {
    message.error('立项单不存在');
    router.replace('/workinghour/project/approval');
  }
}

onMounted(async () => {
  await fillCurrentUserInfo();
  await loadForm();
});

watch(
  () => userStore.userInfo,
  async (userInfo) => {
    if (isEdit.value || !formModel.value) {
      return;
    }
    const nextUserInfo = userInfo as Record<string, any> | null;
    if (!formModel.value.applicant) {
      formModel.value.applicant = resolveApplicantName(nextUserInfo);
    }
    try {
      const profile = await getUserProfile();
      applyCurrentUserProfile(profile);
    } catch {
      // 获取当前用户完整资料失败时，保留已有默认值
    }
  },
);

function validateForm() {
  const data = formModel.value;
  if (!data) return false;
  if (
    !data.name ||
    !data.customerUnit ||
    !data.province ||
    !data.bizType ||
    !data.delType ||
    !data.opportunityType ||
    !data.applicant ||
    !data.applyDept ||
    !data.applyDeptId ||
    data.amount === undefined ||
    data.amount === null
  ) {
    message.warning('请完整填写必填项后再保存或提交');
    return false;
  }
  return true;
}

function syncDateField() {
  if (formModel.value) {
    formModel.value.expectedBidTime = expectedBidTimeValue.value || undefined;
  }
}

async function saveForm() {
  if (!validateForm() || !formModel.value) return;
  syncDateField();
  await saveProjectApproval(formModel.value);
  message.success('保存成功');
  router.push('/workinghour/project/approval');
}

async function submitForm() {
  if (!validateForm() || !formModel.value) return;
  syncDateField();
  const id = await saveProjectApproval(formModel.value);
  await submitProjectApproval(id);
  message.success('立项提交成功');
  router.replace(`/workinghour/project/detail?id=${id}`);
}

function goBack() {
  router.push('/workinghour/project/approval');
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
.footer-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
}
</style>
