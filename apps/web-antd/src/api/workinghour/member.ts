import { requestClient } from '#/api/request';

export namespace WorkinghourMemberApi {
  export interface ProjectMember {
    id: number;
    projectId: number;
    userId: number;
    nickname: string;
    deptName: string;
  }

  export interface UserTreeNode {
    key: string;
    title: string;
    isLeaf: boolean;
    children?: UserTreeNode[];
  }
}

export function getProjectMemberList(projectId: number) {
  return requestClient.get<WorkinghourMemberApi.ProjectMember[]>(
    `/workinghour/project-member/list?projectId=${projectId}`,
  );
}

export function batchSaveProjectMembers(projectId: number, userIds: number[]) {
  return requestClient.post<WorkinghourMemberApi.ProjectMember[]>(
    '/workinghour/project-member/batch-save',
    { projectId, userIds },
  );
}

export function getUserTree() {
  return requestClient.get<WorkinghourMemberApi.UserTreeNode[]>(
    '/workinghour/project-member/user-tree',
  );
}
