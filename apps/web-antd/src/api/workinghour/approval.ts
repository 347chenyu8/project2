import { requestClient } from '#/api/request';

export namespace WorkinghourApprovalApi {
  export interface ProjectApproval {
    id?: number;
    code?: string;
    name: string;
    customerUnit: string;
    province: string;
    salesDept: string;
    deliveryDept: string;
    amount: number;
    applicant: string;
    applyDept: string;
    applyTime?: string;
    bizType: string;
    delType: string;
    opportunityType: string;
    expectedBidTime?: string;
    competitor?: string;
    summary: string;
    status?: number;
    bizStatus?: string;
    processInstanceId?: string;
    createTime?: string;
  }

  export interface ProjectApprovalPageReq {
    pageNo: number;
    pageSize: number;
    code?: string;
    name?: string;
    customerUnit?: string;
    applicant?: string;
    status?: number;
    bizStatus?: string;
  }

  export interface PageResult<T> {
    list: T[];
    total: number;
  }
}

export function getProjectApproval(id: number) {
  return requestClient.get<WorkinghourApprovalApi.ProjectApproval>(
    `/workinghour/project-approval/get?id=${id}`,
  );
}

export function getProjectApprovalPage(
  params: WorkinghourApprovalApi.ProjectApprovalPageReq,
) {
  return requestClient.get<
    WorkinghourApprovalApi.PageResult<WorkinghourApprovalApi.ProjectApproval>
  >('/workinghour/project-approval/page', { params });
}

export function getProjectApprovalSimpleList() {
  return requestClient.get<WorkinghourApprovalApi.ProjectApproval[]>(
    '/workinghour/project-approval/simple-list',
  );
}

export function createProjectApproval(
  data: WorkinghourApprovalApi.ProjectApproval,
) {
  return requestClient.post<number>('/workinghour/project-approval/create', data);
}

export function updateProjectApproval(
  data: WorkinghourApprovalApi.ProjectApproval,
) {
  return requestClient.put<boolean>('/workinghour/project-approval/update', data);
}

export function saveProjectApproval(data: WorkinghourApprovalApi.ProjectApproval) {
  return requestClient.post<number>('/workinghour/project-approval/save', data);
}

export function deleteProjectApproval(id: number) {
  return requestClient.delete<boolean>(
    `/workinghour/project-approval/delete?id=${id}`,
  );
}

export function submitProjectApproval(id: number) {
  return requestClient.post<boolean>(
    `/workinghour/project-approval/submit?id=${id}`,
  );
}

export function getMyProjectPage(
  params: WorkinghourApprovalApi.ProjectApprovalPageReq,
) {
  return requestClient.get<
    WorkinghourApprovalApi.PageResult<WorkinghourApprovalApi.ProjectApproval>
  >('/workinghour/project-approval/my-page', { params });
}

export function progressProjectStage(id: number) {
  return requestClient.post<boolean>(
    `/workinghour/project-approval/progress-stage?id=${id}`,
  );
}
