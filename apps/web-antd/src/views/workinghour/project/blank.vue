<template>
  <div class="p-4">
    <a-card class="phase-shell">
      <div class="phase-hero">
        <div>
          <div class="phase-kicker">项目阶段原型页</div>
          <h2 class="phase-title">{{ title }}</h2>
          <a-typography-paragraph type="secondary" class="phase-copy">
            页面建设中，当前先保留阶段说明与流程推进按钮，用于整条项目主流程演示。
          </a-typography-paragraph>
          <a-typography-paragraph type="secondary" class="phase-copy">
            正式开发阶段复用框架自带工作流能力。
          </a-typography-paragraph>
        </div>
        <div class="phase-badge">{{ currentProject?.currentPhase || title }}</div>
      </div>

      <a-descriptions bordered :column="2" class="mb-4">
        <a-descriptions-item label="当前项目">{{ currentProject?.name || '未选择项目' }}</a-descriptions-item>
        <a-descriptions-item label="项目编号">{{ currentProject?.code || '-' }}</a-descriptions-item>
        <a-descriptions-item label="当前阶段">{{ currentProject?.currentPhase || '-' }}</a-descriptions-item>
        <a-descriptions-item label="下一阶段">{{ nextPhase || '结项' }}</a-descriptions-item>
      </a-descriptions>

      <a-steps :current="currentStepIndex" size="small" class="mb-4">
        <a-step v-for="item in phases" :key="item" :title="item" />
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
  Card as ACard,
  Button as AButton,
  TypographyParagraph as ATypographyParagraph,
  Descriptions as ADescriptions,
  DescriptionsItem as ADescriptionsItem,
  Steps as ASteps,
  Step as AStep,
  message,
} from 'ant-design-vue';
import { currentProject, currentProjectId, setCurrentProjectId, triggerContextRefresh } from '../utils/context';
import { DICTIONARY, projectService } from '../mockData';

const route = useRoute();
const router = useRouter();
const phases = DICTIONARY.phases;

const phase = computed(() => {
  const path = route.path;
  if (path.includes('pre-sales') || route.query.phase === 'presales') return 'presales';
  if (path.includes('bidding') || route.query.phase === 'bidding') return 'bidding';
  if (path.includes('handover') || route.query.phase === 'handover') return 'handover';
  if (path.includes('survey') || route.query.phase === 'survey') return 'survey';
  if (path.includes('budget') || route.query.phase === 'budget') return 'budget';
  if (path.includes('implementation') || route.query.phase === 'implementation') return 'implementation';
  return '';
});

const title = computed(() => {
  switch (phase.value) {
    case 'presales': return '售前';
    case 'bidding': return '投标';
    case 'handover': return '项目交接';
    case 'survey': return '需求调研';
    case 'budget': return '预算上报';
    case 'implementation': return '项目实施';
    default: return '业务阶段';
  }
});

const currentStepIndex = computed(() => DICTIONARY.phases.indexOf(currentProject.value?.currentPhase || ''));
const nextPhase = computed(() => {
  if (currentStepIndex.value === -1 || currentStepIndex.value >= DICTIONARY.phases.length - 1) {
    return '';
  }
  return DICTIONARY.phases[currentStepIndex.value + 1]!;
});
const canAdvance = computed(() => {
  return Boolean(currentProject.value && nextPhase.value && currentProject.value.currentPhase === title.value);
});

function ensureProjectContext() {
  const projectId = Number(route.query.projectId);
  if (!currentProjectId.value && !Number.isNaN(projectId)) {
    setCurrentProjectId(projectId);
  }
}

function goBack() {
  router.back();
}

function advancePhase() {
  if (!currentProject.value) {
    message.warning('请先从我的项目进入对应项目');
    return;
  }
  const updated = projectService.advanceProjectPhase(currentProject.value.id);
  if (!updated) {
    message.error('项目不存在');
    return;
  }
  triggerContextRefresh();
  message.success(nextPhase.value ? `项目已推进到${updated.currentPhase}` : '当前项目已到结项阶段');
}

onMounted(() => {
  ensureProjectContext();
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
