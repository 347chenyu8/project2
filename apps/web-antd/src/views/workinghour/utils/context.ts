import { computed, ref } from 'vue';

import {
  getProjectApprovalSimpleList,
  type WorkinghourApprovalApi,
} from '#/api/workinghour/approval';

const getStoredProjectId = (): null | number => {
  const val = localStorage.getItem('wh_current_project_id');
  if (val) {
    const id = Number(val);
    if (!Number.isNaN(id)) return id;
  }
  return null;
};

export const currentProjectId = ref<null | number>(getStoredProjectId());
const refreshKey = ref(0);
export const currentProjectList =
  ref<WorkinghourApprovalApi.ProjectApproval[]>([]);

export function triggerContextRefresh() {
  refreshKey.value += 1;
}

export async function loadCurrentProjectList() {
  currentProjectList.value = await getProjectApprovalSimpleList();
  triggerContextRefresh();
  return currentProjectList.value;
}

export const currentProject =
  computed<null | WorkinghourApprovalApi.ProjectApproval>(() => {
  // Depend on refreshKey to trigger recomputation
  if (refreshKey.value < 0) return null;
  if (currentProjectId.value === null) return null;
  const list = currentProjectList.value;
  return list.find(p => p.id === currentProjectId.value) || null;
});

export function setCurrentProjectId(id: null | number) {
  currentProjectId.value = id;
  if (id === null) {
    localStorage.removeItem('wh_current_project_id');
  } else {
    localStorage.setItem('wh_current_project_id', String(id));
  }
}
