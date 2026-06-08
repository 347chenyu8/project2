import { ref, computed } from 'vue';
import { projectService, type Project } from '../mockData';

const getStoredProjectId = (): number | null => {
  const val = localStorage.getItem('wh_current_project_id');
  if (val) {
    const id = Number(val);
    if (!isNaN(id)) return id;
  }
  return null;
};

export const currentProjectId = ref<number | null>(getStoredProjectId());
const refreshKey = ref(0);

export function triggerContextRefresh() {
  refreshKey.value += 1;
}

export const currentProject = computed<Project | null>(() => {
  // Depend on refreshKey to trigger recomputation
  if (refreshKey.value < 0) return null;
  if (currentProjectId.value === null) return null;
  const list = projectService.getProjects();
  return list.find(p => p.id === currentProjectId.value) || null;
});

export function setCurrentProjectId(id: number | null) {
  currentProjectId.value = id;
  if (id === null) {
    localStorage.removeItem('wh_current_project_id');
  } else {
    localStorage.setItem('wh_current_project_id', String(id));
  }
}
