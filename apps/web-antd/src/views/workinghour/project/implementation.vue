<template>
  <div class="p-4">
    <a-card class="phase-shell">
      <div class="phase-hero">
        <div>
          <div class="phase-kicker">项目阶段页</div>
          <h2 class="phase-title">项目实施</h2>
          <a-typography-paragraph type="secondary" class="phase-copy">
            当前页面用于承接项目实施阶段的项目上下文，并提供阶段推进入口。
          </a-typography-paragraph>
        </div>
        <div class="phase-badge">{{ currentStageLabel || '项目实施' }}</div>
      </div>

      <a-descriptions bordered :column="2" class="mb-4">
        <a-descriptions-item label="当前项目">{{ currentProject?.name || '未选择项目' }}</a-descriptions-item>
        <a-descriptions-item label="项目编号">{{ currentProject?.code || '-' }}</a-descriptions-item>
        <a-descriptions-item label="当前阶段">{{ currentStageLabel || '-' }}</a-descriptions-item>
        <a-descriptions-item label="下一阶段">{{ nextPhase || '结项' }}</a-descriptions-item>
      </a-descriptions>

      <a-steps :current="currentStepIndex" size="small" class="mb-4">
        <a-step v-for="item in phases" :key="item.value" :title="item.label" />
      </a-steps>

      <div class="phase-actions">
        <a-button @click="goBack">返回</a-button>
        <a-button type="primary" :disabled="!canAdvance" @click="advancePhase">
          {{ nextPhase ? `推进到${nextPhase}` : '已到结项' }}
        </a-button>
      </div>
    </a-card>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import {
  Button as AButton,
  Card as ACard,
  Descriptions as ADescriptions,
  DescriptionsItem as ADescriptionsItem,
  Step as AStep,
  Steps as ASteps,
  TypographyParagraph as ATypographyParagraph,
  message,
} from 'ant-design-vue';

import { progressProjectStage } from '#/api/workinghour/approval';

import type { ProjectStageValue } from './stage';

import {
  PROJECT_STAGE_LIST,
  getNextProjectStage,
  getProjectStageIndex,
  getProjectStageLabel,
} from './stage';
import {
  currentProject,
  currentProjectId,
  loadCurrentProjectList,
  setCurrentProjectId,
} from '../utils/context';

const route = useRoute();
const router = useRouter();
const phases = PROJECT_STAGE_LIST;
const stageValue: ProjectStageValue = 'implementation';

const currentStageLabel = computed(
  () => getProjectStageLabel(currentProject.value?.bizStatus) || '',
);
const currentStepIndex = computed(() =>
  Math.max(getProjectStageIndex(currentProject.value?.bizStatus), 0),
);
const nextStage = computed(() => getNextProjectStage(currentProject.value?.bizStatus));
const nextPhase = computed(() => nextStage.value?.label || '');
const canAdvance = computed(
  () => currentProject.value?.bizStatus === stageValue && Boolean(nextStage.value),
);

function ensureProjectContext() {
  const projectId = Number(route.query.projectId);
  if (!currentProjectId.value && !Number.isNaN(projectId)) {
    setCurrentProjectId(projectId);
  }
}

function goBack() {
  router.back();
}

async function advancePhase() {
  if (!currentProject.value?.id) {
    message.warning('请先从我的项目进入对应项目');
    return;
  }
  const nextLabel = nextStage.value?.label || '结项';
  await progressProjectStage(currentProject.value.id);
  await loadCurrentProjectList();
  message.success(`项目已推进到${nextLabel}`);
}

onMounted(async () => {
  ensureProjectContext();
  await loadCurrentProjectList();
});
</script>

<style scoped>
.mb-4 {
  margin-bottom: 1rem;
}
.phase-shell {
  border-radius: 16px;
}
.phase-hero {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-start;
  margin-bottom: 20px;
}
.phase-kicker {
  color: var(--ant-color-primary);
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  margin-bottom: 8px;
}
.phase-title {
  font-size: 28px;
  font-weight: 700;
  margin: 0 0 12px;
}
.phase-copy {
  margin-bottom: 8px;
  font-size: 14px;
}
.phase-badge {
  min-width: 120px;
  text-align: center;
  padding: 12px 16px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ant-color-primary) 12%, var(--ant-color-bg-container));
  color: var(--ant-color-primary);
  font-weight: 700;
}
.phase-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
