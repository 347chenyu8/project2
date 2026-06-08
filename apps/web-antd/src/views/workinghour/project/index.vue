<template>
  <div class="p-4">
    <!-- 查询区 -->
    <a-card class="mb-4" title="我的项目">
      <a-form layout="vertical" :model="queryParams">
        <a-row :gutter="16">
          <a-col :xs="24" :sm="12" :md="6" :lg="4">
            <a-form-item label="项目名称">
              <a-input v-model:value="queryParams.name" placeholder="请输入项目名称" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="6" :lg="4">
            <a-form-item label="项目编号">
              <a-input v-model:value="queryParams.code" placeholder="请输入项目编号" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="6" :lg="4">
            <a-form-item label="客户单位">
              <a-select v-model:value="queryParams.customerUnit" placeholder="请选择" allow-clear>
                <a-select-option v-for="item in DICTIONARY.customerUnits" :key="item" :value="item">
                  {{ item }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="6" :lg="4">
            <a-form-item label="省份">
              <a-select v-model:value="queryParams.province" placeholder="请选择" allow-clear>
                <a-select-option v-for="item in DICTIONARY.provinces" :key="item" :value="item">
                  {{ item }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="6" :lg="4">
            <a-form-item label="所属销售部门">
              <a-select v-model:value="queryParams.salesDept" placeholder="请选择" allow-clear>
                <a-select-option v-for="item in DICTIONARY.departments.slice(0, 2)" :key="item" :value="item">
                  {{ item }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="6" :lg="4">
            <a-form-item label="所属交付部门">
              <a-select v-model:value="queryParams.deliveryDept" placeholder="请选择" allow-clear>
                <a-select-option v-for="item in DICTIONARY.departments.slice(2, 4)" :key="item" :value="item">
                  {{ item }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="6" :lg="4">
            <a-form-item label="业务类型">
              <a-select v-model:value="queryParams.businessType" placeholder="请选择" allow-clear>
                <a-select-option v-for="item in DICTIONARY.businessTypes" :key="item" :value="item">
                  {{ item }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="6" :lg="4">
            <a-form-item label="交付类型">
              <a-select v-model:value="queryParams.deliveryType" placeholder="请选择" allow-clear>
                <a-select-option v-for="item in DICTIONARY.deliveryTypes" :key="item" :value="item">
                  {{ item }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="6" :lg="4">
            <a-form-item label="项目阶段">
              <a-select v-model:value="queryParams.currentPhase" placeholder="请选择" allow-clear>
                <a-select-option v-for="item in DICTIONARY.phases" :key="item" :value="item">
                  {{ item }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="6" :lg="4">
            <a-form-item label="金额下限 (万)">
              <a-input-number v-model:value="queryParams.minAmount" style="width: 100%" placeholder="下限" :min="0" />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="6" :lg="4">
            <a-form-item label="金额上限 (万)">
              <a-input-number v-model:value="queryParams.maxAmount" style="width: 100%" placeholder="上限" :min="0" />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="6" :lg="4">
            <div style="padding-top: 30px;">
              <a-space>
                <a-button type="primary" @click="handleQuery">查询</a-button>
                <a-button @click="resetQuery">重置</a-button>
              </a-space>
            </div>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <!-- 项目列表 -->
    <a-card>
      <a-table
        :columns="columns"
        :data-source="projects"
        :row-key="record => record.id"
        :pagination="{ pageSize: 10 }"
        :expand-row-by-click="false"
      >
        <!-- 行展开插槽 -->
        <template #expandedRowRender="{ record }">
          <div class="expanded-panel p-3">
            <h4 class="font-bold mb-3">项目基本信息与阶段流转</h4>
            <a-descriptions bordered size="small" :column="4" class="mb-4">
              <a-descriptions-item label="项目负责人">{{ record.leader }}</a-descriptions-item>
              <a-descriptions-item label="当前阶段">{{ record.currentPhase }}</a-descriptions-item>
              <a-descriptions-item label="售前激励池">{{ record.preSalesPool }} 元</a-descriptions-item>
              <a-descriptions-item label="实施激励池">{{ record.implPool }} 元</a-descriptions-item>
              <a-descriptions-item label="所属销售部门" :span="2">{{ record.salesDept }}</a-descriptions-item>
              <a-descriptions-item label="所属交付部门" :span="2">{{ record.deliveryDept }}</a-descriptions-item>
            </a-descriptions>
            <div class="my-4">
              <div class="text-secondary font-bold mb-2">阶段流转图：(点击阶段可查看详情)</div>
              <a-steps :current="getSelectedStepIndex(record)" size="small" style="cursor: pointer;" @change="(index) => handleStepChange(record, index)">
                <a-step v-for="phase in DICTIONARY.phases" :key="phase" :title="phase" />
              </a-steps>
            </div>

            <!-- 阶段详情卡片 -->
            <a-card size="small" class="mt-4 mb-4" style="border: 1px solid #d9d9d9; background: #fafafa;">
              <template #title>
                <span class="font-bold">阶段详情：{{ getSelectedPhase(record) }}</span>
              </template>
              <a-tabs size="small">
                <a-tab-pane key="info" tab="基本信息">
                  <div v-if="getSelectedPhase(record) === '立项'">
                    <a-descriptions bordered size="small" :column="2">
                      <a-descriptions-item label="项目编码">{{ record.code }}</a-descriptions-item>
                      <a-descriptions-item label="客户单位">{{ record.customerUnit }}</a-descriptions-item>
                      <a-descriptions-item label="省份">{{ record.province }}</a-descriptions-item>
                      <a-descriptions-item label="商机类型">必争</a-descriptions-item>
                      <a-descriptions-item label="业务类型">{{ record.businessType }}</a-descriptions-item>
                      <a-descriptions-item label="交付类型">{{ record.deliveryType }}</a-descriptions-item>
                      <a-descriptions-item label="预估金额">{{ record.amount }} 万元</a-descriptions-item>
                      <a-descriptions-item label="立项时间">{{ record.startDate }}</a-descriptions-item>
                      <a-descriptions-item label="项目简述" :span="2">
                        本项目属于{{ record.businessType }}方向的{{ record.deliveryType }}项目，由{{ record.salesDept }}和{{ record.deliveryDept }}共同推进。
                      </a-descriptions-item>
                    </a-descriptions>
                  </div>
                  <div v-else>
                    <a-empty description="当前阶段暂未录入具体业务数据" />
                  </div>
                </a-tab-pane>
                <a-tab-pane key="workflow" tab="审批流程">
                  <div v-if="getSelectedPhase(record) === '立项'">
                    <a-steps direction="vertical" size="small" :current="3" style="padding: 12px 24px;">
                      <a-step title="销售发起" description="张三 (已完成 - 2026-05-20 10:00)" />
                      <a-step title="二级部门负责人审批" description="李四 (已完成 - 2026-05-21 11:30 - 同意立项)" />
                      <a-step title="部门负责人审批" description="王五 (已完成 - 2026-05-22 14:00 - 同意，予以立项)" />
                      <a-step title="确认立项" description="系统自动 (已完成)" />
                    </a-steps>
                  </div>
                  <div v-else>
                    <a-empty description="该阶段暂无审批流程" />
                  </div>
                </a-tab-pane>
              </a-tabs>
            </a-card>

            <div class="text-right">
              <a-space>
                <a-button size="small" type="primary" @click="selectAndManage(record)">
                  管理该计划
                </a-button>
              </a-space>
            </div>
          </div>
        </template>

        <!-- 表格操作列 -->
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'currentPhase'">
            <a-button type="link" class="phase-link" @click="goToPhase(record)">
              <a-tag color="blue">{{ record.currentPhase }}</a-tag>
            </a-button>
          </template>
          <template v-else-if="column.key === 'amount'">
            <span>{{ record.amount }} 万元</span>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  Card as ACard,
  Form as AForm,
  FormItem as AFormItem,
  Row as ARow,
  Col as ACol,
  Input as AInput,
  Select as ASelect,
  SelectOption as ASelectOption,
  InputNumber as AInputNumber,
  Button as AButton,
  Space as ASpace,
  Table as ATable,
  Tag as ATag,
  Descriptions as ADescriptions,
  DescriptionsItem as ADescriptionsItem,
  Steps as ASteps,
  Step as AStep,
  Tabs as ATabs,
  TabPane as ATabPane,
  Empty as AEmpty,
  message
} from 'ant-design-vue';
import { projectService, DICTIONARY, type Project } from '../mockData';
import { setCurrentProjectId } from '../utils/context';

const router = useRouter();

const queryParams = ref({
  name: '',
  code: '',
  customerUnit: undefined,
  province: undefined,
  salesDept: undefined,
  deliveryDept: undefined,
  businessType: undefined,
  deliveryType: undefined,
  currentPhase: undefined,
  minAmount: undefined,
  maxAmount: undefined
});

const projects = ref<Project[]>([]);

const columns = [
  { title: '项目名称', dataIndex: 'name', key: 'name' },
  { title: '项目编号', dataIndex: 'code', key: 'code' },
  { title: '客户单位', dataIndex: 'customerUnit', key: 'customerUnit' },
  { title: '省份', dataIndex: 'province', key: 'province' },
  { title: '业务类型', dataIndex: 'businessType', key: 'businessType' },
  { title: '交付类型', dataIndex: 'deliveryType', key: 'deliveryType' },
  { title: '预估金额', dataIndex: 'amount', key: 'amount' },
  { title: '立项时间', dataIndex: 'startDate', key: 'startDate' },
  { title: '当前阶段', dataIndex: 'currentPhase', key: 'currentPhase' }
];

function loadProjects() {
  let list = projectService.getProjects();

  // 前端过滤模拟
  if (queryParams.value.name) {
    list = list.filter(p => p.name.includes(queryParams.value.name));
  }
  if (queryParams.value.code) {
    list = list.filter(p => p.code.includes(queryParams.value.code));
  }
  if (queryParams.value.customerUnit) {
    list = list.filter(p => p.customerUnit === queryParams.value.customerUnit);
  }
  if (queryParams.value.province) {
    list = list.filter(p => p.province === queryParams.value.province);
  }
  if (queryParams.value.salesDept) {
    list = list.filter(p => p.salesDept === queryParams.value.salesDept);
  }
  if (queryParams.value.deliveryDept) {
    list = list.filter(p => p.deliveryDept === queryParams.value.deliveryDept);
  }
  if (queryParams.value.businessType) {
    list = list.filter(p => p.businessType === queryParams.value.businessType);
  }
  if (queryParams.value.deliveryType) {
    list = list.filter(p => p.deliveryType === queryParams.value.deliveryType);
  }
  if (queryParams.value.currentPhase) {
    list = list.filter(p => p.currentPhase === queryParams.value.currentPhase);
  }
  if (queryParams.value.minAmount !== undefined) {
    list = list.filter(p => p.amount >= queryParams.value.minAmount!);
  }
  if (queryParams.value.maxAmount !== undefined) {
    list = list.filter(p => p.amount <= queryParams.value.maxAmount!);
  }

  projects.value = list;
}

function handleQuery() {
  loadProjects();
}

function resetQuery() {
  queryParams.value = {
    name: '',
    code: '',
    customerUnit: undefined,
    province: undefined,
    salesDept: undefined,
    deliveryDept: undefined,
    businessType: undefined,
    deliveryType: undefined,
    currentPhase: undefined,
    minAmount: undefined,
    maxAmount: undefined
  };
  loadProjects();
}

const selectedPhases = ref<Record<number, string>>({});

function getSelectedPhase(record: any): string {
  if (!selectedPhases.value[record.id]) {
    selectedPhases.value[record.id] = record.currentPhase;
  }
  return selectedPhases.value[record.id] || record.currentPhase || '';
}

function getSelectedStepIndex(record: any): number {
  const phase = getSelectedPhase(record);
  return DICTIONARY.phases.indexOf(phase);
}

function handleStepChange(record: any, index: number) {
  selectedPhases.value[record.id] = DICTIONARY.phases[index] || '';
}

function selectAndManage(project: any) {
  setCurrentProjectId(project.id);
  message.success(`已选定项目：【${project.name}】，即将前往里程碑管理`);
  router.push('/project-plan/milestones');
}

function goToPhase(project: any) {
  setCurrentProjectId(project.id);
  const mapping: Record<string, string> = {
    '立项': '/project-manage/project-approval',
    '售前': '/project-manage/pre-sales',
    '投标': '/project-manage/bidding',
    '项目交接': '/project-manage/handover',
    '需求调研': '/project-manage/survey',
    '预算上报': '/project-manage/budget',
    '项目实施': '/project-manage/implementation'
  };
  const url = mapping[project.currentPhase];
  if (url) {
    router.push({
      path: url,
      query: {
        projectId: String(project.id),
      }
    });
  } else {
    message.info(`结项无特定演示页面`);
  }
}

onMounted(() => {
  loadProjects();
});
</script>

<style scoped>
.mb-4 {
  margin-bottom: 1rem;
}
.my-4 {
  margin-top: 1rem;
  margin-bottom: 1rem;
}
.mt-4 {
  margin-top: 1rem;
}
.mt-6 {
  margin-top: 1.5rem;
}
.p-3 {
  padding: 0.75rem;
}
.mb-3 {
  margin-bottom: 0.75rem;
}
.font-bold {
  font-weight: 700;
}
.text-secondary {
  color: var(--ant-color-text-description);
}
.expanded-panel {
  background: var(--ant-color-bg-container);
  border: 1px solid var(--ant-color-border-secondary);
  border-radius: 8px;
}
.phase-link {
  padding: 0;
}
</style>
