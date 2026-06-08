<template>
  <div class="p-4">
    <!-- 未选择项目时的拦截 -->
    <div v-if="!currentProjectId" class="p-4">
      <a-card class="text-center" style="margin-top: 100px; padding: 40px 0;">
        <a-result
          status="warning"
          title="请先选择一个项目进行管理"
          sub-title="项目主计划管理需要在具体的项目上下文中进行，请先选择一个项目。"
        >
          <template #extra>
            <a-space>
              <a-select v-model:value="tempProjectId" style="width: 300px" placeholder="请选择要管理的项目">
                <a-select-option v-for="item in projectList" :key="item.id" :value="item.id">
                  {{ item.name }}
                </a-select-option>
              </a-select>
              <a-button type="primary" @click="confirmProject">确定</a-button>
              <a-button @click="goToMyProjects">前往我的项目</a-button>
            </a-space>
          </template>
        </a-result>
      </a-card>
    </div>

    <!-- 正常页面内容 -->
    <div v-else>
      <!-- 项目信息条 -->
      <a-card class="mb-4 current-project-card" size="small">
        <div class="flex justify-between items-center" style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <span class="text-secondary">当前管理项目：</span>
            <span class="font-bold text-lg text-primary">{{ currentProject?.name }}</span>
            <a-tag color="blue" class="ml-2">{{ currentProject?.code }}</a-tag>
          </div>
          <div>
            <a-space>
              <a-select v-model:value="switchingProjectId" style="width: 250px" placeholder="切换项目" size="small" @change="switchProject">
                <a-select-option v-for="item in projectList" :key="item.id" :value="item.id">
                  {{ item.name }}
                </a-select-option>
              </a-select>
              <a-button size="small" @click="clearContext">清除当前选定</a-button>
            </a-space>
          </div>
        </div>
      </a-card>

      <!-- 操作栏 -->
      <a-card class="mb-4" size="small">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <h3 class="font-bold text-base m-0">项目成员管理</h3>
          <a-space>
            <a-button type="primary" @click="handleRefreshHours">刷新累计工时</a-button>
            <a-button type="primary" style="background-color: #52c41a; border-color: #52c41a;" @click="handleAdd">
              新增项目成员
            </a-button>
          </a-space>
        </div>
      </a-card>

      <!-- 成员列表 -->
      <a-card>
        <a-table
          :columns="columns"
          :data-source="members"
          :row-key="record => record.id"
          :pagination="false"
        >
          <template #bodyCell="{ column, record, index }">
            <template v-if="column.key === 'index'">
              <span>{{ index + 1 }}</span>
            </template>
            <template v-else-if="column.key === 'hours'">
              <span class="font-bold" style="color: #1890ff;">{{ record.hours }} 小时</span>
            </template>
            <template v-else-if="column.key === 'action'">
              <a-space>
                <a-button type="link" size="small" @click="handleEdit(record)">编辑</a-button>
                <a-popconfirm
                  title="确定要移除该成员吗？"
                  ok-text="确定"
                  cancel-text="取消"
                  @confirm="handleDelete(record.id)"
                >
                  <a-button type="link" size="small" style="color: #ff4d4f;">移除</a-button>
                </a-popconfirm>
              </a-space>
            </template>
          </template>
        </a-table>
      </a-card>
    </div>

    <!-- 成员编辑弹窗 -->
    <a-modal
      v-model:visible="modalVisible"
      :title="modalTitle"
      @ok="handleSave"
      @cancel="modalVisible = false"
    >
      <a-form layout="vertical" :model="formModel">
        <a-form-item label="成员姓名" required>
          <a-input v-model:value="formModel.name" placeholder="请输入成员姓名" />
        </a-form-item>
        <a-form-item label="项目岗位" required>
          <a-select v-model:value="formModel.role" placeholder="选择岗位">
            <a-select-option v-for="role in DICTIONARY.roles" :key="role" :value="role">
              {{ role }}
            </a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import {
  Card as ACard,
  Result as AResult,
  Select as ASelect,
  SelectOption as ASelectOption,
  Button as AButton,
  Space as ASpace,
  Tag as ATag,
  Table as ATable,
  Modal as AModal,
  Form as AForm,
  FormItem as AFormItem,
  Input as AInput,
  Popconfirm as APopconfirm,
  message
} from 'ant-design-vue';
import { currentProjectId, currentProject, setCurrentProjectId } from '../utils/context';
import { projectService, memberService, DICTIONARY, type Member } from '../mockData';

const router = useRouter();

const tempProjectId = ref<number | undefined>(undefined);
const switchingProjectId = ref<number | undefined>(undefined);
const projectList = ref<any[]>([]);

const members = ref<Member[]>([]);

const columns = [
  { title: '序号', key: 'index', width: 70 },
  { title: '姓名', dataIndex: 'name', key: 'name' },
  { title: '项目岗位', dataIndex: 'role', key: 'role' },
  { title: '累计已确认最终工时', dataIndex: 'hours', key: 'hours' },
  { title: '操作', key: 'action', width: 150 }
];

const modalVisible = ref(false);
const modalTitle = ref('新增项目成员');
const formModel = ref<Member>({
  id: 0,
  projectId: 0,
  name: '',
  role: '',
  hours: 0
});

function loadProjects() {
  projectList.value = projectService.getProjects();
  if (currentProjectId.value) {
    switchingProjectId.value = currentProjectId.value;
  }
}

function loadMembers() {
  if (currentProjectId.value) {
    members.value = memberService.getMembers(currentProjectId.value);
  }
}

function confirmProject() {
  if (tempProjectId.value) {
    setCurrentProjectId(tempProjectId.value);
    switchingProjectId.value = tempProjectId.value;
    message.success('项目成员载入成功');
    loadMembers();
  } else {
    message.warning('请选择一个项目');
  }
}

function switchProject(val: any) {
  setCurrentProjectId(val);
  message.success('已切换项目上下文');
  loadMembers();
}

function clearContext() {
  setCurrentProjectId(null);
  tempProjectId.value = undefined;
  message.info('已清除选定项目');
}

function goToMyProjects() {
  router.push('/project-manage/my-project');
}

function handleAdd() {
  modalTitle.value = '新增项目成员';
  formModel.value = {
    id: 0,
    projectId: currentProjectId.value!,
    name: '',
    role: DICTIONARY.roles[2]!,
    hours: 0
  };
  modalVisible.value = true;
}

function handleEdit(record: any) {
  modalTitle.value = '编辑项目成员';
  formModel.value = JSON.parse(JSON.stringify(record));
  modalVisible.value = true;
}

function handleSave() {
  if (!formModel.value.name || !formModel.value.role) {
    message.warning('请填写姓名和岗位');
    return;
  }
  memberService.saveMember(formModel.value);
  message.success('保存成员信息成功');
  modalVisible.value = false;
  loadMembers();
}

function handleDelete(id: number) {
  memberService.deleteMember(id);
  message.success('移除项目成员成功');
  loadMembers();
}

function handleRefreshHours() {
  if (currentProjectId.value) {
    memberService.refreshCumulativeHours(currentProjectId.value);
    message.success('已根据完成的工时任务，自动刷新汇总了所有成员累计工时。');
    loadMembers();
  }
}

onMounted(() => {
  loadProjects();
  if (currentProjectId.value) {
    loadMembers();
  }
});

watch(currentProjectId, () => {
  loadProjects();
  loadMembers();
});
</script>

<style scoped>
.mb-4 {
  margin-bottom: 1rem;
}
.ml-2 {
  margin-left: 0.5rem;
}
.m-0 {
  margin: 0;
}
.font-bold {
  font-weight: 700;
}
.text-lg {
  font-size: 1.125rem;
}
.text-secondary {
  color: var(--ant-color-text-description);
}
.current-project-card {
  background: var(--ant-color-fill-quaternary);
}
</style>
