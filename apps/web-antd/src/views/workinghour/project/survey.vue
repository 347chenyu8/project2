<template>
  <Page :header="false">
    <div class="mx-auto max-w-5xl px-4 py-10">
      <div class="mb-8 flex items-center justify-between">
        <div class="flex items-center gap-4">
          <a-button shape="circle" @click="goBack" class="flex items-center justify-center border-none shadow-none bg-gray-100 dark:bg-zinc-800">
            <i class="lucide-chevron-left w-5 h-5"></i>
          </a-button>
          <div>
            <h1 class="text-2xl font-bold text-gray-900 dark:text-white">需求调研阶段</h1>
            <p class="text-sm text-gray-500">当前项目：{{ currentProject?.name || '未选定项目' }}</p>
          </div>
        </div>
        <div class="flex gap-3">
          <a-button @click="goBack" class="rounded-lg">返回</a-button>
          <a-button type="primary" :disabled="!canAdvance" @click="advancePhase" class="rounded-lg px-6 shadow-md shadow-blue-500/20">
            {{ nextPhase ? `推进到 ${nextPhase}` : '流程结项' }}
          </a-button>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div class="md:col-span-2 flex flex-col gap-6">
          <a-card :bordered="false" class="shadow-xl rounded-2xl dark:bg-zinc-900/50 backdrop-blur-sm border border-white/10 dark:border-zinc-800">
             <div class="p-4">
                <div class="flex items-center gap-2 mb-8">
                   <div class="w-1.5 h-4 bg-blue-500 rounded-full"></div>
                   <h3 class="text-base font-bold text-gray-800 dark:text-gray-200">阶段推进轨迹</h3>
                </div>
                <a-steps :current="currentStepIndex" size="small" class="custom-steps px-4 py-6">
                  <a-step v-for="item in phases" :key="item.value" :title="item.label" />
                </a-steps>
             </div>
          </a-card>
          <a-card :bordered="false" class="shadow-xl rounded-2xl dark:bg-zinc-900/50 backdrop-blur-sm border border-white/10 dark:border-zinc-800">
             <div class="p-4">
                <div class="flex items-center gap-2 mb-6">
                   <div class="w-1.5 h-4 bg-indigo-500 rounded-full"></div>
                   <h3 class="text-base font-bold text-gray-800 dark:text-gray-200">阶段说明</h3>
                </div>
                <div class="bg-gray-50 dark:bg-zinc-800/50 rounded-xl p-6 text-gray-600 dark:text-gray-400 leading-relaxed">
                   需求调研阶段主要负责深入了解客户痛点、细化业务流程并输出详细的需求分析说明书。
                </div>
             </div>
          </a-card>
        </div>
        <div class="flex flex-col gap-6">
           <a-card :bordered="false" title="当前状态" class="shadow-lg rounded-2xl border-none">
              <div class="flex flex-col items-center py-6">
                 <div class="w-20 h-20 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center mb-4">
                    <i class="lucide-activity w-10 h-10"></i>
                 </div>
                 <div class="text-xl font-black text-gray-900 dark:text-white">{{ currentStageLabel || '-' }}</div>
                 <a-tag color="blue" class="mt-4 rounded-full border-none px-4">执行中</a-tag>
              </div>
           </a-card>
        </div>
      </div>
    </div>
  </Page>
</template>

<script lang="ts" setup>
import { computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Button as AButton, Card as ACard, Step as AStep, Steps as ASteps, Tag as ATag, message } from 'ant-design-vue';
import { Page } from '@vben/common-ui';
import { progressProjectStage } from '#/api/workinghour/approval';
import { PROJECT_STAGE_LIST, getNextProjectStage, getProjectStageIndex, getProjectStageLabel } from './stage';
import { currentProject, currentProjectId, loadCurrentProjectList, setCurrentProjectId } from '../utils/context';

const route = useRoute();
const router = useRouter();
const phases = PROJECT_STAGE_LIST;
const stageValue = 'survey';

const currentStageLabel = computed(() => getProjectStageLabel(currentProject.value?.bizStatus) || '');
const currentStepIndex = computed(() => Math.max(getProjectStageIndex(currentProject.value?.bizStatus), 0));
const nextStage = computed(() => getNextProjectStage(currentProject.value?.bizStatus));
const nextPhase = computed(() => nextStage.value?.label || '');
const canAdvance = computed(() => currentProject.value?.bizStatus === stageValue && Boolean(nextStage.value));

function ensureProjectContext() {
  const projectId = Number(route.query.id);
  if (!currentProjectId.value && !Number.isNaN(projectId)) setCurrentProjectId(projectId);
}

function goBack() { router.back(); }

async function advancePhase() {
  if (!currentProject.value?.id) { message.warning('请先选定项目'); return; }
  try {
    await progressProjectStage(currentProject.value.id);
    await loadCurrentProjectList();
    message.success('阶段推进成功');
  } catch { message.error('推进失败'); }
}

onMounted(async () => {
  ensureProjectContext();
  await loadCurrentProjectList();
});
</script>

<style scoped src="../styles/project-stage.css"></style>
