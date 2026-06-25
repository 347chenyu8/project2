<template>
  <Page :header="false">
    <div class="mx-auto max-w-7xl px-4 py-8">
      <!-- 1. Selection State -->
      <div v-if="!currentProjectId" class="flex flex-col items-center justify-center min-h-[60vh]">
        <div class="w-full max-w-md">
           <div class="text-center mb-8">
             <div class="w-20 h-20 bg-blue-50 dark:bg-blue-900/20 text-blue-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
               <i class="lucide-tag w-10 h-10"></i>
             </div>
             <h1 class="text-2xl font-black text-gray-900 dark:text-white">配置任务类型</h1>
             <p class="text-gray-500 mt-2">请先选择一个项目以定义其工时核算的业务边界</p>
           </div>
           
           <a-card :bordered="false" class="shadow-xl rounded-2xl p-4">
             <div class="flex flex-col gap-4">
                <a-select
                  v-model:value="tempProjectId"
                  size="large"
                  placeholder="搜索并选择项目..."
                 
                  show-search
                  :filter-option="(input, option) => (option?.label as string).toLowerCase().indexOf(input.toLowerCase()) >= 0"
                  :options="projectList.map(p => ({ value: p.id, label: p.name }))"
                />
                <a-button type="primary" size="large" block @click="confirmProject" class="rounded-xl h-12 font-bold shadow-lg shadow-blue-500/20">
                  确认进入配置
                </a-button>
                <a-button type="link" block @click="goToMyProjects" class="text-gray-400">返回项目列表</a-button>
             </div>
           </a-card>
        </div>
      </div>

      <!-- 2. Management State -->
      <div v-else>
        <!-- Integrated Header -->
        <div class="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div class="flex items-center gap-3 mb-2">
              <span class="px-2 py-0.5 bg-blue-500 text-white text-[10px] font-bold uppercase tracking-wider rounded">Category Settings</span>
              <span class="text-xs font-mono text-gray-400">{{ currentProject?.code }}</span>
            </div>
            <h1 class="text-3xl font-black text-gray-900 dark:text-white">{{ currentProject?.name }}</h1>
            <div class="mt-4 flex items-center gap-4">
               <a-select
                v-model:value="switchingProjectId"
                style="width: 200px"
                placeholder="切换项目"
               
                @change="(v: any) => switchProject(v)"
                :options="projectList.map(p => ({ value: p.id, label: p.name }))"
              />
            </div>
          </div>
          <div class="flex gap-3">
             <a-button type="primary" size="large" @click="handleAdd" class="rounded-xl px-6 shadow-md shadow-blue-500/20 flex items-center gap-2">
               <i class="lucide-plus w-5 h-5"></i>
               <span>新增任务类型</span>
             </a-button>
          </div>
        </div>

        <a-card :bordered="false" class="shadow-sm rounded-2xl overflow-hidden border border-gray-100 dark:border-zinc-800">
          <div class="px-6 py-4 border-b border-gray-50 dark:border-zinc-800 flex justify-between items-center">
             <h3 class="text-base font-bold text-gray-800 dark:text-gray-200">已定义的任务类型</h3>
             <span class="text-xs text-gray-400">项目成员在申报工时时可选这些类型</span>
          </div>
          <a-table
            :columns="columns"
            :data-source="categories"
            :row-key="record => record.id"
            :pagination="false"
            size="middle"
            class="custom-table"
          >
            <template #bodyCell="{ column, record, index }">
              <template v-if="column.key === 'index'">
                <span class="text-xs text-gray-400 font-mono">{{ index + 1 }}</span>
              </template>
              <template v-else-if="column.key === 'name'">
                 <span class="font-bold text-gray-700 dark:text-gray-300">{{ record.name }}</span>
              </template>
              <template v-else-if="column.key === 'action'">
                <a-space>
                  <a-button type="link" size="small" @click="handleEdit(record)" class="text-blue-500 font-medium">编辑</a-button>
                  <a-popconfirm
                    title="确定要删除该任务类型吗？"
                    ok-text="确认"
                    cancel-text="取消"
                    @confirm="handleDelete(record.id)"
                  >
                    <a-button type="link" size="small" danger>删除</a-button>
                  </a-popconfirm>
                </a-space>
              </template>
            </template>
          </a-table>
        </a-card>
      </div>
    </div>

    <!-- Edit Modal -->
    <a-modal
      v-model:open="modalVisible"
      :title="modalTitle"
      @ok="handleSave"
      @cancel="modalVisible = false"
      centered
      class="custom-modal"
    >
      <a-form layout="vertical" :model="formModel" class="mt-4">
        <a-form-item label="类型名称" required>
          <a-input v-model:value="formModel.name" placeholder="请输入类型名称（例如：前端开发、文档编写）" />
        </a-form-item>
        <a-form-item label="类型描述与规范" required>
          <a-textarea v-model:value="formModel.description" placeholder="请输入该类型对应的工作边界、产出要求或执行规范说明..." :rows="4" />
        </a-form-item>
      </a-form>
    </a-modal>
  </Page>
</template>

<script lang="ts" setup>
import type { TableColumnType } from 'ant-design-vue';

import { ref, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import {
  Card as ACard,
  Select as ASelect,
  Button as AButton,
  Space as ASpace,
  Table as ATable,
  Modal as AModal,
  Form as AForm,
  FormItem as AFormItem,
  Input as AInput,
  Textarea as ATextarea,
  Popconfirm as APopconfirm,
  message
} from 'ant-design-vue';

import { Page } from '@vben/common-ui';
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

const tempProjectId = ref<number>();
const switchingProjectId = ref<number>();
const projectList = currentProjectList;

const categories = ref<WorkinghourCategoryApi.TaskCategory[]>([]);

const columns: TableColumnType[] = [
  { title: '#', key: 'index', width: 60 },
  { title: '类型名称', dataIndex: 'name', key: 'name', width: 220 },
  { title: '规范说明', dataIndex: 'description', key: 'description' },
  { title: '操作', key: 'action', width: 150, fixed: 'right' }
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
    await loadCategories();
  } else {
    message.warning('请选择一个项目');
  }
}

async function switchProject(val: any) {
  setCurrentProjectId(val);
  await loadCategories();
}

function goToMyProjects() {
  router.push('/workinghour/project/my');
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
    message.warning('请填写类型名称和描述');
    return;
  }
  if (!currentProjectId.value) {
    message.warning('请先选择项目');
    return;
  }
  formModel.value.projectId = currentProjectId.value;
  await saveTaskCategory(formModel.value);
  message.success('保存成功');
  modalVisible.value = false;
  await loadCategories();
}

async function handleDelete(id: number) {
  await deleteTaskCategory(id);
  message.success('已删除');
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
.custom-table :deep(.ant-table-thead > tr > th) {
  background-color: #f9fafb;
}

:deep(.dark) .custom-table :deep(.ant-table-thead > tr > th) {
  background-color: #18181b;
}

:deep(.ant-card-body) {
  padding: 0;
}
</style>
