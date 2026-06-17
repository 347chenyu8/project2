import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/workinghour',
    name: 'WorkingHour',
    meta: {
      title:"工时管理系统",
      hideInMenu: true,
    },
    children: [
      // ======================== 项目管理 ========================
      {
        path: 'project/my',
        name: 'WorkingHourMyProject',
        component: () => import('#/views/workinghour/project/index.vue'),
        meta: {
          title: '我的项目',
          activePath: '/workinghour/project/my',
        },
      },
      {
        path: 'project/approval',
        name: 'WorkingHourProjectApproval',
        component: () => import('#/views/workinghour/project/approval.vue'),
        meta: {
          title: '项目立项管理',
          activePath: '/workinghour/project/approval',
        },
      },
      {
        path: 'project/create',
        name: 'WorkingHourProjectApprovalCreate',
        component: () => import('#/views/workinghour/project/create.vue'),
        meta: {
          title: '项目立项填写',
          activePath: '/workinghour/project/approval',
          hideInMenu: true,
        },
      },
      {
        path: 'project/detail',
        name: 'WorkingHourProjectApprovalDetail',
        component: () => import('#/views/workinghour/project/detail.vue'),
        meta: {
          title: '项目立项详情',
          activePath: '/workinghour/project/approval',
          hideInMenu: true,
        },
      },
      {
        path: 'project/pre-sales',
        name: 'WorkingHourProjectPreSales',
        component: () => import('#/views/workinghour/project/pre-sales.vue'),
        meta: {
          title: '售前阶段',
          activePath: '/workinghour/project/my',
        },
      },
      {
        path: 'project/bidding',
        name: 'WorkingHourProjectBidding',
        component: () => import('#/views/workinghour/project/bidding.vue'),
        meta: {
          title: '投标阶段',
          activePath: '/workinghour/project/my',
        },
      },
      {
        path: 'project/handover',
        name: 'WorkingHourProjectHandover',
        component: () => import('#/views/workinghour/project/handover.vue'),
        meta: {
          title: '项目交接阶段',
          activePath: '/workinghour/project/my',
        },
      },
      {
        path: 'project/survey',
        name: 'WorkingHourProjectSurvey',
        component: () => import('#/views/workinghour/project/survey.vue'),
        meta: {
          title: '需求调研阶段',
          activePath: '/workinghour/project/my',
        },
      },
      {
        path: 'project/budget',
        name: 'WorkingHourProjectBudget',
        component: () => import('#/views/workinghour/project/budget.vue'),
        meta: {
          title: '预算上报阶段',
          activePath: '/workinghour/project/my',
        },
      },
      {
        path: 'project/implementation',
        name: 'WorkingHourProjectImplementation',
        component: () => import('#/views/workinghour/project/implementation.vue'),
        meta: {
          title: '项目实施阶段',
          activePath: '/workinghour/project/my',
        },
      },
      // ======================== 项目计划 ========================
      {
        path: 'plan/milestone',
        name: 'WorkingHourPlanMilestone',
        component: () => import('#/views/workinghour/plan/milestone.vue'),
        meta: {
          title: '里程碑管理',
          activePath: '/workinghour/plan/milestone',
        },
      },
      {
        path: 'plan/detail-plan',
        name: 'WorkingHourPlanDetail',
        component: () => import('#/views/workinghour/plan/detail-plan.vue'),
        meta: {
          title: '详细计划',
          activePath: '/workinghour/plan/detail-plan',
        },
      },
      {
        path: 'plan/members',
        name: 'WorkingHourPlanMembers',
        component: () => import('#/views/workinghour/plan/members.vue'),
        meta: {
          title: '项目成员',
          activePath: '/workinghour/plan/members',
        },
      },
      {
        path: 'plan/categories',
        name: 'WorkingHourPlanCategories',
        component: () => import('#/views/workinghour/plan/categories.vue'),
        meta: {
          title: '任务类别',
          activePath: '/workinghour/plan/categories',
        },
      },
      {
        path: 'plan/calendar',
        name: 'WorkingHourPlanCalendar',
        component: () => import('#/views/workinghour/plan/calendar.vue'),
        meta: {
          title: '工作日历',
          activePath: '/workinghour/plan/calendar',
        },
      },
      // ======================== 任务管理 ========================
      {
        path: 'task/publish',
        name: 'WorkingHourTaskPublish',
        component: () => import('#/views/workinghour/task/publish.vue'),
        meta: {
          title: '任务发布管理',
          activePath: '/workinghour/task/publish',
        },
      },
      {
        path: 'task/create',
        name: 'WorkingHourTaskCreate',
        component: () => import('#/views/workinghour/task/create.vue'),
        meta: {
          title: '任务发布表单',
          activePath: '/workinghour/task/publish',
          hideInMenu: true,
        },
      },
      {
        path: 'task/claim',
        name: 'WorkingHourTaskClaim',
        component: () => import('#/views/workinghour/task/claim.vue'),
        meta: {
          title: '任务认领大厅',
          activePath: '/workinghour/task/claim',
        },
      },
      {
        path: 'task/my',
        name: 'WorkingHourMyTasks',
        component: () => import('#/views/workinghour/task/my-tasks.vue'),
        meta: {
          title: '我的任务',
          activePath: '/workinghour/task/my',
        },
      },
      {
        path: 'task/detail',
        name: 'WorkingHourTaskDetail',
        component: () => import('#/views/workinghour/task/detail.vue'),
        meta: {
          title: '任务详情',
          activePath: '/workinghour/task/my',
          hideInMenu: true,
        },
      },
      {
        path: 'task/stats',
        name: 'WorkingHourTaskStats',
        component: () => import('#/views/workinghour/task/stats.vue'),
        meta: {
          title: '工时统计',
          activePath: '/workinghour/task/stats',
        },
      },
      // ======================== 统计分析 ========================
      {
        path: 'statistics/dashboard',
        name: 'WorkingHourStatisticsDashboard',
        component: () => import('#/views/workinghour/statistics/dashboard.vue'),
        meta: {
          title: '统计看板',
          activePath: '/workinghour/statistics/dashboard',
        },
      },
      {
        path: 'statistics/management',
        name: 'WorkingHourStatisticsManagement',
        component: () => import('#/views/workinghour/statistics/management.vue'),
        meta: {
          title: '统计管理',
          activePath: '/workinghour/statistics/management',
        },
      },
    ],
  },
];

export default routes;
