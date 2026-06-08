<template>
  <div class="p-4">
    <!-- Tab 切换 -->
    <a-tabs v-model:activeKey="activeTabKey">
      <!-- Tab 1: 激励规则配置 -->
      <a-tab-pane key="rules" tab="项目激励标准配置">
        <a-card class="mb-4" size="small">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span class="text-secondary">为每个项目单独核定售前/实施阶段的激励总额度及单工时标准</span>
            <a-button type="primary" style="background-color: #52c41a; border-color: #52c41a;" @click="handleCreateRule">
              新增配置规则
            </a-button>
          </div>
        </a-card>

        <a-card>
          <a-table :columns="ruleColumns" :data-source="rules" :row-key="record => record.projectId" :pagination="false">
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'preSalesHourRate'">
                <span>{{ record.preSalesHourRate }} 元 / 小时</span>
              </template>
              <template v-else-if="column.key === 'implHourRate'">
                <span>{{ record.implHourRate }} 元 / 小时</span>
              </template>
              <template v-else-if="column.key === 'preSalesPool'">
                <span class="font-bold">{{ record.preSalesPool }} 元</span>
              </template>
              <template v-else-if="column.key === 'implPool'">
                <span class="font-bold">{{ record.implPool }} 元</span>
              </template>
              <template v-else-if="column.key === 'status'">
                <a-tag :color="record.status === '生效' ? 'green' : 'default'">{{ record.status }}</a-tag>
              </template>
              <template v-else-if="column.key === 'action'">
                <a-button type="link" size="small" @click="handleEditRule(record)">修改配置</a-button>
              </template>
            </template>
          </a-table>
        </a-card>
      </a-tab-pane>

      <!-- Tab 2: 激励发放管理 -->
      <a-tab-pane key="payouts" tab="激励发放操作中心">
        <a-card class="mb-4" size="small">
          <a-form layout="inline" :model="queryParams">
            <a-form-item label="项目名称">
              <a-select v-model:value="queryParams.projectId" style="width: 200px" placeholder="全部" allow-clear>
                <a-select-option v-for="item in projectList" :key="item.id" :value="item.id">
                  {{ item.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
            <a-form-item>
              <a-space>
                <a-button type="primary" @click="handleQuery">查询</a-button>
                <a-button @click="resetQuery">重置</a-button>
              </a-space>
            </a-form-item>
          </a-form>
        </a-card>

        <a-card title="工时结算发放流水日志">
          <a-table :columns="logColumns" :data-source="logs" :row-key="record => record.id">
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'amount'">
                <span class="font-bold text-warning" style="color: #fa8c16;">{{ record.amount }} 元</span>
              </template>
              <template v-else-if="column.key === 'status'">
                <a-tag :color="record.status === '已发放' ? 'green' : 'orange'">{{ record.status }}</a-tag>
              </template>
              <template v-else-if="column.key === 'action'">
                <a-space v-if="record.status === '待发放'">
                  <a-popconfirm
                    title="确认对该成员发放预估激励款吗？"
                    ok-text="确认发放"
                    cancel-text="取消"
                    @confirm="grantPayout(record.id)"
                  >
                    <a-button type="primary" size="small">发放激励</a-button>
                  </a-popconfirm>
                </a-space>
                <span v-else class="text-secondary text-xs">发放完成</span>
              </template>
            </template>
          </a-table>
        </a-card>
      </a-tab-pane>
    </a-tabs>

    <!-- 配置规则弹窗 -->
    <a-modal
      v-model:visible="ruleModalVisible"
      :title="ruleModalTitle"
      @ok="handleSaveRule"
      @cancel="ruleModalVisible = false"
    >
      <a-form layout="vertical" :model="ruleFormModel">
        <a-form-item label="项目选择" required>
          <a-select v-model:value="ruleFormModel.projectId" placeholder="选择项目" :disabled="isEditRule">
            <a-select-option v-for="item in projectList" :key="item.id" :value="item.id">
              {{ item.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="售前部门" required>
              <a-select v-model:value="ruleFormModel.salesDept" placeholder="选择">
                <a-select-option v-for="item in DICTIONARY.departments.slice(0, 2)" :key="item" :value="item">
                  {{ item }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="实施部门" required>
              <a-select v-model:value="ruleFormModel.deliveryDept" placeholder="选择">
                <a-select-option v-for="item in DICTIONARY.departments.slice(2, 4)" :key="item" :value="item">
                  {{ item }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="售前激励单工时 (元/h)" required>
              <a-input-number v-model:value="ruleFormModel.preSalesHourRate" style="width: 100%" :min="0" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="实施激励单工时 (元/h)" required>
              <a-input-number v-model:value="ruleFormModel.implHourRate" style="width: 100%" :min="0" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="售前阶段总池限额 (元)" required>
              <a-input-number v-model:value="ruleFormModel.preSalesPool" style="width: 100%" :min="0" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="实施开发总池限额 (元)" required>
              <a-input-number v-model:value="ruleFormModel.implPool" style="width: 100%" :min="0" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="生效状态">
          <a-radio-group v-model:value="ruleFormModel.status">
            <a-radio value="生效">生效</a-radio>
            <a-radio value="失效">失效</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="备注说明">
          <a-textarea v-model:value="ruleFormModel.remark" placeholder="备注标准核定来源..." :rows="2" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import {
  Card as ACard,
  Tabs as ATabs,
  TabPane as ATabPane,
  Table as ATable,
  Tag as ATag,
  Button as AButton,
  Form as AForm,
  FormItem as AFormItem,
  Select as ASelect,
  SelectOption as ASelectOption,
  Space as ASpace,
  Popconfirm as APopconfirm,
  Modal as AModal,
  Row as ARow,
  Col as ACol,
  InputNumber as AInputNumber,
  RadioGroup as ARadioGroup,
  Radio as ARadio,
  Textarea as ATextarea,
  message
} from 'ant-design-vue';
import { projectService, incentiveService, DICTIONARY, type IncentiveRule, type IncentiveLog } from '../mockData';

const activeTabKey = ref('rules');

const queryParams = ref({
  projectId: undefined
});

const rules = ref<IncentiveRule[]>([]);
const logs = ref<IncentiveLog[]>([]);
const projectList = ref<any[]>([]);

const ruleColumns = [
  { title: '关联项目', dataIndex: 'projectName', key: 'projectName' },
  { title: '售前部门', dataIndex: 'salesDept', key: 'salesDept', width: 110 },
  { title: '交付开发部门', dataIndex: 'deliveryDept', key: 'deliveryDept', width: 120 },
  { title: '售前单工时标准', dataIndex: 'preSalesHourRate', key: 'preSalesHourRate', width: 140 },
  { title: '实施单工时标准', dataIndex: 'implHourRate', key: 'implHourRate', width: 140 },
  { title: '售前激励池限额', dataIndex: 'preSalesPool', key: 'preSalesPool', width: 130 },
  { title: '实施激励池限额', dataIndex: 'implPool', key: 'implPool', width: 130 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 90 },
  { title: '操作', key: 'action', width: 110 }
];

const logColumns = [
  { title: '结算发放批次号', dataIndex: 'batchNo', key: 'batchNo', width: 150 },
  { title: '所属项目', dataIndex: 'projectName', key: 'projectName' },
  { title: '发放对象', dataIndex: 'targetUser', key: 'targetUser', width: 100 },
  { title: '实发激励金额', dataIndex: 'amount', key: 'amount', width: 130 },
  { title: '当前状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '发放时间', dataIndex: 'opTime', key: 'opTime', width: 160 },
  { title: '经办人', dataIndex: 'operator', key: 'operator', width: 100 },
  { title: '备注', dataIndex: 'remark', key: 'remark' },
  { title: '操作', key: 'action', width: 120 }
];

// 配置规则弹窗
const ruleModalVisible = ref(false);
const ruleModalTitle = ref('新增项目配置规则');
const isEditRule = ref(false);
const ruleFormModel = ref<IncentiveRule>({
  projectId: 0,
  projectName: '',
  salesDept: '销售一部',
  deliveryDept: '交付一部',
  preSalesHourRate: 150,
  implHourRate: 120,
  preSalesPool: 20000,
  implPool: 80000,
  status: '生效',
  remark: ''
});

function loadData() {
  projectList.value = projectService.getProjects();
  rules.value = incentiveService.getRules();

  let logList = incentiveService.getLogs();
  if (queryParams.value.projectId) {
    logList = logList.filter(l => l.projectId === queryParams.value.projectId);
  }
  logs.value = logList;
}

function handleQuery() {
  loadData();
}

function resetQuery() {
  queryParams.value = {
    projectId: undefined
  };
  loadData();
}

function handleCreateRule() {
  isEditRule.value = false;
  ruleModalTitle.value = '新增项目配置规则';
  ruleFormModel.value = {
    projectId: projectList.value[0]?.id || 1,
    projectName: projectList.value[0]?.name || '',
    salesDept: '销售一部',
    deliveryDept: '交付一部',
    preSalesHourRate: 120,
    implHourRate: 100,
    preSalesPool: 10000,
    implPool: 50000,
    status: '生效',
    remark: ''
  };
  ruleModalVisible.value = true;
}

function handleEditRule(record: any) {
  isEditRule.value = true;
  ruleModalTitle.value = '修改项目配置标准';
  ruleFormModel.value = JSON.parse(JSON.stringify(record));
  ruleModalVisible.value = true;
}

function handleSaveRule() {
  const p = projectList.value.find(item => item.id === ruleFormModel.value.projectId);
  if (p) {
    ruleFormModel.value.projectName = p.name;
  }
  incentiveService.saveRule(ruleFormModel.value);
  message.success('激励发放规则标准配置保存成功！');
  ruleModalVisible.value = false;
  loadData();
}

function grantPayout(id: number) {
  // 模拟操作人是系统管理员/财务赵六
  incentiveService.grantIncentive(id, '财务代表赵六');
  message.success('激励金额成功发放，账单流水已归档更新！');
  loadData();
}

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.mb-4 {
  margin-bottom: 1rem;
}
.font-bold {
  font-weight: 700;
}
.text-xs {
  font-size: 0.75rem;
}
.text-secondary {
  color: rgba(0, 0, 0, 0.45);
}
</style>
