export const PROJECT_STAGE_LIST = [
  { label: '立项', value: 'initiation' },
  { label: '售前', value: 'pre_sales' },
  { label: '投标', value: 'bidding' },
  { label: '项目交接', value: 'handover' },
  { label: '需求调研', value: 'survey' },
  { label: '预算上报', value: 'budget' },
  { label: '项目实施', value: 'implementation' },
  { label: '结项', value: 'closed' },
] as const;

export type ProjectStageValue = (typeof PROJECT_STAGE_LIST)[number]['value'];

export function getProjectStageIndex(bizStatus?: string) {
  return PROJECT_STAGE_LIST.findIndex((item) => item.value === bizStatus);
}

export function getProjectStageLabel(bizStatus?: string) {
  return PROJECT_STAGE_LIST.find((item) => item.value === bizStatus)?.label;
}

export function getNextProjectStage(bizStatus?: string) {
  const index = getProjectStageIndex(bizStatus);
  if (index < 0 || index >= PROJECT_STAGE_LIST.length - 1) {
    return undefined;
  }
  return PROJECT_STAGE_LIST[index + 1];
}
