import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/project-manage',
    name: 'WorkingHourProjectManage',
    meta: {
      title: '项目管理',
      hideInMenu: true,
      redirect: '/project-manage/my-project',
    },
    children: [
      {
        path: 'my-project',
        name: 'WorkingHourMyProject',
        component: () => import('#/views/workinghour/project/index.vue'),
        meta: {
          title: '我的项目',
          activePath: '/project-manage/my-project',
        },
      },
      {
        path: 'project-approval',
        name: 'WorkingHourProjectApproval',
        component: () => import('#/views/workinghour/project/approval.vue'),
        meta: {
          title: '项目立项管理',
          activePath: '/project-manage/project-approval',
        },
      },
      {
        path: 'project-approval/create',
        name: 'WorkingHourProjectApprovalCreate',
        component: () => import('#/views/workinghour/project/approval-create.vue'),
        meta: {
          title: '项目立项填写',
          activePath: '/project-manage/project-approval',
          hideInMenu: true,
        },
      },
      {
        path: 'project-approval/detail',
        name: 'WorkingHourProjectApprovalDetail',
        component: () => import('#/views/workinghour/project/approval-detail.vue'),
        meta: {
          title: '项目立项详情',
          activePath: '/project-manage/project-approval',
          hideInMenu: true,
        },
      },
      {
        path: 'pre-sales',
        name: 'WorkingHourProjectPreSales',
        component: () => import('#/views/workinghour/project/pre-sales.vue'),
        meta: {
          title: '售前阶段',
          activePath: '/project-manage/my-project',
        },
      },
      {
        path: 'bidding',
        name: 'WorkingHourProjectBidding',
        component: () => import('#/views/workinghour/project/bidding.vue'),
        meta: {
          title: '投标阶段',
          activePath: '/project-manage/my-project',
        },
      },
      {
        path: 'handover',
        name: 'WorkingHourProjectHandover',
        component: () => import('#/views/workinghour/project/handover.vue'),
        meta: {
          title: '项目交接阶段',
          activePath: '/project-manage/my-project',
        },
      },
      {
        path: 'survey',
        name: 'WorkingHourProjectSurvey',
        component: () => import('#/views/workinghour/project/survey.vue'),
        meta: {
          title: '需求调研阶段',
          activePath: '/project-manage/my-project',
        },
      },
      {
        path: 'budget',
        name: 'WorkingHourProjectBudget',
        component: () => import('#/views/workinghour/project/budget.vue'),
        meta: {
          title: '预算上报阶段',
          activePath: '/project-manage/my-project',
        },
      },
      {
        path: 'implementation',
        name: 'WorkingHourProjectImplementation',
        component: () => import('#/views/workinghour/project/implementation.vue'),
        meta: {
          title: '项目实施阶段',
          activePath: '/project-manage/my-project',
        },
      },
    ],
  },
  {
    path: '/project-plan',
    name: 'WorkingHourProjectPlan',
    meta: {
      title: '项目计划',
      hideInMenu: true,
      redirect: '/project-plan/milestones',
    },
    children: [
      {
        path: 'milestones',
        name: 'WorkingHourPlanMilestones',
        component: () => import('#/views/workinghour/plan/milestone.vue'),
        meta: {
          title: '里程碑管理',
          activePath: '/project-plan/milestones',
        },
      },
      {
        path: 'detail',
        name: 'WorkingHourPlanDetail',
        component: () => import('#/views/workinghour/plan/detail-plan.vue'),
        meta: {
          title: '详细计划',
          activePath: '/project-plan/detail',
        },
      },
      {
        path: 'members',
        name: 'WorkingHourPlanMembers',
        component: () => import('#/views/workinghour/plan/members.vue'),
        meta: {
          title: '项目成员',
          activePath: '/project-plan/members',
        },
      },
      {
        path: 'categories',
        name: 'WorkingHourPlanCategories',
        component: () => import('#/views/workinghour/plan/categories.vue'),
        meta: {
          title: '任务类别',
          activePath: '/project-plan/categories',
        },
      },
      {
        path: 'calendar',
        name: 'WorkingHourPlanCalendar',
        component: () => import('#/views/workinghour/plan/calendar.vue'),
        meta: {
          title: '工作日历',
          activePath: '/project-plan/calendar',
        },
      },
    ],
  },
  {
    path: '/task-manage',
    name: 'WorkingHourTaskManage',
    meta: {
      title: '任务管理',
      hideInMenu: true,
      redirect: '/task-manage/publish',
    },
    children: [
      {
        path: 'publish',
        name: 'WorkingHourTaskPublish',
        component: () => import('#/views/workinghour/task/publish.vue'),
        meta: {
          title: '任务发布管理',
          activePath: '/task-manage/publish',
        },
      },
      {
        path: 'publish-form',
        name: 'WorkingHourTaskPublishForm',
        component: () => import('#/views/workinghour/task/publish-form.vue'),
        meta: {
          title: '任务发布表单',
          activePath: '/task-manage/publish',
          hideInMenu: true,
        },
      },
      {
        path: 'claim',
        name: 'WorkingHourTaskClaim',
        component: () => import('#/views/workinghour/task/claim.vue'),
        meta: {
          title: '任务认领大厅',
          activePath: '/task-manage/claim',
        },
      },
      {
        path: 'my-tasks',
        name: 'WorkingHourMyTasks',
        component: () => import('#/views/workinghour/task/my-tasks.vue'),
        meta: {
          title: '我的任务',
          activePath: '/task-manage/my-tasks',
        },
      },
      {
        path: 'detail',
        name: 'WorkingHourTaskDetail',
        component: () => import('#/views/workinghour/task/detail.vue'),
        meta: {
          title: '任务详情',
          activePath: '/task-manage/my-tasks',
        },
      },
      {
        path: 'stats',
        name: 'WorkingHourTaskStats',
        component: () => import('#/views/workinghour/task/stats.vue'),
        meta: {
          title: '工时统计',
          activePath: '/task-manage/stats',
        },
      },
    ],
  },
  {
    path: '/workinghour-statistics',
    name: 'WorkingHourStatistics',
    meta: {
      title: '统计分析',
      hideInMenu: true,
      redirect: '/workinghour-statistics/dashboard',
    },
    children: [
      {
        path: 'dashboard',
        name: 'WorkingHourStatisticsDashboard',
        component: () => import('#/views/workinghour/statistics/dashboard.vue'),
        meta: {
          title: '统计看板',
          activePath: '/workinghour-statistics/dashboard',
        },
      },
      {
        path: 'management',
        name: 'WorkingHourStatisticsManagement',
        component: () => import('#/views/workinghour/statistics/management.vue'),
        meta: {
          title: '统计管理',
          activePath: '/workinghour-statistics/management',
        },
      },
    ],
  },
];

export default routes;
