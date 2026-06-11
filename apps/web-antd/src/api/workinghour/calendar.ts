import { requestClient } from '#/api/request';

export namespace WorkinghourCalendarApi {
  export interface ProjectCalendar {
    projectId: number;
    specialDates: string;
    backups: string;
  }
}

export function getProjectCalendar(projectId: number) {
  return requestClient.get<WorkinghourCalendarApi.ProjectCalendar>(
    `/workinghour/calendar/get?projectId=${projectId}`,
  );
}

export function saveProjectCalendarSpecial(projectId: number, dates: string) {
  return requestClient.post<WorkinghourCalendarApi.ProjectCalendar>(
    '/workinghour/calendar/save-special',
    { projectId, dates },
  );
}

export function saveProjectCalendarBackup(
  projectId: number,
  label: string,
  dates: string,
) {
  return requestClient.post<WorkinghourCalendarApi.ProjectCalendar>(
    '/workinghour/calendar/save-backup',
    { projectId, label, dates },
  );
}

export function applyProjectCalendarBackup(projectId: number, backupKey: string) {
  return requestClient.post<WorkinghourCalendarApi.ProjectCalendar>(
    '/workinghour/calendar/apply-backup',
    { projectId, backupKey },
  );
}
