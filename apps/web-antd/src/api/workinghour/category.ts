import { requestClient } from '#/api/request';

export namespace WorkinghourCategoryApi {
  export interface TaskCategory {
    id?: number;
    projectId: number;
    name: string;
    description: string;
  }
}

export function getTaskCategoryList(projectId: number) {
  return requestClient.get<WorkinghourCategoryApi.TaskCategory[]>(
    `/workinghour/task-category/list?projectId=${projectId}`,
  );
}

export function createTaskCategory(data: WorkinghourCategoryApi.TaskCategory) {
  return requestClient.post<number>('/workinghour/task-category/create', data);
}

export function updateTaskCategory(data: WorkinghourCategoryApi.TaskCategory) {
  return requestClient.put<boolean>('/workinghour/task-category/update', data);
}

export function saveTaskCategory(data: WorkinghourCategoryApi.TaskCategory) {
  return requestClient.post<number>('/workinghour/task-category/save', data);
}

export function deleteTaskCategory(id: number) {
  return requestClient.delete<boolean>(
    `/workinghour/task-category/delete?id=${id}`,
  );
}

export function getCategorySimpleList() {
  return requestClient.get<WorkinghourCategoryApi.TaskCategory[]>(
    '/workinghour/task-category/simple-list',
  );
}
