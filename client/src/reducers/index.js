import { combineReducers } from 'redux';
import abnormalReportReducer from './abnormal_report_reducer';
import abnormalReportsReducer from './abnormal_reports_reducer';
import assignableGuideReducer from './assignable_guide_reducer';
import assignableGuidesReducer from './assignable_guides_reducer';
import assignedGuideUsersReducer from './assigned_guide_users_reducer';
import attachableResourcesReducer from './attachable_resources_reducer';
import commentsReducer from './comments_reducer';
import companyGroupReducer from './company_group_reducer';
import companyReducer from './company_reducer';
import companyModulesReducer from './company_modules_reducer';
import companyRolesReducer from './company_roles_reducer';
import companiesReducer from './companies_reducer';
import currentUserReducer from './current_user_reducer';
import companyDomainsReducer from './company_domains_reducer';
import dailyProgressReducer from './daily_progress_reducer';
import dailyReportsReducer from './daily_reports_reducer';
import guideReducer from './guide_reducer';
import guidesReducer from './guides_reducer';
import guideModeReducer from './guide_mode_reducer';
import guideGroupReducer from './guide_group_reducer';
import isModifyingReducer from './is_modifying_reducer';
import aiLearnReportsReducer from './ai_learn_reports_reducer';
import modulesReducer from './modules_reducer';
import myJobReducer from './my_job_reducer';
import myJobsReducer from './my_jobs_reducer';
import notificationsReducer from './notifications_reducer';
import permissionsReducer from './permissions_reducer';
import relatedArcReducer from './related_arc_reducer';
import reportReducer from './report_reducer';
import reportsReducer from './reports_reducer';
import resourcesReducer from './resources_reducer';
import resourceReducer from './resource_reducer';
import resourceCommentsReducer from './resource_comments_reducer';
import resourceGroupReducer from './resource_group_reducer';
import rolePermissionsReducer from './role_permissions_reducer';
import selectedModuleReducer from './selected_module_reducer';
import selectedStepReducer from './selected_step_reducer';
import selectedTaskReducer from './selected_task_reducer';
import selectedToolbarReducer from './selected_toolbar_reducer';
import toolsReducer from './tools_reducer';
import systemUsageReducer from './system_usage_reducer';
import userReducer from './user_reducer';
import userGroupReducer from './user_group_reducer';
import usersReducer from './users_reducer';
import groupReducer from './group_reducer';
import productReducer from './product_reducer';
import assignUserReducer from './assign_group_reducer';
import spaceReducer from './space_reducer';
import companyUsageReducer from './company_usage_reducer';
import personalUsageReducer from './personal_usage_reducer';
import privacyLevelReducer from './privacy_level_reducer';
import contentMarkupReducer from './content_markup_reducer';
import contentMarkupsReducer from './content_markups_reducer';
import contentControlReducer from './content_control_reducer';
import contentAccessReducer from './content_access_reducer';

// combine all the reducers into on rootReducer

// rootReducer structure:
// {
//   abnormal_report: {...},
//   guide: {...},
//   .....
// }

const rootReducer = combineReducers({
    abnormal_report: abnormalReportReducer,
    abnormal_reports: abnormalReportsReducer,
    ai_learn_reports: aiLearnReportsReducer,
    assignable_guide: assignableGuideReducer,
    assignable_guides: assignableGuidesReducer,
    assigned_guide_users: assignedGuideUsersReducer,
    attachable_resources: attachableResourcesReducer,
    comments: commentsReducer,
    company_group: companyGroupReducer,
    company: companyReducer,
    company_domains: companyDomainsReducer,
    company_modules: companyModulesReducer,
    company_roles: companyRolesReducer,
    companies: companiesReducer,
    current_user: currentUserReducer,
    daily_progress: dailyProgressReducer,
    daily_reports: dailyReportsReducer,
    guide: guideReducer,
    guides: guidesReducer,
    guide_group: guideGroupReducer,
    guide_mode: guideModeReducer,
    is_modifying: isModifyingReducer,
    modules: modulesReducer,
    my_job: myJobReducer,
    my_jobs: myJobsReducer,
    notifications: notificationsReducer,
    permissions: permissionsReducer,
    related_arc: relatedArcReducer,
    report: reportReducer,
    reports: reportsReducer,
    resource: resourceReducer,
    resource_comments: resourceCommentsReducer,
    resources: resourcesReducer,
    resource_group: resourceGroupReducer,
    role_permissions: rolePermissionsReducer,
    selected_module: selectedModuleReducer,
    selected_step: selectedStepReducer,
    selected_task: selectedTaskReducer,
    selected_toolbar: selectedToolbarReducer,
    system_usage: systemUsageReducer,
    personal_usage: personalUsageReducer,
    company_usage: companyUsageReducer,
    tools: toolsReducer,
    user: userReducer,
    user_group: userGroupReducer,
    users: usersReducer,
    groups: groupReducer,
    products: productReducer,
    assignUsers: assignUserReducer,
    spaces: spaceReducer,
    privacy_level: privacyLevelReducer,
    content_markup: contentMarkupReducer,
    content_markups: contentMarkupsReducer,
    content_control: contentControlReducer,
    content_access: contentAccessReducer,
});

export default rootReducer;
