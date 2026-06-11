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
          <h3 class="font-bold text-base m-0">工时任务类型</h3>
          <a-button type="primary" style="background-color: #52c41a; border-color: #52c41a;" @click="handleAdd">
            新增任务类型
          </a-button>
        </div>
      </a-card>

      <!-- 类型列表 -->
      <a-card>
        <a-table
          :columns="columns"
          :data-source="categories"
          :row-key="record => record.id"
          :pagination="false"
        >
          <template #bodyCell="{ column, record, index }">
            <template v-if="column.key === 'index'">
              <span>{{ index + 1 }}</span>
            </template>
            <template v-else-if="column.key === 'action'">
              <a-space>
                <a-button type="link" size="small" @click="handleEdit(record)">编辑</a-button>
                <a-popconfirm
                  title="确定要删除该类型吗？"
                  ok-text="确认"
                  cancel-text="取消"
                  @confirm="handleDelete(record.id)"
                >
                  <a-button type="link" size="small" style="color: #ff4d4f;">删除</a-button>
                </a-popconfirm>
              </a-space>
            </template>
          </template>
        </a-table>
      </a-card>
    </div>

    <!-- 类型编辑弹窗 -->
    <a-modal
      v-model:visible="modalVisible"
      :title="modalTitle"
      @ok="handleSave"
      @cancel="modalVisible = false"
    >
      <a-form layout="vertical" :model="formModel">
        <a-form-item label="类型名称" required>
          <a-input v-model:value="formModel.name" placeholder="请输入类型名称（例如：前端开发）" />
        </a-form-item>
        <a-form-item label="类型说明" required>
          <a-textarea v-model:value="formModel.description" placeholder="请输入类型的工作边界或规范说明说明..." :rows="3" />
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
  Textarea as ATextarea,
  Popconfirm as APopconfirm,
  message
} from 'ant-design-vue';
import {
  deleteTaskCategory,
  getTaskCategoryList,
  saveTaskCategory,
  type WorkinghourCategoryApi,
} from '#/api/workinghour/category';

import {
  currentProject,
  currentProjectId,
  currentProjectList,
  loadCurrentProjectList,
  setCurrentProjectId,
} from '../utils/context';

const router = useRouter();

const tempProjectId = ref<number | undefined>(undefined);
const switchingProjectId = ref<number | undefined>(undefined);
const projectList = currentProjectList;

const categories = ref<WorkinghourCategoryApi.TaskCategory[]>([]);

const columns = [
  { title: '序号', key: 'index', width: 70 },
  { title: '类型名称', dataIndex: 'name', key: 'name', width: 200 },
  { title: '类型说明', dataIndex: 'description', key: 'description' },
  { title: '操作', key: 'action', width: 150 }
];

const modalVisible = ref(false);
const modalTitle = ref('新增任务类型');
const formModel = ref<WorkinghourCategoryApi.TaskCategory>({
  id: undefined,
  projectId: 0,
  name: '',
  description: ''
});

async function loadProjects() {
  await loadCurrentProjectList();
  if (currentProjectId.value) {
    switchingProjectId.value = currentProjectId.value;
  }
}

async function loadCategories() {
  if (!currentProjectId.value) {
    categories.value = [];
    return;
  }
  categories.value = await getTaskCategoryList(currentProjectId.value);
}

async function confirmProject() {
  if (tempProjectId.value) {
    setCurrentProjectId(tempProjectId.value);
    switchingProjectId.value = tempProjectId.value;
    message.success('任务类型管理载入成功');
    await loadCategories();
  } else {
    message.warning('请选择一个项目');
  }
}

async function switchProject(val: any) {
  setCurrentProjectId(val);
  message.success('已切换项目上下文');
  await loadCategories();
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
  modalTitle.value = '新增任务类型';
  formModel.value = {
    id: undefined,
    projectId: currentProjectId.value || 0,
    name: '',
    description: ''
  };
  modalVisible.value = true;
}

function handleEdit(record: any) {
  modalTitle.value = '编辑任务类型';
  formModel.value = JSON.parse(JSON.stringify(record));
  modalVisible.value = true;
}

async function handleSave() {
  if (!formModel.value.name || !formModel.value.description) {
    message.warning('请填写类型名称和说明');
    return;
  }
  if (!currentProjectId.value) {
    message.warning('请先选择项目');
    return;
  }
  formModel.value.projectId = currentProjectId.value;
  await saveTaskCategory(formModel.value);
  message.success('保存任务类型成功');
  modalVisible.value = false;
  await loadCategories();
}

async function handleDelete(id: number) {
  await deleteTaskCategory(id);
  message.success('删除任务类型成功');
  await loadCategories();
}

onMounted(() => {
  loadProjects();
  loadCategories();
});

watch(currentProjectId, () => {
  loadProjects();
  loadCategories();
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
