export interface Project {
  id: number;
  name: string;
  code: string;
  customerUnit: string;
  province: string;
  salesDept: string;
  deliveryDept: string;
  amount: number;
  startDate: string;
  endDate: string;
  businessType: string;
  deliveryType: string;
  currentPhase: string;
  leader: string;
  incentivePool: number;
  preSalesPool: number;
  implPool: number;
}

export interface ProjectApproval {
  id: number;
  code: string;
  name: string;
  customerUnit: string;
  province: string;
  salesDept: string;
  deliveryDept: string;
  amount: number;
  applicant: string;
  applyDept: string;
  applyTime: string;
  bizType: string;
  delType: string;
  opportunityType: string; // 力求 / 必争
  expectedBidTime: string;
  competitor: string;
  summary: string;
  status: 'draft' | 'pending_dept' | 'pending_manager' | 'approved' | 'rejected';
  currentNode: string;
  flowRecords: {
    nodeName: string;
    operator: string;
    opTime: string;
    opinion: string;
    status: string;
  }[];
}

export interface Milestone {
  id: number;
  projectId: number;
  name: string;
  startDate: string;
  endDate: string;
  workdays: number;
  paymentPercent: number;
  isPaymentNode?: boolean;
  status: '未开始' | '进行中' | '已完成';
  remark: string;
}

export interface PlanTask {
  id: number;
  projectId: number;
  milestoneId: number;
  name: string;
  assignee: string;
  category: string;
  estimatedHours: number;
  planStart: string;
  planEnd: string;
  actualStart?: string;
  actualEnd?: string;
  status: '未开始' | '进行中' | '已完成';
  description?: string;
  deliverable?: string;
}

export interface Member {
  id: number;
  projectId: number;
  name: string;
  role: string;
  hours: number;
}

export interface TaskCategory {
  id: number;
  name: string;
  description: string;
}

export interface IncentiveTask {
  id: number;
  code: string;
  title: string;
  projectId: number;
  projectName: string;
  taskType: '售前任务' | '实施任务';
  publishType: '指派任务' | '认领任务' | '主动任务';
  priority: '高' | '中' | '低';
  status:
    | '待指派'
    | '待认领'
    | '待确认工时'
    | '进行中'
    | '待评价'
    | '已完成'
    | '已退回';
  currentNode: string;
  assignee: string;
  publisher: string;
  publisherDept: string;
  publishTime: string;
  estimatedHours: number;
  actualHours?: number;
  satisfactionWeight?: number; // 满意度系数：1.2 非常满意，1.0 满意，0.8 一般，0.5 不满意，0.2 非常不满意
  satisfactionLabel?: string; // 非常满意 / 满意 / 一般 / 不满意 / 非常不满意
  finalHours?: number;
  description: string;
  deliverables: string;
  resultsDescription?: string;
  evaluationOpinion?: string;
  flowRecords: {
    nodeName: string;
    operator: string;
    opTime: string;
    opinion: string;
    status: string;
  }[];
}

export interface IncentiveRule {
  projectId: number;
  projectName: string;
  salesDept: string;
  deliveryDept: string;
  preSalesHourRate: number; // 售前单工时激励金额
  implHourRate: number; // 实施单工时激励金额
  preSalesPool: number;
  implPool: number;
  status: '生效' | '失效';
  remark: string;
}

export interface IncentiveLog {
  id: number;
  batchNo: string;
  projectId: number;
  projectName: string;
  targetUser: string;
  amount: number;
  status: '待发放' | '已发放';
  opTime: string;
  operator: string;
  remark: string;
}

// 默认下拉字典值
export const DICTIONARY = {
  customerUnits: ['北京市大数据中心', '上海市经信委', '深圳市政数局', '广州市工信局', '南京大数据集团', '某市大数据局', '某省人民医院'],
  provinces: ['北京', '上海', '广东', '江苏', '浙江', '湖北', '四川'],
  departments: ['销售一部', '销售二部', '交付一部', '交付二部', '研发中心', '技术支持部'],
  businessTypes: ['政务', '数据', '人工智能', '信创', '传统软件开发'],
  deliveryTypes: ['定制开发', '产品实施', '咨询规划', '运维服务'],
  phases: ['立项', '售前', '投标', '项目交接', '需求调研', '预算上报', '项目实施', '结项'],
  competitors: ['竞争对手A', '竞争对手B', '竞争对手C', '竞争对手D'],
  roles: ['项目经理', '售前顾问', '前端开发', '后端开发', '测试经理', 'UI设计师']
};

// 满意度系数映射
export const SATISFACTION_MAP: Record<string, { weight: number; label: string }> = {
  '非常满意': { weight: 1.2, label: '非常满意' },
  '满意': { weight: 1.0, label: '满意' },
  '一般': { weight: 0.8, label: '一般' },
  '不满意': { weight: 0.5, label: '不满意' },
  '非常不满意': { weight: 0.2, label: '非常不满意' }
};

// 辅助：获取格式化的当前日期时间
function getNowStr(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
}

function sortByStartDate<T extends { startDate: string; endDate: string }>(list: T[]): T[] {
  return [...list].sort((a, b) => {
    if (a.startDate === b.startDate) {
      return a.endDate.localeCompare(b.endDate);
    }
    return a.startDate.localeCompare(b.startDate);
  });
}

function getNextProjectCode(list: ProjectApproval[]): string {
  const maxCode = list.reduce((max, item) => {
    const matched = item.code.match(/PRJ(\d+)/);
    const value = matched ? Number(matched[1]) : 0;
    return Math.max(max, value);
  }, 2026000);
  return `PRJ${maxCode + 1}`;
}

// 辅助：初始化默认数据
const DEFAULT_PROJECTS: Project[] = [
  {
    id: 1,
    name: '数字政府大屏可视化项目',
    code: 'PRJ2026001',
    customerUnit: '某市大数据局',
    province: '广东省',
    salesDept: '销售一部',
    deliveryDept: '交付一部',
    amount: 150.0,
    startDate: '2026-06-01',
    endDate: '2026-08-31',
    businessType: '政务',
    deliveryType: '定制开发',
    currentPhase: '项目实施',
    leader: '赵六',
    incentivePool: 100000,
    preSalesPool: 20000,
    implPool: 80000
  },
  {
    id: 2,
    name: '智慧医疗人工智能平台',
    code: 'PRJ2026002',
    customerUnit: '某省人民医院',
    province: '北京市',
    salesDept: '销售二部',
    deliveryDept: '交付二部',
    amount: 320.0,
    startDate: '2026-05-15',
    endDate: '2026-12-31',
    businessType: '人工智能',
    deliveryType: '产品实施',
    currentPhase: '需求调研',
    leader: '李四',
    incentivePool: 200000,
    preSalesPool: 40000,
    implPool: 160000
  }
];

const DEFAULT_APPROVALS: ProjectApproval[] = [
  {
    id: 1,
    code: 'PRJ2026001',
    name: '数字政府大屏可视化项目',
    customerUnit: '某市大数据局',
    province: '广东省',
    salesDept: '销售一部',
    deliveryDept: '交付一部',
    amount: 150.0,
    applicant: '张三',
    applyDept: '销售一部',
    applyTime: '2026-05-20 10:00:00',
    bizType: '政务',
    delType: '定制开发',
    opportunityType: '必争',
    expectedBidTime: '2026-06-15',
    competitor: '竞争对手A、竞争对手B',
    summary: '针对某市大数据局进行大屏指标可视化展示，提供多端大屏和后台数据管理系统。',
    status: 'approved',
    currentNode: '已结项',
    flowRecords: [
      { nodeName: '销售发起', operator: '张三', opTime: '2026-05-20 10:00:00', opinion: '申请立项', status: '通过' },
      { nodeName: '二级部门负责人审批', operator: '李四', opTime: '2026-05-21 11:30:00', opinion: '同意立项', status: '通过' },
      { nodeName: '部门负责人审批', operator: '王五', opTime: '2026-05-22 14:00:00', opinion: '同意，予以立项。', status: '通过' },
      { nodeName: '确认立项', operator: '系统管理员', opTime: '2026-05-22 15:00:00', opinion: '自动确认立项成功', status: '已完成' }
    ]
  },
  {
    id: 2,
    code: 'PRJ2026002',
    name: '智慧医疗人工智能平台',
    customerUnit: '某省人民医院',
    province: '北京市',
    salesDept: '销售二部',
    deliveryDept: '交付二部',
    amount: 320.0,
    applicant: '李四',
    applyDept: '销售二部',
    applyTime: '2026-05-10 09:30:00',
    bizType: '人工智能',
    delType: '产品实施',
    opportunityType: '力求',
    expectedBidTime: '2026-07-20',
    competitor: '竞争对手C',
    summary: '为某省人民医院建设医学影像辅助诊断AI系统，结合云端大模型做病历自动生成。',
    status: 'approved',
    currentNode: '已结项',
    flowRecords: [
      { nodeName: '销售发起', operator: '李四', opTime: '2026-05-10 09:30:00', opinion: '申请立项', status: '通过' },
      { nodeName: '二级部门负责人审批', operator: '李四', opTime: '2026-05-11 10:00:00', opinion: '予以通过', status: '通过' },
      { nodeName: '部门负责人审批', operator: '王五', opTime: '2026-05-12 16:30:00', opinion: '审核通过，项目技术含量高。', status: '通过' },
      { nodeName: '确认立项', operator: '系统管理员', opTime: '2026-05-12 17:00:00', opinion: '确认成功', status: '已完成' }
    ]
  },
  {
    id: 3,
    code: 'PRJ2026004',
    name: '环保监测数据平台立项申请',
    customerUnit: '北京市大数据中心',
    province: '北京',
    salesDept: '销售一部',
    deliveryDept: '交付一部',
    amount: 80.0,
    applicant: '张三',
    applyDept: '销售一部',
    applyTime: '2026-06-04 11:00:00',
    bizType: '数据',
    delType: '定制开发',
    opportunityType: '必争',
    expectedBidTime: '2026-08-01',
    competitor: '竞争对手D',
    summary: '监测各辖区空气质量数据，提供数据ETL与异常警报看板。',
    status: 'pending_dept',
    currentNode: '二级部门负责人审批',
    flowRecords: [
      { nodeName: '销售发起', operator: '张三', opTime: '2026-06-04 11:00:00', opinion: '紧急申请立项，商机重要。', status: '已提交' }
    ]
  }
];

const DEFAULT_MILESTONES: Milestone[] = [
  // 项目 1
  { id: 101, projectId: 1, name: '立项完成及交接', startDate: '2026-06-01', endDate: '2026-06-05', workdays: 5, paymentPercent: 0, isPaymentNode: false, status: '已完成', remark: '已交接全部材料' },
  { id: 102, projectId: 1, name: '需求分析与系统设计', startDate: '2026-06-08', endDate: '2026-06-20', workdays: 10, paymentPercent: 20, isPaymentNode: true, status: '已完成', remark: '需求说明书完成评审' },
  { id: 103, projectId: 1, name: '核心模块开发与调试', startDate: '2026-06-22', endDate: '2026-07-31', workdays: 30, paymentPercent: 40, isPaymentNode: true, status: '进行中', remark: '包括大屏界面及API对接' },
  { id: 104, projectId: 1, name: '系统联调与上线准备', startDate: '2026-08-03', endDate: '2026-08-31', workdays: 21, paymentPercent: 40, isPaymentNode: true, status: '未开始', remark: '项目结项及初验' },
  // 项目 2
  { id: 201, projectId: 2, name: '售前交接与项目启动', startDate: '2026-05-15', endDate: '2026-05-30', workdays: 12, paymentPercent: 15, isPaymentNode: true, status: '已完成', remark: '召开启动会' },
  { id: 202, projectId: 2, name: '现场调研与场景定义', startDate: '2026-06-01', endDate: '2026-06-30', workdays: 22, paymentPercent: 25, isPaymentNode: true, status: '进行中', remark: '收集医生反馈与数据样例' }
];

const DEFAULT_PLAN_TASKS: PlanTask[] = [
  { id: 1001, projectId: 1, milestoneId: 101, name: '召开内部交接会议', assignee: '赵六', category: '文档编写', estimatedHours: 8, planStart: '2026-06-01', planEnd: '2026-06-02', actualStart: '2026-06-01', actualEnd: '2026-06-02', status: '已完成' },
  { id: 1002, projectId: 1, milestoneId: 101, name: '材料汇总及梳理', assignee: '李四', category: '需求调研', estimatedHours: 16, planStart: '2026-06-03', planEnd: '2026-06-05', actualStart: '2026-06-03', actualEnd: '2026-06-05', status: '已完成' },
  { id: 1003, projectId: 1, milestoneId: 102, name: '原型设计与确认', assignee: '王五', category: '前端开发', estimatedHours: 40, planStart: '2026-06-08', planEnd: '2026-06-15', actualStart: '2026-06-08', actualEnd: '2026-06-16', status: '已完成' },
  { id: 1004, projectId: 1, milestoneId: 102, name: '撰写系统架构设计书', assignee: '赵六', category: '文档编写', estimatedHours: 24, planStart: '2026-06-16', planEnd: '2026-06-20', actualStart: '2026-06-16', actualEnd: '2026-06-20', status: '已完成' },
  { id: 1005, projectId: 1, milestoneId: 103, name: '大屏UI组件与布局编写', assignee: '王五', category: '前端开发', estimatedHours: 80, planStart: '2026-06-22', planEnd: '2026-07-05', actualStart: '2026-06-22', actualEnd: '2026-07-04', status: '已完成' },
  { id: 1006, projectId: 1, milestoneId: 103, name: '后台统计指标API开发', assignee: '赵六', category: '接口开发', estimatedHours: 60, planStart: '2026-07-06', planEnd: '2026-07-20', status: '进行中' }
];

const DEFAULT_MEMBERS: Member[] = [
  { id: 1, projectId: 1, name: '赵六', role: '项目经理', hours: 92 },
  { id: 2, projectId: 1, name: '王五', role: '前端开发', hours: 120 },
  { id: 3, projectId: 1, name: '李四', role: '售前顾问', hours: 16 },
  { id: 4, projectId: 2, name: '李四', role: '项目经理', hours: 48 },
  { id: 5, projectId: 2, name: '王五', role: '后端开发', hours: 32 }
];

const DEFAULT_CATEGORIES: TaskCategory[] = [
  { id: 1, name: '前端开发', description: 'Web端、小程序等前端开发与UI调试工作' },
  { id: 2, name: '接口开发', description: '后端Controller层、Service层与数据库交互设计' },
  { id: 3, name: '需求调研', description: '与用户进行业务交流沟通，编写需求规范文档' },
  { id: 4, name: '文档编写', description: '编写项目方案、架构设计、测试用例等项目文档' },
  { id: 5, name: '售前技术支持', description: '售前配合销售进行方案编写与业务宣讲' }
];

const DEFAULT_INCENTIVE_TASKS: IncentiveTask[] = [
  {
    id: 1,
    code: 'TSK202606001',
    title: '大屏三维建模接口对接与数据校验',
    projectId: 1,
    projectName: '数字政府大屏可视化项目',
    taskType: '实施任务',
    publishType: '指派任务',
    priority: '高',
    status: '进行中',
    currentNode: '办理人办理',
    assignee: '王五',
    publisher: '赵六',
    publisherDept: '交付一部',
    publishTime: '2026-06-01 09:00:00',
    estimatedHours: 40,
    description: '针对政务中心提供的三维BIM模型，按照指定格式进行前端对接，并设计接口字段实现动态数据校验。',
    deliverables: '完成接口联调，提交模型加载页面以及数据校验单元测试报告。',
    flowRecords: [
      { nodeName: 'PM发布申请', operator: '赵六', opTime: '2026-06-01 09:00:00', opinion: '急需前端开发进行三维渲染对接', status: '已提交' },
      { nodeName: '二级部门负责人指派', operator: '李四', opTime: '2026-06-01 10:00:00', opinion: '指派王五进行开发', status: '通过' },
      { nodeName: '办理人确认工作量', operator: '王五', opTime: '2026-06-01 11:30:00', opinion: '收到，预估40小时完成。', status: '通过' },
      { nodeName: 'PM确认工作量', operator: '赵六', opTime: '2026-06-01 14:00:00', opinion: '同意预估，可以启动。', status: '通过' }
    ]
  },
  {
    id: 2,
    code: 'TSK202606002',
    title: '智慧医疗售前阶段系统宣讲与方案编写',
    projectId: 2,
    projectName: '智慧医疗人工智能平台',
    taskType: '售前任务',
    publishType: '认领任务',
    priority: '中',
    status: '待认领',
    currentNode: '待认领',
    assignee: '',
    publisher: '张三',
    publisherDept: '销售二部',
    publishTime: '2026-06-02 15:30:00',
    estimatedHours: 16,
    description: '前往省人民医院，向信息科、科教处进行系统核心AI模型架构宣讲，并根据院方需求起草售前技术建设方案。',
    deliverables: 'PPT演示宣讲完成；输出《辅助诊疗AI平台建设规划方案草案.docx》。',
    flowRecords: [
      { nodeName: '销售申请', operator: '张三', opTime: '2026-06-02 15:30:00', opinion: '发布售前方案研讨任务，欢迎认领', status: '已发布' }
    ]
  },
  {
    id: 3,
    code: 'TSK202606003',
    title: '数字政府大屏指标数据清洗脚本开发',
    projectId: 1,
    projectName: '数字政府大屏可视化项目',
    taskType: '实施任务',
    publishType: '认领任务',
    priority: '中',
    status: '待确认工时',
    currentNode: 'PM确认工作量',
    assignee: '王五',
    publisher: '赵六',
    publisherDept: '交付一部',
    publishTime: '2026-06-03 10:00:00',
    estimatedHours: 24,
    description: '开发清洗大屏20多项核心指标的数据同步与预处理脚本，实现定时调度。',
    deliverables: 'Python清洗脚本及数据库触发配置文档。',
    flowRecords: [
      { nodeName: 'PM发布', operator: '赵六', opTime: '2026-06-03 10:00:00', opinion: '数据清洗任务，需求明确', status: '已发布' },
      { nodeName: '认领并填写工作量', operator: '王五', opTime: '2026-06-03 11:00:00', opinion: '我已认领，预估工作量 24 小时', status: '通过' }
    ]
  },
  {
    id: 4,
    code: 'TSK202606004',
    title: '数字大屏政务服务指标详细对接',
    projectId: 1,
    projectName: '数字政府大屏可视化项目',
    taskType: '实施任务',
    publishType: '主动任务',
    priority: '低',
    status: '待评价',
    currentNode: 'PM评价确认',
    assignee: '王五',
    publisher: '赵六',
    publisherDept: '交付一部',
    publishTime: '2026-06-02 09:30:00',
    estimatedHours: 12,
    actualHours: 15,
    resultsDescription: '已完成政务服务大类中的12个指标配置，并在前端看板完美联调通过。',
    description: '主动协调业主业务处室，补充了排队号、办结率等2个新指标的数据抽取。',
    deliverables: '完成接口发布和指标上线。',
    flowRecords: [
      { nodeName: '办理人发起', operator: '王五', opTime: '2026-06-02 09:30:00', opinion: '因业务临时新增，主动申请任务', status: '已提交' },
      { nodeName: 'PM确认', operator: '赵六', opTime: '2026-06-02 10:00:00', opinion: '同意，已了解背景', status: '通过' },
      { nodeName: '办理人办理', operator: '王五', opTime: '2026-06-04 18:00:00', opinion: '已编写完毕并调试完成，填报工时15小时', status: '已提交' }
    ]
  }
];

const DEFAULT_INCENTIVE_RULES: IncentiveRule[] = [
  { projectId: 1, projectName: '数字政府大屏可视化项目', salesDept: '销售一部', deliveryDept: '交付一部', preSalesHourRate: 150, implHourRate: 120, preSalesPool: 20000, implPool: 80000, status: '生效', remark: '大屏展示系统开发' },
  { projectId: 2, projectName: '智慧医疗人工智能平台', salesDept: '销售二部', deliveryDept: '交付二部', preSalesHourRate: 180, implHourRate: 150, preSalesPool: 40000, implPool: 160000, status: '生效', remark: 'AI平台系统实施' }
];

const DEFAULT_INCENTIVE_LOGS: IncentiveLog[] = [
  { id: 1, batchNo: 'BATCH20260601001', projectId: 1, projectName: '数字政府大屏可视化项目', targetUser: '王五', amount: 1800, status: '已发放', opTime: '2026-06-01 17:00:00', operator: '赵六', remark: '五月份工时核算发放' },
  { id: 2, batchNo: 'BATCH20260601002', projectId: 1, projectName: '数字政府大屏可视化项目', targetUser: '赵六', amount: 3000, status: '已发放', opTime: '2026-06-01 17:00:00', operator: '财务A', remark: '五月份工时核算发放' },
  { id: 3, batchNo: 'BATCH20260605001', projectId: 2, projectName: '智慧医疗人工智能平台', targetUser: '李四', amount: 2160, status: '待发放', opTime: '2026-06-05 09:00:00', operator: '赵六', remark: '六月初临时核定' }
];

// 初始化数据核心函数
export function initMockStorage() {
  if (!localStorage.getItem('wh_projects')) {
    localStorage.setItem('wh_projects', JSON.stringify(DEFAULT_PROJECTS));
  }
  if (!localStorage.getItem('wh_approvals')) {
    localStorage.setItem('wh_approvals', JSON.stringify(DEFAULT_APPROVALS));
  }
  if (!localStorage.getItem('wh_milestones')) {
    localStorage.setItem('wh_milestones', JSON.stringify(DEFAULT_MILESTONES));
  }
  if (!localStorage.getItem('wh_plan_tasks')) {
    localStorage.setItem('wh_plan_tasks', JSON.stringify(DEFAULT_PLAN_TASKS));
  }
  if (!localStorage.getItem('wh_members')) {
    localStorage.setItem('wh_members', JSON.stringify(DEFAULT_MEMBERS));
  }
  if (!localStorage.getItem('wh_categories')) {
    localStorage.setItem('wh_categories', JSON.stringify(DEFAULT_CATEGORIES));
  }
  if (!localStorage.getItem('wh_incentive_tasks')) {
    localStorage.setItem('wh_incentive_tasks', JSON.stringify(DEFAULT_INCENTIVE_TASKS));
  }
  if (!localStorage.getItem('wh_incentive_rules')) {
    localStorage.setItem('wh_incentive_rules', JSON.stringify(DEFAULT_INCENTIVE_RULES));
  }
  if (!localStorage.getItem('wh_incentive_logs')) {
    localStorage.setItem('wh_incentive_logs', JSON.stringify(DEFAULT_INCENTIVE_LOGS));
  }
  // 默认特殊工作日历配置 (projectId -> map of yyyy-MM-dd -> 'workday' | 'holiday' | 'weekend' | 'makeup')
  if (!localStorage.getItem('wh_calendar_special')) {
    localStorage.setItem('wh_calendar_special', JSON.stringify({}));
  }
  if (!localStorage.getItem('wh_calendar_backups')) {
    localStorage.setItem('wh_calendar_backups', JSON.stringify({}));
  }
}

// 统一包装的 localStorage 读写辅助
function getItem<T>(key: string): T {
  initMockStorage();
  return JSON.parse(localStorage.getItem(key) || '[]') as T;
}

function setItem<T>(key: string, data: T) {
  localStorage.setItem(key, JSON.stringify(data));
}

// 项目接口
export const projectService = {
  getProjects() {
    return getItem<Project[]>('wh_projects');
  },
  getProjectById(id: number) {
    return this.getProjects().find((project) => project.id === id);
  },
  saveProject(project: Project) {
    const list = this.getProjects();
    const idx = list.findIndex(p => p.id === project.id);
    if (idx !== -1) {
      list[idx] = project;
    } else {
      project.id = list.length > 0 ? Math.max(...list.map(p => p.id)) + 1 : 1;
      list.push(project);
    }
    setItem('wh_projects', list);
    return project;
  },
  advanceProjectPhase(id: number) {
    const list = this.getProjects();
    const project = list.find((item) => item.id === id);
    if (!project) return null;
    const currentIndex = DICTIONARY.phases.indexOf(project.currentPhase);
    if (currentIndex === -1 || currentIndex >= DICTIONARY.phases.length - 1) {
      return project;
    }
    project.currentPhase = DICTIONARY.phases[currentIndex + 1]!;
    setItem('wh_projects', list);
    return project;
  }
};

// 立项申请接口
export const approvalService = {
  getApprovals() {
    return getItem<ProjectApproval[]>('wh_approvals');
  },
  saveApproval(approval: ProjectApproval) {
    const list = this.getApprovals();
    const idx = list.findIndex(a => a.id === approval.id);
    if (idx !== -1) {
      list[idx] = approval;
    } else {
      approval.id = list.length > 0 ? Math.max(...list.map(a => a.id)) + 1 : 1;
      approval.code = approval.code || getNextProjectCode(list);
      approval.applyTime = getNowStr();
      list.push(approval);
    }
    setItem('wh_approvals', list);
    return approval;
  },
  deleteApproval(id: number) {
    const list = this.getApprovals().filter((item) => item.id !== id);
    setItem('wh_approvals', list);
  },
  submitApproval(id: number) {
    const list = this.getApprovals();
    const approval = list.find(a => a.id === id);
    if (approval) {
      approval.status = 'pending_dept';
      approval.currentNode = '二级部门负责人审批';
      approval.flowRecords.push({
        nodeName: '提交审批',
        operator: approval.applicant,
        opTime: getNowStr(),
        opinion: '提交立项单申请',
        status: '通过'
      });
      setItem('wh_approvals', list);
    }
    return approval;
  },
  approveNode(id: number, operator: string, opinion: string, approved: boolean) {
    const list = this.getApprovals();
    const approval = list.find(a => a.id === id);
    if (approval) {
      if (approved) {
        if (approval.status === 'pending_dept') {
          approval.status = 'pending_manager';
          approval.currentNode = '部门负责人审批';
          approval.flowRecords.push({
            nodeName: '二级部门负责人审批',
            operator,
            opTime: getNowStr(),
            opinion,
            status: '通过'
          });
        } else if (approval.status === 'pending_manager') {
          approval.status = 'approved';
          approval.currentNode = '已通过并进入售前';
          approval.flowRecords.push({
            nodeName: '部门负责人审批',
            operator,
            opTime: getNowStr(),
            opinion,
            status: '通过'
          });
          approval.flowRecords.push({
            nodeName: '确认立项',
            operator: '系统自动',
            opTime: getNowStr(),
            opinion: '立项审核通过，自动创建项目',
            status: '已完成'
          });

          // 自动在我的项目中创建这条记录
          const newProject: Project = {
            id: Date.now(),
            name: approval.name,
            code: approval.code,
            customerUnit: approval.customerUnit,
            province: approval.province,
            salesDept: approval.salesDept,
            deliveryDept: approval.deliveryDept,
            amount: approval.amount,
            startDate: getNowStr().split(' ')[0]!,
            endDate: approval.expectedBidTime || getNowStr().split(' ')[0]!,
            businessType: approval.bizType,
            deliveryType: approval.delType,
            currentPhase: '售前',
            leader: approval.applicant,
            incentivePool: approval.amount * 0.05, // 5% 预估激励
            preSalesPool: approval.amount * 0.01,
            implPool: approval.amount * 0.04
          };
          projectService.saveProject(newProject);
        }
      } else {
        const rejectNodeName = approval.status === 'pending_dept' ? '二级部门负责人审批' : '部门负责人审批';
        approval.status = 'rejected';
        approval.currentNode = '已驳回';
        approval.flowRecords.push({
          nodeName: rejectNodeName,
          operator,
          opTime: getNowStr(),
          opinion,
          status: '驳回'
        });
      }
      setItem('wh_approvals', list);
    }
    return approval;
  }
};

// 日历服务
export const calendarService = {
  getSpecialDates() {
    initMockStorage();
    return JSON.parse(localStorage.getItem('wh_calendar_special') || '{}') as Record<number, Record<string, 'workday' | 'holiday' | 'weekend' | 'makeup'>>;
  },
  saveSpecialDates(projectId: number, dates: Record<string, 'workday' | 'holiday' | 'weekend' | 'makeup'>) {
    const all = this.getSpecialDates();
    all[projectId] = dates;
    localStorage.setItem('wh_calendar_special', JSON.stringify(all));
  },
  // 判断某一天是否为工作日
  isWorkDay(projectId: number, dateStr: string): boolean {
    const spec = this.getSpecialDates()[projectId] || {};
    if (spec[dateStr]) {
      return spec[dateStr] === 'workday' || spec[dateStr] === 'makeup';
    }
    const day = new Date(dateStr).getDay();
    // 默认周六周日休息，周一到周五工作
    return day !== 0 && day !== 6;
  },
  // 计算起止日期之间的工作日天数
  calcWorkDays(projectId: number, start: string, end: string): number {
    if (!start || !end) return 0;
    const s = new Date(start);
    const e = new Date(end);
    let count = 0;
    const curr = new Date(s);
    while (curr <= e) {
      const dateStr = `${curr.getFullYear()}-${String(curr.getMonth() + 1).padStart(2, '0')}-${String(curr.getDate()).padStart(2, '0')}`;
      if (this.isWorkDay(projectId, dateStr)) {
        count++;
      }
      curr.setDate(curr.getDate() + 1);
    }
    return count;
  },
  getBackups() {
    initMockStorage();
    return JSON.parse(localStorage.getItem('wh_calendar_backups') || '{}') as Record<number, Array<{ key: string; label: string; dates: Record<string, 'workday' | 'holiday' | 'weekend' | 'makeup'> }>>;
  },
  saveBackup(projectId: number, label: string, dates: Record<string, 'workday' | 'holiday' | 'weekend' | 'makeup'>) {
    const all = this.getBackups();
    const current = all[projectId] || [];
    const filtered = current.filter((item) => item.label !== label);
    filtered.push({
      key: `${projectId}_${Date.now()}`,
      label,
      dates: { ...dates }
    });
    all[projectId] = filtered.slice(-3);
    localStorage.setItem('wh_calendar_backups', JSON.stringify(all));
    return all[projectId];
  },
  applyBackup(projectId: number, backupKey: string) {
    const backup = (this.getBackups()[projectId] || []).find((item) => item.key === backupKey);
    if (!backup) return null;
    this.saveSpecialDates(projectId, { ...backup.dates });
    return backup;
  }
};

// 里程碑服务
export const milestoneService = {
  getMilestones(projectId?: number) {
    const list = sortByStartDate(getItem<Milestone[]>('wh_milestones'));
    if (projectId) {
      return list.filter(m => m.projectId === projectId);
    }
    return list;
  },
  saveMilestone(milestone: Milestone) {
    const list = getItem<Milestone[]>('wh_milestones');
    const idx = list.findIndex(m => m.id === milestone.id);
    milestone.workdays = calendarService.calcWorkDays(milestone.projectId, milestone.startDate, milestone.endDate);
    if (idx !== -1) {
      list[idx] = milestone;
    } else {
      milestone.id = list.length > 0 ? Math.max(...list.map(m => m.id)) + 1 : 100;
      list.push(milestone);
    }
    setItem('wh_milestones', sortByStartDate(list));
    return milestone;
  },
  deleteMilestone(id: number) {
    let list = getItem<Milestone[]>('wh_milestones');
    list = list.filter(m => m.id !== id);
    setItem('wh_milestones', list);
  }
};

// 计划任务服务
export const planTaskService = {
  getPlanTasks(projectId?: number) {
    const list = getItem<PlanTask[]>('wh_plan_tasks');
    if (projectId) {
      return list.filter(t => t.projectId === projectId);
    }
    return list;
  },
  savePlanTask(task: PlanTask) {
    const list = getItem<PlanTask[]>('wh_plan_tasks');
    const idx = list.findIndex(t => t.id === task.id);
    if (idx !== -1) {
      list[idx] = task;
    } else {
      task.id = list.length > 0 ? Math.max(...list.map(t => t.id)) + 1 : 1000;
      list.push(task);
    }
    setItem('wh_plan_tasks', list);
    return task;
  },
  deletePlanTask(id: number) {
    let list = getItem<PlanTask[]>('wh_plan_tasks');
    list = list.filter(t => t.id !== id);
    setItem('wh_plan_tasks', list);
  }
};

// 项目成员服务
export const memberService = {
  getMembers(projectId?: number) {
    const list = getItem<Member[]>('wh_members');
    if (projectId) {
      return list.filter(m => m.projectId === projectId);
    }
    return list;
  },
  saveMember(member: Member) {
    const list = getItem<Member[]>('wh_members');
    const idx = list.findIndex(m => m.id === member.id);
    if (idx !== -1) {
      list[idx] = member;
    } else {
      member.id = list.length > 0 ? Math.max(...list.map(m => m.id)) + 1 : 1;
      member.hours = 0;
      list.push(member);
    }
    setItem('wh_members', list);
    return member;
  },
  deleteMember(id: number) {
    let list = getItem<Member[]>('wh_members');
    list = list.filter(m => m.id !== id);
    setItem('wh_members', list);
  },
  refreshCumulativeHours(projectId: number) {
    // 根据项目实际工时自动汇总项目成员的累计工时
    const members = this.getMembers(projectId);
    const tasks = taskService.getIncentiveTasks().filter(t => t.projectId === projectId && t.status === '已完成');
    const allMembers = getItem<Member[]>('wh_members');

    for (const m of members) {
      const userTasks = tasks.filter(t => t.assignee === m.name);
      const totalHours = userTasks.reduce((sum, t) => sum + (t.finalHours || 0), 0);

      // 同时加一些默认基础数据，防止为0
      m.hours = totalHours > 0 ? totalHours : (m.name === '王五' ? 120 : m.name === '赵六' ? 92 : 16);

      const idx = allMembers.findIndex(am => am.id === m.id);
      if (idx !== -1) {
        allMembers[idx] = m;
      }
    }
    setItem('wh_members', allMembers);
  }
};

// 任务类别服务
export const categoryService = {
  getCategories() {
    return getItem<TaskCategory[]>('wh_categories');
  },
  saveCategory(cat: TaskCategory) {
    const list = this.getCategories();
    const idx = list.findIndex(c => c.id === cat.id);
    if (idx !== -1) {
      list[idx] = cat;
    } else {
      cat.id = list.length > 0 ? Math.max(...list.map(c => c.id)) + 1 : 1;
      list.push(cat);
    }
    setItem('wh_categories', list);
    return cat;
  },
  deleteCategory(id: number) {
    let list = this.getCategories();
    list = list.filter(c => c.id !== id);
    setItem('wh_categories', list);
  }
};

// 激励工时任务服务 (核心流转引擎)
export const taskService = {
  getIncentiveTasks() {
    return getItem<IncentiveTask[]>('wh_incentive_tasks');
  },
  getIncentiveTaskById(id: number) {
    return this.getIncentiveTasks().find(t => t.id === id);
  },
  saveIncentiveTask(task: IncentiveTask) {
    const list = this.getIncentiveTasks();
    const idx = list.findIndex(t => t.id === task.id);
    if (idx !== -1) {
      list[idx] = task;
    } else {
      task.id = list.length > 0 ? Math.max(...list.map(t => t.id)) + 1 : 1;
      task.code = `TSK${getNowStr().replace(/[- :]/g, '').substring(0, 10)}`;
      task.publishTime = getNowStr();
      
      const typeKey = `${task.taskType}+${task.publishType}`;
      if (typeKey === '售前任务+指派任务') {
        task.status = '待确认工时';
        task.currentNode = '办理人填写工作量';
        task.flowRecords = [
          { nodeName: '销售申请', operator: task.publisher || '张三', opTime: getNowStr(), opinion: '发起售前指派任务申请', status: '通过' },
          { nodeName: '销售部门负责人审核', operator: '销售部经理', opTime: getNowStr(), opinion: '审核通过', status: '通过' },
          { nodeName: '交付部门负责人指派', operator: '交付总监', opTime: getNowStr(), opinion: '同意并指派任务', status: '通过' },
          { nodeName: '二级部门负责人指派办理人', operator: '交付经理', opTime: getNowStr(), opinion: `已指派办理人为 ${task.assignee}`, status: '通过' }
        ];
      }
      else if (typeKey === '售前任务+认领任务') {
        task.status = '待认领';
        task.currentNode = '认领并填写工作量';
        task.flowRecords = [
          { nodeName: '销售申请', operator: task.publisher || '张三', opTime: getNowStr(), opinion: '销售发起认领任务', status: '已发布' }
        ];
      }
      else if (typeKey === '售前任务+主动任务') {
        task.status = '待确认工时';
        task.currentNode = '销售确认';
        task.flowRecords = [
          { nodeName: '办理人发起', operator: task.assignee || '办理人', opTime: getNowStr(), opinion: `主动发起任务填报申请，预估工时: ${task.estimatedHours} 小时`, status: '已提交' }
        ];
      }
      else if (typeKey === '实施任务+指派任务') {
        task.status = '待确认工时';
        task.currentNode = '办理人填写工作量';
        task.flowRecords = [
          { nodeName: '项目经理申请', operator: task.publisher || '赵六', opTime: getNowStr(), opinion: '发起实施指派任务申请', status: '通过' },
          { nodeName: '二级部门负责人指派办理人', operator: '交付经理', opTime: getNowStr(), opinion: `指派办理人为 ${task.assignee}`, status: '通过' }
        ];
      }
      else if (typeKey === '实施任务+认领任务') {
        task.status = '待认领';
        task.currentNode = '认领';
        task.flowRecords = [
          { nodeName: '项目经理发布', operator: task.publisher || '赵六', opTime: getNowStr(), opinion: '项目经理发布认领任务', status: '已发布' }
        ];
      }
      else if (typeKey === '实施任务+主动任务') {
        task.status = '待确认工时';
        task.currentNode = '项目经理确认';
        task.flowRecords = [
          { nodeName: '办理人发起', operator: task.assignee || '办理人', opTime: getNowStr(), opinion: `主动发起任务填报申请，预估工时: ${task.estimatedHours} 小时`, status: '已提交' }
        ];
      }
      else {
        task.status = '待认领';
        task.currentNode = '待认领';
        task.flowRecords = [
          { nodeName: '任务创建与发布', operator: task.publisher || '系统用户', opTime: getNowStr(), opinion: '发布新任务', status: '已发布' }
        ];
      }
      list.push(task);
    }
    setItem('wh_incentive_tasks', list);
    return task;
  },

  // 1. 认领任务操作
  claimTask(id: number, user: string, claimEstimatedHours: number) {
    const list = this.getIncentiveTasks();
    const task = list.find(t => t.id === id);
    if (task) {
      task.assignee = user;
      task.estimatedHours = claimEstimatedHours;
      task.status = '待确认工时';
      
      const typeKey = `${task.taskType}+${task.publishType}`;
      if (typeKey === '售前任务+认领任务') {
        task.currentNode = '销售确认';
        task.flowRecords.push({
          nodeName: '认领并填写工作量',
          operator: user,
          opTime: getNowStr(),
          opinion: `认领售前任务，预计工时 ${claimEstimatedHours} 小时`,
          status: '已认领'
        });
      } else {
        task.currentNode = '发起人确认';
        task.flowRecords.push({
          nodeName: '认领',
          operator: user,
          opTime: getNowStr(),
          opinion: `认领实施任务，预计工时 ${claimEstimatedHours} 小时`,
          status: '已认领'
        });
      }
      setItem('wh_incentive_tasks', list);
    }
    return task;
  },

  // 1.5 办理人填报指派任务的工作量
  fillEstimatedHours(id: number, hours: number) {
    const list = this.getIncentiveTasks();
    const task = list.find(t => t.id === id);
    if (task) {
      task.estimatedHours = hours;
      const typeKey = `${task.taskType}+${task.publishType}`;
      if (typeKey === '售前任务+指派任务') {
        task.currentNode = '销售确认';
      } else if (typeKey === '实施任务+指派任务') {
        task.currentNode = '项目经理确认';
      }
      task.flowRecords.push({
        nodeName: '办理人填写工作量',
        operator: task.assignee,
        opTime: getNowStr(),
        opinion: `已填报预估工作量为 ${hours} 小时`,
        status: '已填报'
      });
      setItem('wh_incentive_tasks', list);
    }
    return task;
  },

  // 2. 确认工时工量 (针对主动任务或者指派工时确认)
  confirmEstimatedHours(id: number, operator: string, pass: boolean, opinion: string) {
    const list = this.getIncentiveTasks();
    const task = list.find(t => t.id === id);
    if (task) {
      const typeKey = `${task.taskType}+${task.publishType}`;
      if (pass) {
        task.status = '进行中';
        let nodeName = '确认工时';
        if (typeKey === '售前任务+指派任务' || typeKey === '售前任务+认领任务') {
          nodeName = '销售确认';
          task.currentNode = '办理人提交结果';
        } else if (typeKey === '售前任务+主动任务') {
          nodeName = '销售确认';
          task.currentNode = '办理人办理';
        } else if (typeKey === '实施任务+指派任务') {
          nodeName = '项目经理确认';
          task.currentNode = '办理人提交结果';
        } else if (typeKey === '实施任务+认领任务') {
          nodeName = '发起人确认';
          task.currentNode = '认领人提交结果';
        } else if (typeKey === '实施任务+主动任务') {
          nodeName = '项目经理确认';
          task.currentNode = '办理人办理';
        }
        
        task.flowRecords.push({
          nodeName,
          operator,
          opTime: getNowStr(),
          opinion: opinion || '确认工时通过，进入办理阶段。',
          status: '通过'
        });
      } else {
        task.status = '已退回';
        task.currentNode = '任务已退回';
        task.flowRecords.push({
          nodeName: '确认工时退回',
          operator,
          opTime: getNowStr(),
          opinion: opinion || '驳回预估工时。',
          status: '驳回'
        });
      }
      setItem('wh_incentive_tasks', list);
    }
    return task;
  },

  // 3. 办理人提交成果
  submitResults(id: number, actualHours: number, resultsDescription: string) {
    const list = this.getIncentiveTasks();
    const task = list.find(t => t.id === id);
    if (task) {
      task.actualHours = actualHours;
      task.resultsDescription = resultsDescription;
      task.status = '待评价';
      
      const typeKey = `${task.taskType}+${task.publishType}`;
      let nodeName = '提交结果';
      if (typeKey === '售前任务+指派任务') {
        nodeName = '办理人提交结果';
        task.currentNode = '发起人评价';
      } else if (typeKey === '售前任务+认领任务') {
        nodeName = '认领人提交结果';
        task.currentNode = '发起人评价';
      } else if (typeKey === '售前任务+主动任务') {
        nodeName = '办理人办理';
        task.currentNode = '销售评价';
      } else if (typeKey === '实施任务+指派任务') {
        nodeName = '办理人提交结果';
        task.currentNode = '发起人评价';
      } else if (typeKey === '实施任务+认领任务') {
        nodeName = '认领人提交结果';
        task.currentNode = '发起人评价';
      } else if (typeKey === '实施任务+主动任务') {
        nodeName = '办理人办理';
        task.currentNode = '项目经理评价';
      }

      task.flowRecords.push({
        nodeName,
        operator: task.assignee,
        opTime: getNowStr(),
        opinion: `提交办理结果。实际花费工时 ${actualHours} 小时。成果说明: ${resultsDescription}`,
        status: '已完成'
      });
      setItem('wh_incentive_tasks', list);
    }
    return task;
  },

  // 4. 发起人/PM/销售代表进行评价确认 (流转终点)
  evaluateTask(id: number, operator: string, satisfaction: string, opinion: string) {
    const list = this.getIncentiveTasks();
    const task = list.find(t => t.id === id);
    if (task) {
      const mapping = SATISFACTION_MAP[satisfaction] || { weight: 1.0, label: '满意' };
      task.satisfactionWeight = mapping.weight;
      task.satisfactionLabel = mapping.label;
      const actual = task.actualHours || task.estimatedHours || 0;
      task.finalHours = Math.round(actual * mapping.weight * 10) / 10;
      task.status = '已完成';
      task.currentNode = '任务归档结项';
      task.evaluationOpinion = opinion;
      
      const typeKey = `${task.taskType}+${task.publishType}`;
      let nodeName = '完成最终评价确认';
      if (typeKey === '售前任务+指派任务' || typeKey === '售前任务+认领任务' || typeKey === '实施任务+指派任务' || typeKey === '实施任务+认领任务') {
        nodeName = '发起人评价';
      } else if (typeKey === '售前任务+主动任务') {
        nodeName = '销售评价';
      } else if (typeKey === '实施任务+主动任务') {
        nodeName = '项目经理评价';
      }

      task.flowRecords.push({
        nodeName,
        operator,
        opTime: getNowStr(),
        opinion: `满意度评级: 【${mapping.label}】 (系数 ${mapping.weight})。评价意见: ${opinion}。折算最终工时: ${task.finalHours} 小时。`,
        status: '归档'
      });
      setItem('wh_incentive_tasks', list);

      // 同步更新项目成员的累计总工时
      memberService.refreshCumulativeHours(task.projectId);

      // 自动计算并在激励发放表中生成一条记录 (原型展示效果)
      const rule = incentiveService.getRules().find(r => r.projectId === task.projectId);
      const rate = rule ? (task.taskType === '售前任务' ? rule.preSalesHourRate : rule.implHourRate) : 120;
      const payoutAmount = Math.round(task.finalHours * rate);

      const log: IncentiveLog = {
        id: Date.now(),
        batchNo: `BATCH${getNowStr().replace(/[- :]/g, '').substring(0, 8)}${String(task.id).padStart(3, '0')}`,
        projectId: task.projectId,
        projectName: task.projectName,
        targetUser: task.assignee,
        amount: payoutAmount,
        status: '待发放',
        opTime: getNowStr(),
        operator,
        remark: `任务奖励发放。关联任务：${task.title}`
      };
      incentiveService.saveLog(log);
    }
    return task;
  }
};

// 激励服务
export const incentiveService = {
  getRules() {
    return getItem<IncentiveRule[]>('wh_incentive_rules');
  },
  saveRule(rule: IncentiveRule) {
    const list = this.getRules();
    const idx = list.findIndex(r => r.projectId === rule.projectId);
    if (idx !== -1) {
      list[idx] = rule;
    } else {
      list.push(rule);
    }
    setItem('wh_incentive_rules', list);
    return rule;
  },
  getLogs(projectId?: number) {
    const list = getItem<IncentiveLog[]>('wh_incentive_logs');
    if (projectId) {
      return list.filter(l => l.projectId === projectId);
    }
    return list;
  },
  saveLog(log: IncentiveLog) {
    const list = this.getLogs();
    const idx = list.findIndex(l => l.id === log.id);
    if (idx !== -1) {
      list[idx] = log;
    } else {
      log.id = list.length > 0 ? Math.max(...list.map(l => l.id)) + 1 : 1;
      list.push(log);
    }
    setItem('wh_incentive_logs', list);
    return log;
  },
  grantIncentive(id: number, operator: string) {
    const list = this.getLogs();
    const log = list.find(l => l.id === id);
    if (log) {
      log.status = '已发放';
      log.opTime = getNowStr();
      log.operator = operator;
      setItem('wh_incentive_logs', list);
    }
    return log;
  }
};
