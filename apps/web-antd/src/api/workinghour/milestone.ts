import { requestClient } from '#/api/request';

export namespace WorkinghourMilestoneApi {
  export interface Milestone {
    id?: number;
    projectId: number;
    name: string;
    startDate: string;
    endDate: string;
    workdays?: number;
    paymentPercent?: number;
    isPaymentNode?: boolean;
    status: string;
    remark?: string;
  }
}

export function getMilestoneList(projectId: number) {
  return requestClient.get<WorkinghourMilestoneApi.Milestone[]>(
    `/workinghour/milestone/list?projectId=${projectId}`,
  );
}

export function createMilestone(data: WorkinghourMilestoneApi.Milestone) {
  return requestClient.post<number>('/workinghour/milestone/create', data);
}

export function updateMilestone(data: WorkinghourMilestoneApi.Milestone) {
  return requestClient.put<boolean>('/workinghour/milestone/update', data);
}

export function saveMilestone(data: WorkinghourMilestoneApi.Milestone) {
  return requestClient.post<number>('/workinghour/milestone/save', data);
}

export function deleteMilestone(id: number) {
  return requestClient.delete<boolean>(`/workinghour/milestone/delete?id=${id}`);
}

export function exportMilestones(projectId: number) {
  return requestClient.get<WorkinghourMilestoneApi.Milestone[]>(
    `/workinghour/milestone/export?projectId=${projectId}`,
  );
}

export function importMilestones(projectId: number, items: WorkinghourMilestoneApi.Milestone[]) {
  return requestClient.post<WorkinghourMilestoneApi.Milestone[]>(
    '/workinghour/milestone/import',
    { projectId, items },
  );
}
