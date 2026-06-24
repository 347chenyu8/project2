import { requestClient } from '#/api/request';

const TASK_PAGE_SIZE_MAX = 200;

export namespace WorkinghourTaskApi {
  export interface Task {
    id?: number;
    code?: string;
    title: string;
    description?: string;
    deliverables?: string;
    result?: string;
    taskCategoryId?: number;
    publishMethod: string;
    projectId?: number;
    milestoneId?: number;
    priority?: string;
    estimatedHours?: number;
    rating?: string;
    finalHours?: number;
    assigneeId?: number;
    claimantId?: number;
    applicantId?: number;
    ownerId?: number;
    ownerDeptId?: number;
    ownerDeptName?: string;
    applicant?: string;
    applyDept?: string;
    applyDeptId?: number;
    applyTime?: string;
    startTime?: string;
    endTime?: string;
    status?: number;
    processInstanceId?: string;
    createTime?: string;
  }

  export interface TaskPageReq {
    pageNo: number;
    pageSize: number;
    title?: string;
    projectId?: number;
    taskCategoryId?: number;
    publishMethod?: string;
    status?: number;
  }

  export interface PageResult<T> {
    list: T[];
    total: number;
  }

  export interface TaskApproveReq {
    id: number;
    bpmTaskId: string;
    reason?: string;
    signPicUrl?: string;
    estimatedHours?: number;
    result?: string;
    rating?: string;
    nextAssignees?: Record<string, number[]>;
  }
}

/** 创建任务 */
export function createTask(data: WorkinghourTaskApi.Task) {
  return requestClient.post<number>('/workinghour/task/create', data);
}

/** 更新任务 */
export function updateTask(data: WorkinghourTaskApi.Task) {
  return requestClient.put<boolean>('/workinghour/task/update', data);
}

/** 提交任务（发起工作流） */
export function submitTask(id: number) {
  return requestClient.post<boolean>(`/workinghour/task/submit?id=${id}`);
}

/** 删除任务 */
export function deleteTask(id: number) {
  return requestClient.delete<boolean>(`/workinghour/task/delete?id=${id}`);
}

/** 取消任务 */
export function cancelTask(id: number) {
  return requestClient.post<boolean>(`/workinghour/task/cancel?id=${id}`);
}

/** 获取任务详情 */
export function getTask(id: number) {
  return requestClient.get<WorkinghourTaskApi.Task>(
    `/workinghour/task/get?id=${id}`,
  );
}

/** 分页获取任务列表（管理视图） */
export function getTaskPage(params: WorkinghourTaskApi.TaskPageReq) {
  const normalizedParams = {
    ...params,
    pageSize: Math.min(params.pageSize, TASK_PAGE_SIZE_MAX),
  };
  return requestClient.get<
    WorkinghourTaskApi.PageResult<WorkinghourTaskApi.Task>
  >('/workinghour/task/page', { params: normalizedParams });
}

/** 分页获取我申请的任务 */
export function getMyApplyPage(params: WorkinghourTaskApi.TaskPageReq) {
  return requestClient.get<
    WorkinghourTaskApi.PageResult<WorkinghourTaskApi.Task>
  >('/workinghour/task/my-apply-page', { params });
}

/** 分页获取我办理的任务 */
export function getMyTodoPage(params: WorkinghourTaskApi.TaskPageReq) {
  return requestClient.get<
    WorkinghourTaskApi.PageResult<WorkinghourTaskApi.Task>
  >('/workinghour/task/my-todo-page', { params });
}

/** 分页获取认领大厅 */
export function getClaimPage(params: WorkinghourTaskApi.TaskPageReq) {
  return requestClient.get<
    WorkinghourTaskApi.PageResult<WorkinghourTaskApi.Task>
  >('/workinghour/task/claim-page', { params });
}

/** 认领任务 */
export function claimTask(id: number) {
  return requestClient.post<boolean>(`/workinghour/task/claim?id=${id}`);
}

/** WorkingHour 任务审批通过 */
export function approveTask(data: WorkinghourTaskApi.TaskApproveReq) {
  return requestClient.post<boolean>('/workinghour/task/approve', data);
}
