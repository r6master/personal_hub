// Redux action creators

import axios from 'axios';
import * as types from './types';
import { authorizeRequest, fetchToken } from '../utils/token';
import { getBase64Async } from '../utils/getBase64Async';

export const fetchResourceList =
    ({ keyword, type, page, limit }) =>
    async dispatch => {
        dispatch({ type: types.FETCH_RESOURCE_LIST_REQUEST, payload: true });
        const request = await axios.get(
            `/api/resources?type=${type}&keyword=${keyword}&page=${page}&limit=${limit}`,
            authorizeRequest(),
        );
        const { is_success, result, message } = request.data;
        if (is_success) {
            dispatch({
                type: types.FETCH_RESOURCE_LIST_SUCCESS,
                payload: result,
            });
            return result;
        } else {
            dispatch({ type: types.FETCH_RESOURCE_LIST_FAIL, payload: message });
        }
    };

export const resetResourceList = () => ({
    type: types.RESET_RESOURCE_LIST,
});

export const fetchResourceData = (id, privacy_level) => async dispatch => {
    dispatch({ type: types.FETCH_RESOURCE_DATA_REQUEST, payload: true });
    const request = await axios.get(
        `/api/resource?id=${id}&privacy_level=${privacy_level}`,
        authorizeRequest(),
    );
    const { is_success, resource, message } = request.data;
    if (is_success) {
        return dispatch({ type: types.FETCH_RESOURCE_DATA_SUCCESS, payload: resource });
    } else {
        return dispatch({ type: types.FETCH_RESOURCE_DATA_FAIL, payload: message });
    }
};

export const deleteResource = id => ({
    type: types.DELETE_RESOURCE,
    payload: id,
});

export const resetDeleteResource = () => ({
    type: types.RESET_DELETE_RESOURCE,
    payload: false,
});

export const updateResource = () => ({
    type: types.UPDATE_RESOURCE,
    payload: true,
});

export const resetUpdateResource = () => ({
    type: types.RESET_UPDATE_RESOURCE,
    payload: false,
});

export const resetResourceData = () => ({
    type: types.RESET_RESOURCE_DATA,
});

export const fetchCurrentUserData = () => async dispatch => {
    dispatch({ type: types.FETCH_CURRENT_USER_REQUEST, payload: true });
    const request = await axios.get('/api/current_user', authorizeRequest());
    const { is_success, user, message } = request.data;
    if (is_success) {
        dispatch({ type: types.FETCH_CURRENT_USER_SUCCESS, payload: user });
    } else {
        dispatch({ type: types.FETCH_CURRENT_USER_FAIL, payload: message });
    }
};

export const fetchCompanyList = () => async dispatch => {
    dispatch({ type: types.FETCH_COMPANY_LIST_REQUEST, payload: true });
    const request = await axios.get('/api/companies', authorizeRequest());
    const { is_success, companies, message } = request.data;
    if (is_success) {
        dispatch({ type: types.FETCH_COMPANY_LIST_SUCCESS, payload: companies });
        return companies;
    } else {
        dispatch({ type: types.FETCH_COMPANY_LIST_FAIL, payload: message });
    }
};

export const resetCompanyList = () => ({
    type: types.RESET_COMPANY_LIST,
});

export const addCompanyList = data => ({
    type: types.ADD_COMPANY_LIST,
    payload: data,
});

export const fetchCompanyData = company_id => async dispatch => {
    dispatch({ type: types.FETCH_COMPANY_DATA_REQUEST, payload: true });
    const request = await axios.get(`/api/company?id=${company_id}`, authorizeRequest());
    const { is_success, company, message } = request.data;
    if (is_success) {
        dispatch({ type: types.FETCH_COMPANY_DATA_SUCCESS, payload: company });
    } else {
        dispatch({ type: types.FETCH_COMPANY_DATA_FAIL, payload: message });
    }
};

export const resetCompanyData = () => ({
    type: types.RESET_COMPANY_DATA,
});

export const fetchUserData = id => async dispatch => {
    dispatch({ type: types.FETCH_USER_DATA_REQUEST, payload: true });
    const request = await axios.get(`/api/user?id=${id}`, authorizeRequest());
    const { is_success, user, message } = request.data;
    if (is_success) {
        dispatch({ type: types.FETCH_USER_DATA_SUCCESS, payload: user });
    } else {
        dispatch({ type: types.FETCH_USER_DATA_FAIL, payload: message });
    }
};

export const fetchUsersList = company_id => async dispatch => {
    dispatch({ type: types.FETCH_USERS_LIST_REQUEST, payload: true });
    let request;
    if (company_id || company_id === 'null') {
        request = await axios.get(`/api/users?company_id=${company_id}`, authorizeRequest());
        const { is_success, users, message } = request.data;
        if (is_success) {
            dispatch({ type: types.FETCH_USERS_LIST_SUCCESS, payload: users });
        } else {
            dispatch({ type: types.FETCH_USERS_LIST_FAIL, payload: message });
        }
    } else {
        request = await axios.get('/api/users', authorizeRequest());
        const { is_success, users, message } = request.data;
        if (is_success) {
            dispatch({ type: types.FETCH_USERS_LIST_SUCCESS, payload: users });
        } else {
            dispatch({ type: types.FETCH_USERS_LIST_FAIL, payload: message });
        }
    }
};

export const resetUsersList = () => ({
    type: types.RESET_USERS_LIST,
});

export const selectModule = (name, id) => ({
    type: types.SELECT_MODULE,
    payload: {
        name,
        id,
    },
});

export const fetchCompanyModules = company_id => async dispatch => {
    dispatch({ type: types.FETCH_COMPANY_MODULES_REQUEST, payload: true });
    const request = await axios.get(
        `/api/company_module?company_id=${company_id}`,
        authorizeRequest(),
    );
    const { is_success, message, company_modules } = request.data;
    if (is_success) {
        dispatch({
            type: types.FETCH_COMPANY_MODULES_SUCCESS,
            payload: company_modules,
        });
    } else {
        dispatch({ type: types.FETCH_COMPANY_MODULES_FAIL, payload: message });
    }
};

export const fetchModules = () => async dispatch => {
    dispatch({ type: types.FETCH_MODULES_REQUEST, payload: true });
    const request = await axios.get('/api/modules', authorizeRequest());
    const { is_success, modules, message } = request.data;
    if (is_success) {
        dispatch({ type: types.FETCH_MODULES_SUCCESS, payload: modules });
    } else {
        dispatch({ type: types.FETCH_MODULES_FAIL, payload: message });
    }
};

export const fetchGuideList =
    ({ keyword, type, privacy_level, page, limit }) =>
    async dispatch => {
        dispatch({ type: types.FETCH_GUIDE_LIST_REQUEST, payload: true });
        const request = await axios.get(
            `/api/guides?type=${type}&privacy_level=${privacy_level}&keyword=${keyword}&page=${page}&limit=${limit}`,
            authorizeRequest(),
        );
        const { is_success, result, message } = request.data;
        if (is_success) {
            dispatch({
                type: types.FETCH_GUIDE_LIST_SUCCESS,
                payload: result,
            });
            return result;
        } else {
            dispatch({ type: types.FETCH_GUIDE_LIST_FAIL, payload: message });
        }
    };

export const resetGuideList = () => ({
    type: types.RESET_GUIDE_LIST,
});

export const fetchGuideData = (guide_id, report_id) => async dispatch => {
    dispatch({ type: types.FETCH_GUIDE_DATA_REQUEST, payload: true });
    let request;
    let payload;
    if (report_id) {
        request = await axios.get(
            `/api/report?id=${report_id}&guide_id=${guide_id}`,
            authorizeRequest(),
        );
        const {
            is_success,
            guide,
            report: { creator_id, results, guide_id: report_guide_id },
            message,
        } = request.data;
        if (is_success) {
            const reportData = {
                ...guide,
                creator_id,
                guide_id: report_guide_id,
                steps: guide.steps.map(step => ({
                    ...step,
                    tasks: step.tasks.map(task => ({
                        ...task,
                        actions: task.actions.map(action => {
                            const action_result = results.find(
                                ({ action_id }) => action_id === action.id,
                            );
                            return {
                                ...action,
                                result: action_result ? action_result.result : null,
                            };
                        }),
                    })),
                })),
            };
            payload = reportData;
            dispatch({
                type: types.FETCH_GUIDE_DATA_SUCCESS,
                payload,
            });
            return payload;
        } else {
            dispatch({ type: types.FETCH_GUIDE_DATA_FAIL, payload: message });
        }
    } else {
        request = await axios.get(`/api/guide?id=${guide_id}`, authorizeRequest());
        const { is_success, guide, message } = request.data;
        if (is_success) {
            console.table(guide);
            payload = guide;
            dispatch({
                type: types.FETCH_GUIDE_DATA_SUCCESS,
                payload,
            });
            return payload;
        } else {
            dispatch({ type: types.FETCH_GUIDE_DATA_FAIL, payload: message });
        }
    }
};

export const deleteGuide = id => ({
    type: types.DELETE_GUIDE,
    payload: id,
});

export const resetDeleteGuide = () => ({
    type: types.RESET_DELETE_GUIDE,
    payload: false,
});

export const resetGuideData = () => ({
    type: types.RESET_GUIDE_DATA,
});

export const changeGuideInput = (value, type) => ({
    type: types.CHANGE_GUIDE_INPUT,
    payload: {
        type,
        value,
    },
});

export const changeWarningInput = (value, type) => ({
    type: types.CHANGE_WARNING_INPUT,
    payload: {
        type,
        value,
    },
});

export const addGuideAttach = file => async dispatch => {
    const preview = await getBase64Async(file);
    dispatch({
        type: types.ADD_GUIDE_ATTACH,
        payload: {
            file,
            preview,
        },
    });
};

export const deleteGuideAttach = uid => ({
    type: types.DELETE_GUIDE_ATTACH,
    payload: uid,
});

export const addGuideAttachFromServer = file => ({
    type: types.ADD_GUIDE_ATTACH_FROM_SERVER,
    payload: file,
});

export const addWarningAttach = file => async dispatch => {
    const preview = await getBase64Async(file);
    dispatch({
        type: types.ADD_WARNING_ATTACH,
        payload: {
            file,
            preview,
        },
    });
};

export const deleteWarningAttach = uid => ({
    type: types.DELETE_WARNING_ATTACH,
    payload: uid,
});

export const addWarningAttachFromServer = file => ({
    type: types.ADD_WARNING_ATTACH_FROM_SERVER,
    payload: file,
});

export const addStep = index => ({
    type: types.ADD_STEP,
    payload: index,
});

export const deleteStep = index => ({
    type: types.DELETE_STEP,
    payload: index,
});

export const addTask = (stepSequence, taskSequence) => ({
    type: types.ADD_TASK,
    payload: {
        stepSequence,
        taskSequence,
    },
});

export const deleteTask = (stepSequence, taskIndex) => ({
    type: types.DELETE_TASK,
    payload: {
        stepSequence,
        taskIndex,
    },
});

export const addAction = (stepSequence, taskSequence, index) => ({
    type: types.ADD_ACTION,
    payload: {
        stepSequence,
        taskSequence,
        actionIndex: index,
    },
});

export const deleteAction = (stepSequence, taskSequence, index) => ({
    type: types.DELETE_ACTION,
    payload: {
        stepSequence,
        taskSequence,
        actionIndex: index,
    },
});

export const addStepAttach = (file, sequence) => async dispatch => {
    const preview = await getBase64Async(file);
    dispatch({
        type: types.ADD_STEP_ATTACH,
        payload: {
            file,
            preview,
            sequence,
        },
    });
};

export const deleteAllStepAttach = sequence => ({
    type: types.DELETE_ALL_STEP_ATTACH,
    payload: sequence,
});

export const deleteStepAttach = (uid, sequence) => ({
    type: types.DELETE_STEP_ATTACH,
    payload: {
        uid,
        sequence,
    },
});

export const addStepAttachFromServer = (file, sequence) => ({
    type: types.ADD_STEP_ATTACH_FROM_SERVER,
    payload: {
        file,
        sequence,
    },
});

export const addGuideToStep = (guide, sequence) => ({
    type: types.ADD_GUIDE_TO_STEP,
    payload: {
        guide,
        sequence,
    },
});

export const deleteStepGuideUpload = (guide_id, sequence) => ({
    type: types.DELETE_STEP_GUIDE_UPLOAD,
    payload: {
        guide_id,
        sequence,
    },
});

export const changeStepInput = (type, value, sequence) => ({
    type: types.CHANGE_STEP_INPUT,
    payload: {
        sequence,
        type,
        value,
    },
});

export const addTaskAttach = (file, taskSequence, stepSequence) => async dispatch => {
    const preview = await getBase64Async(file);
    dispatch({
        type: types.ADD_TASK_ATTACH,
        payload: {
            file,
            preview,
            taskSequence,
            stepSequence,
        },
    });
};

export const deleteAllTaskAttach = (taskSequence, stepSequence) => ({
    type: types.DELETE_ALL_TASK_ATTACH,
    payload: {
        taskSequence,
        stepSequence,
    },
});

export const deleteTaskAttach = (uid, taskSequence, stepSequence) => ({
    type: types.DELETE_TASK_ATTACH,
    payload: {
        uid,
        taskSequence,
        stepSequence,
    },
});

export const addTaskAttachFromServer = (file, taskSequence, stepSequence) => ({
    type: types.ADD_TASK_ATTACH_FROM_SERVER,
    payload: {
        file,
        taskSequence,
        stepSequence,
    },
});

export const addGuideToTask = (guide, taskSequence, stepSequence) => ({
    type: types.ADD_GUIDE_TO_TASK,
    payload: {
        guide,
        taskSequence,
        stepSequence,
    },
});

export const deleteTaskGuideUpload = (guide_id, taskSequence, stepSequence) => ({
    type: types.DELETE_TASK_GUIDE_UPLOAD,
    payload: {
        guide_id,
        taskSequence,
        stepSequence,
    },
});

export const changeTaskInput = (type, value, taskSequence, stepSequence) => ({
    type: types.CHANGE_TASK_INPUT,
    payload: {
        stepSequence,
        taskSequence,
        type,
        value,
    },
});

export const changeActionInput = (value, actionSequence, taskSequence, stepSequence) => ({
    type: types.CHANGE_ACTION_INPUT,
    payload: {
        actionSequence,
        taskSequence,
        stepSequence,
        value,
    },
});

export const sortSteps = data => ({
    type: types.SORT_STEPS,
    payload: data,
});

export const fetchTools = () => async dispatch => {
    dispatch({ type: types.FETCH_TOOLS_DATA_REQUEST, payload: true });
    const request = await axios.get('/api/tools', authorizeRequest());
    const { is_success, tools, message } = request.data;
    if (is_success) {
        dispatch({ type: types.FETCH_TOOLS_DATA_SUCCESS, payload: tools });
    } else {
        dispatch({ type: types.FETCH_TOOLS_DATA_FAIL, payload: message });
    }
};

export const selectTools = data => ({
    type: types.SELECT_TOOLS,
    payload: data,
});

export const deleteTools = index => ({
    type: types.DELETE_TOOLS,
    payload: index,
});

export const changeToolsInput = (index, value) => ({
    type: types.CHANGE_TOOLS_INPUT,
    payload: {
        index,
        value,
    },
});

export const selectStep = (sequence, index) => ({
    type: types.SELECT_STEP,
    payload: {
        sequence,
        index,
    },
});

export const selectTask = (stepSequence, taskSequence, index) => ({
    type: types.SELECT_TASK,
    payload: {
        stepSequence,
        taskSequence,
        index,
    },
});

export const selectToolbar = type => ({
    type: types.SELECT_TOOLBAR,
    payload: type,
});

export const fetchReportList =
    ({ isMyReport, companyId }) =>
    async dispatch => {
        dispatch({ type: types.FETCH_REPORT_LIST_REQUEST, payload: true });
        let request;
        if (isMyReport) {
            request = await axios.get('/api/my_report', authorizeRequest());
            const { is_success, reports, message } = request.data;
            if (is_success) {
                dispatch({
                    type: types.FETCH_REPORT_LIST_SUCCESS,
                    payload: reports,
                });
            } else {
                dispatch({ type: types.FETCH_REPORT_LIST_FAIL, payload: message });
            }
        } else {
            request = await axios.get(`/api/reports?company_id=${companyId}`, authorizeRequest());
            const { is_success, reports, message } = request.data;
            if (is_success) {
                dispatch({
                    type: types.FETCH_REPORT_LIST_SUCCESS,
                    payload: reports,
                });
            } else {
                dispatch({ type: types.FETCH_REPORT_LIST_FAIL, payload: message });
            }
        }
    };

export const resetReportList = () => ({
    type: types.RESET_REPORT_LIST,
});

export const fetchReportData = id => (dispatch, getState) => {
    const state = getState();
    dispatch({
        type: types.FETCH_REPORT_DATA_SUCCESS,
        payload: {
            reports: state.reports.data,
            id,
        },
    });
};

export const resetReportData = () => ({
    type: types.RESET_REPORT_DATA,
});

export const filterCompanyFromList = id => ({
    type: types.FILTER_COMPANY_FROM_LIST,
    payload: id,
});

export const resetCompanyFilter = id => ({
    type: types.RESET_COMPANY_FILTER,
    payload: id,
});

export const fetchCompanyDomains = company_id => async dispatch => {
    dispatch({ type: types.FETCH_COMPANY_DOMAINS_REQUEST, payload: true });
    const request = await axios.get(
        `/api/company_domain?company_id=${company_id}`,
        authorizeRequest(),
    );
    const { is_success, company_domain, message } = request.data;
    if (is_success) {
        dispatch({
            type: types.FETCH_COMPANY_DOMAINS_SUCCESS,
            payload: company_domain,
        });
    } else {
        dispatch({ type: types.FETCH_COMPANY_DOMAINS_FAIL, payload: message });
    }
};

export const addDomain = data => ({
    type: types.ADD_COMPANY_DOMAIN,
    payload: data,
});

export const deleteDomain = id => ({
    type: types.DELETE_COMPANY_DOMAIN,
    payload: id,
});

export const changeCompanyModules = modules => ({
    type: types.CHANGE_COMPANY_MODULES,
    payload: modules,
});

export const resetDomainList = () => ({
    type: types.RESET_COMPANY_DOMAINS,
});

export const resetCompanyModules = () => ({
    type: types.RESET_COMPANY_MODULES,
});

export const fetchUserGroup = group_id => async dispatch => {
    dispatch({ type: types.FETCH_USER_GROUP_REQUEST, payload: true });
    const request = await axios.get(`/api/user_group?group_id=${group_id}`, authorizeRequest());
    const { is_success, users, message } = request.data;
    if (is_success) {
        dispatch({
            type: types.FETCH_USER_GROUP_SUCCESS,
            payload: users,
        });
    } else {
        dispatch({ type: types.FETCH_USER_GROUP_FAIL, payload: message });
    }
};

export const resetUserGroup = () => ({
    type: types.RESET_USER_GROUP,
});

export const fetchCompanyRoles = company_id => async dispatch => {
    dispatch({ type: types.FETCH_COMPANY_ROLES_REQUEST, payload: true });
    const request = await axios.get(
        `/api/company_roles?company_id=${company_id}`,
        authorizeRequest(),
    );
    const { is_success, message, company_roles } = request.data;
    if (is_success) {
        dispatch({
            type: types.FETCH_COMPANY_ROLES_SUCCESS,
            payload: company_roles,
        });
    } else {
        dispatch({ type: types.FETCH_COMPANY_ROLES_FAIL, payload: message });
    }
};

export const addCompanyRole = formData => async dispatch => {
    const request = await axios.post('/api/company_role', formData, authorizeRequest());
    const { is_success, result } = request.data;
    if (is_success) {
        dispatch({ type: types.ADD_COMPANY_ROLE, payload: result });
    }
    return request;
};

export const deleteCompanyRole = (role_id, company_id) => async dispatch => {
    const request = await axios.delete('/api/company_role', {
        headers: { Authorization: `Bearer ${fetchToken()}` },
        data: { role_id, company_id },
    });
    const { is_success, message } = request.data;
    if (is_success) {
        dispatch({ type: types.DELETE_COMPANY_ROLE, payload: role_id });
    } else {
        return message;
    }
};

export const changeCompanyRoleField = ({ type, id, value }) => ({
    type: types.CHANGE_COMPANY_ROLE_FIELD,
    payload: {
        type,
        id,
        value,
    },
});

export const resetCompanyRoles = () => ({
    type: types.RESET_COMPANY_ROLES,
});

export const fetchPermissions = company_id => async dispatch => {
    dispatch({ type: types.FETCH_PERMISSIONS_REQUEST, payload: true });
    const request = await axios.get(`/api/permission?company_id=${company_id}`, authorizeRequest());
    const { is_success, message, permissions } = request.data;
    if (is_success) {
        dispatch({ type: types.FETCH_PERMISSIONS_SUCCESS, payload: permissions });
    } else {
        dispatch({ type: types.FETCH_PERMISSIONS_FAIL, payload: message });
    }
};

export const resetPermissions = () => ({
    type: types.RESET_PERMISSIONS,
});

export const fetchRolePermissions = company_id => async dispatch => {
    dispatch({ type: types.FETCH_ROLE_PERMISSIONS_REQUEST, payload: true });
    const request = await axios.get(
        `/api/role_permissions?company_id=${company_id}`,
        authorizeRequest(),
    );
    const { is_success, message, role_permissions } = request.data;
    if (is_success) {
        dispatch({
            type: types.FETCH_ROLE_PERMISSIONS_SUCCESS,
            payload: role_permissions,
        });
    } else {
        dispatch({ type: types.FETCH_ROLE_PERMISSIONS_FAIL, payload: message });
    }
};

export const addRolePermissions = ({ role_id, permission_id, permission_name, parent_id }) => ({
    type: types.ADD_ROLE_PERMISSIONS,
    payload: {
        role_id,
        permission_id,
        permission_name,
        parent_id,
    },
});

export const deleteRolePermissions = (role_id, permission_id) => ({
    type: types.DELETE_ROLE_PERMISSIONS,
    payload: {
        role_id,
        permission_id,
    },
});

export const resetRolePermissions = () => ({
    type: types.RESET_ROLE_PERMISSIONS,
});

export const changeCompanyLogoUrl = url => ({
    type: types.CHANGE_COMPANY_LOGO_URL,
    payload: url,
});

export const deleteCompanyLogoUrl = () => ({
    type: types.DELETE_COMPANY_LOGO_URL,
});

export const changeUserProfileUrl = url => ({
    type: types.CHANGE_USER_PROFILE_URL,
    payload: url,
});

export const deleteUserProfileUrl = () => ({
    type: types.DELETE_USER_PROFILE_URL,
});

export const changeCompanyGroupLevel = level => ({
    type: types.CHANGE_COMPANY_GROUP_LEVEL,
    payload: level,
});

export const removeUser = id => ({
    type: types.REMOVE_USER,
    payload: id,
});

export const addUserToGroup = data => ({
    type: types.ADD_USER_TO_GROUP,
    payload: data,
});

export const removeUserFromGroup = id => ({
    type: types.REMOVE_USER_FROM_GROUP,
    payload: id,
});

export const changeUserRole = (user_id, role_name, role_id) => ({
    type: types.CHANGE_USER_ROLE,
    payload: { user_id, role_name, role_id },
});

export const fetchGuideGroup = guide_id => async dispatch => {
    let result = [];
    dispatch({ type: types.FETCH_GUIDE_GROUP_REQUEST, payload: true });
    const request = await axios.get(
        `/api/guide_group_info?guide_id=${guide_id}`,
        authorizeRequest(),
    );
    const { is_success, groups, message } = request.data;
    if (is_success) {
        groups.forEach(element => result.push(element.group_id));
        dispatch({ type: types.FETCH_GUIDE_GROUP_SUCCESS, payload: result });
    } else {
        dispatch({ type: types.FETCH_GUIDE_GROUP_FAIL, payload: message });
    }
};

export const changeGuideGroup = data => ({
    type: types.CHANGE_GUIDE_GROUP,
    payload: data,
});

export const resetGuideGroup = () => ({
    type: types.RESET_GUIDE_GROUP,
});

export const fetchResourceGroup = resource_id => async dispatch => {
    let result = [];
    dispatch({ type: types.FETCH_RESOURCE_GROUP_REQUEST, payload: true });
    const request = await axios.get(
        `/api/resource_group_info?resource_id=${resource_id}`,
        authorizeRequest(),
    );
    const { is_success, resource_groups, message } = request.data;
    if (is_success) {
        resource_groups.forEach(element => result.push(element.group_id));
        dispatch({
            type: types.FETCH_RESOURCE_GROUP_SUCCESS,
            payload: result,
        });
    } else {
        dispatch({ type: types.FETCH_RESOURCE_GROUP_FAIL, payload: message });
    }
};

export const changeResourceGroup = data => ({
    type: types.CHANGE_RESOURCE_GROUP,
    payload: data,
});

export const resetResourceGroup = () => ({
    type: types.RESET_RESOURCE_GROUP,
});

export const modifyGuide = () => ({
    type: types.MODIFY_GUIDE,
    payload: true,
});

export const saveModifyGuide = () => ({
    type: types.SAVE_MODIFY_GUIDE,
    payload: false,
});

export const cancelModifyGuide = () => ({
    type: types.CANCEL_MODIFY_GUIDE,
    payload: false,
});

export const setGuideMode = type => ({
    type: types.SET_GUIDE_MODE,
    payload: type,
});

export const addGroup = (data, level) => ({
    type: types.ADD_GROUP,
    payload: { data, level },
});

export const fetchAssignableGuideList = company_id => async dispatch => {
    dispatch({ type: types.FETCH_ASSIGNABLE_GUIDE_LIST_REQUEST, payload: true });
    const request = await axios.get(
        `/api/assignable_guides?company_id=${company_id}`,
        authorizeRequest(),
    );
    const { is_success, guides, message } = request.data;
    if (is_success) {
        return dispatch({
            type: types.FETCH_ASSIGNABLE_GUIDE_LIST_SUCCESS,
            payload: guides,
        });
    } else {
        dispatch({ type: types.FETCH_ASSIGNABLE_GUIDE_LIST_FAIL, payload: message });
    }
};

export const resetAssignableGuideList = () => ({
    type: types.RESET_ASSIGNABLE_GUIDE_LIST,
});

export const fetchAssignableGuideData = id => async dispatch => {
    dispatch({ type: types.FETCH_ASSIGNABLE_GUIDE_DATA_REQUEST, payload: true });
    const request = await axios.get(`/api/assignable_guide?id=${id}`, authorizeRequest());
    const { is_success, guide, message } = request.data;
    if (is_success) {
        return dispatch({
            type: types.FETCH_ASSIGNABLE_GUIDE_DATA_SUCCESS,
            payload: guide,
        });
    } else {
        return dispatch({
            type: types.FETCH_ASSIGNABLE_GUIDE_DATA_FAIL,
            payload: message,
        });
    }
};

export const resetAssignableGuideData = () => ({
    type: types.RESET_ASSIGNABLE_GUIDE_DATA,
});

export const fetchAssignedGuideUsers = guide_id => async dispatch => {
    dispatch({
        type: types.FETCH_ASSIGNED_GUIDE_USERS_DATA_REQUEST,
        payload: true,
    });
    const request = await axios.get(`/api/assigned_guide_users?id=${guide_id}`, authorizeRequest());
    const { is_success, users, message } = request.data;
    if (is_success) {
        dispatch({
            type: types.FETCH_ASSIGNED_GUIDE_USERS_DATA_SUCCESS,
            payload: users,
        });
    } else {
        dispatch({
            type: types.FETCH_ASSIGNED_GUIDE_USERS_DATA_FAIL,
            payload: message,
        });
    }
};

export const resetAssignedGuideUsersData = () => ({
    type: types.RESET_ASSIGNED_GUIDE_USERS_DATA,
});

export const assignGuideToUser = data => ({
    type: types.ASSIGN_GUIDE_TO_USER,
    payload: data,
});

export const resetIsGuideAssigned = () => ({
    type: types.RESET_IS_GUIDE_ASSIGNED,
});

export const updateAssignedGuide = data => ({
    type: types.UPDATE_ASSIGNED_GUIDE,
    payload: data,
});

export const removeAssignedGuideFromUser = id => ({
    type: types.REMOVE_ASSIGNED_GUIDE_FROM_USER,
    payload: id,
});

export const resetIsGuideRemoved = () => ({
    type: types.RESET_IS_GUIDE_REMOVED,
});

export const fetchMyJobList = () => async dispatch => {
    dispatch({ type: types.FETCH_MY_JOB_LIST_REQUEST, payload: true });
    const request = await axios.get('/api/jobs', authorizeRequest());
    const { is_success, jobs, message } = request.data;
    if (is_success) {
        return dispatch({
            type: types.FETCH_MY_JOB_LIST_SUCCESS,
            payload: jobs,
        });
    } else {
        dispatch({ type: types.FETCH_MY_JOB_LIST_FAIL, payload: message });
    }
};

export const resetMyJobList = () => ({
    type: types.RESET_MY_JOB_LIST,
});

export const fetchMyJobData = id => async dispatch => {
    dispatch({ type: types.FETCH_MY_JOB_DATA_REQUEST, payload: true });
    const request = await axios.get(`/api/job?id=${id}`, authorizeRequest());
    const { is_success, job, message } = request.data;
    if (is_success) {
        const timeFinished = await axios.get(
            `/api/report_time_finish?id=${id}`,
            authorizeRequest(),
        );
        if (timeFinished.data.is_success) {
            dispatch({
                type: types.FETCH_MY_JOB_DATA_SUCCESS,
                payload: { ...job, time_finished: timeFinished.data.times },
            });
        } else {
            dispatch({ type: types.FETCH_MY_JOB_DATA_FAIL, payload: timeFinished.data.message });
        }
    } else {
        dispatch({ type: types.FETCH_MY_JOB_DATA_FAIL, payload: message });
    }
};

export const resetMyJobData = () => ({
    type: types.RESET_MY_JOB_DATA,
});

export const fetchNotificationsFromFirebase = is_display_read => async dispatch => {
    const request = await axios.get(
        `/api/inapp_notis?is_display_read=${is_display_read}`,
        authorizeRequest(),
    );
    const { is_success, result, message } = request.data;
    if (is_success) {
        dispatch({
            type: types.FETCH_NOTIFICATIONS_FROM_FIREBASE,
            payload: {
                data: result.notifications,
                unreadCount: result.total_count,
            },
        });
    } else {
        dispatch({ type: types.FETCH_RESOURCE_LIST_FAIL, payload: message });
    }
};

export const fetchDailyReports = formData => async dispatch => {
    dispatch({ type: types.FETCH_DAILY_REPORTS_REQUEST, payload: true });
    const request = await axios.post('/api/daily_report', formData);
    const { is_success, report, message } = request.data;
    if (is_success) {
        dispatch({
            type: types.FETCH_DAILY_REPORTS_SUCCESS,
            payload: report,
        });
    } else {
        dispatch({ type: types.FETCH_DAILY_REPORTS_FAIL, payload: message });
    }
};

export const resetDailyReports = () => ({
    type: types.RESET_DAILY_REPORTS,
});

export const fetchDailyProgress = formData => async dispatch => {
    dispatch({ type: types.FETCH_DAILY_PROGRESS_REQUEST, payload: true });
    const request = await axios.post('/api/daily_progress', formData);
    const { is_success, progress, message } = request.data;
    if (is_success) {
        dispatch({
            type: types.FETCH_DAILY_PROGRESS_SUCCESS,
            payload: progress,
        });
    } else {
        dispatch({ type: types.FETCH_DAILY_PROGRESS_FAIL, payload: message });
    }
};

export const resetDailyProgress = () => ({
    type: types.RESET_DAILY_PROGRESS,
});

export const fetchAbnormalReports = company_id => async dispatch => {
    dispatch({ type: types.FETCH_ABNORMAL_REPORTS_LIST_REQUEST, payload: true });
    const request = await axios.get(
        `/api/abnormal_reports?company_id=${company_id}`,
        authorizeRequest(),
    );
    const { is_success, reports, message } = request.data;
    if (is_success) {
        dispatch({
            type: types.FETCH_ABNORMAL_REPORTS_LIST_SUCCESS,
            payload: reports,
        });
    } else {
        dispatch({ type: types.FETCH_ABNORMAL_REPORTS_LIST_FAIL, payload: message });
    }
};

export const resetAbnormalReports = () => ({
    type: types.RESET_ABNORMAL_REPORTS_LIST,
});

export const fetchAbnormalReport = data => ({
    type: types.FETCH_ABNORMAL_REPORT,
    payload: data,
});

export const resetAbnormalReport = () => ({
    type: types.RESET_ABNORMAL_REPORT,
});

export const fetchAiLearnReports = company_id => async dispatch => {
    dispatch({ type: types.FETCH_AI_LEARN_REPORTS_REQUEST, payload: true });
    const request = await axios.get(
        `/api/ai_learn_reports?company_id=${company_id}`,
        authorizeRequest(),
    );
    const { is_success, reports, message } = request.data;
    if (is_success) {
        dispatch({
            type: types.FETCH_AI_LEARN_REPORTS_SUCCESS,
            payload: reports,
        });
    } else {
        dispatch({ type: types.FETCH_AI_LEARN_REPORTS_FAIL, payload: message });
    }
};

export const resetAiLearnReports = () => ({
    type: types.RESET_AI_LEARN_REPORTS,
});

export const setDefaultGuidePrivacyLevel = privacy_level_id => ({
    type: types.SET_DEFAULT_GUIDE_PRIVACY_LEVEL,
    payload: privacy_level_id,
});

export const fetchAttachableResourcesList = group => async dispatch => {
    dispatch({
        type: types.FETCH_ATTACHABLE_RESOURCES_LIST_REQUEST,
        payload: true,
    });
    const request = await axios.get(`/api/attachable_resources?group=${group}`, authorizeRequest());
    const { is_success, resources, message } = request.data;
    if (is_success) {
        dispatch({
            type: types.FETCH_ATTACHABLE_RESOURCES_LIST_SUCCESS,
            payload: resources,
        });
    } else {
        dispatch({
            type: types.FETCH_ATTACHABLE_RESOURCES_LIST_FAIL,
            payload: message,
        });
    }
};

export const resetAttachableResourcesList = () => ({
    type: types.RESET_ATTACHABLE_RESOURCES_LIST,
});

export const updateIsCompanyAdmin = data => ({
    type: types.UPDATE_IS_COMPANY_ADMIN,
    payload: data,
});

export const changeGuideAttachTitle = ({ uid, title }) => ({
    type: types.CHANGE_GUIDE_ATTACH_TITLE,
    payload: {
        uid,
        title,
    },
});

export const changeWarningAttachTitle = ({ uid, title }) => ({
    type: types.CHANGE_WARNING_ATTACH_TITLE,
    payload: {
        uid,
        title,
    },
});

export const changeStepAttachTitle = ({ sequence, uid, title }) => ({
    type: types.CHANGE_STEP_ATTACH_TITLE,
    payload: {
        sequence,
        uid,
        title,
    },
});

export const changeTaskAttachTitle = ({ taskSequence, stepSequence, uid, title }) => ({
    type: types.CHANGE_TASK_ATTACH_TITLE,
    payload: {
        taskSequence,
        stepSequence,
        uid,
        title,
    },
});

export const fetchPersonalUsageChartData = (user_id, year, month) => async dispatch => {
    dispatch({ type: types.FETCH_PERSONAL_USAGE_CHART_REQUEST, payload: true });

    const request = await axios.get(
        `/api/personal_usage?user_id=${user_id}&year=${year}&month=${month}`,
        authorizeRequest(),
    );
    const { is_success, chart_type, message } = request.data;
    if (is_success) {
        dispatch({ type: types.FETCH_PERSONAL_USAGE_CHART_SUCCESS, payload: chart_type });
    } else {
        dispatch({ type: types.FETCH_PERSONAL_USAGE_CHART_FAIL, payload: message });
    }
};

export const fetchPersonalUsageData = (user_id, year, month) => async dispatch => {
    dispatch({ type: types.FETCH_PERSONAL_USAGE_REQUEST, payload: true });

    const request = await axios.get(
        `/api/personal_usage?user_id=${user_id}&year=${year}&month=${month}`,
        authorizeRequest(),
    );
    const { is_success, bar_type, chart_type, message } = request.data;
    if (is_success) {
        dispatch({ type: types.FETCH_PERSONAL_USAGE_SUCCESS, payload: { bar_type, chart_type } });
    } else {
        dispatch({ type: types.FETCH_PERSONAL_USAGE_FAIL, payload: message });
    }
};

export const fetchCompanyUsageChartData = (company_id, user_id, year, month) => async dispatch => {
    dispatch({ type: types.FETCH_COMPANY_USAGE_CHART_REQUEST, payload: true });

    const request = await axios.get(
        `/api/company_usage?company_id=${company_id}&user_id=${user_id}&year=${year}&month=${month}`,
        authorizeRequest(),
    );
    //returned data from Usage API
    const { is_success, chart_type, message } = request.data;
    if (is_success) {
        dispatch({ type: types.FETCH_COMPANY_USAGE_CHART_SUCCESS, payload: chart_type });
    } else {
        dispatch({ type: types.FETCH_COMPANY_USAGE_CHART_FAIL, payload: message });
    }
};
export const fetchCompanyUsageData = (company_id, user_id, year, month) => async dispatch => {
    dispatch({ type: types.FETCH_COMPANY_USAGE_REQUEST, payload: true });

    const request = await axios.get(
        `/api/company_usage?company_id=${company_id}&user_id=${user_id}&year=${year}&month=${month}`,
        authorizeRequest(),
    );
    //returned data from Usage API
    const { is_success, bar_type, chart_type, message } = request.data;
    if (is_success) {
        dispatch({ type: types.FETCH_COMPANY_USAGE_SUCCESS, payload: { bar_type, chart_type } });
    } else {
        dispatch({ type: types.FETCH_COMPANY_USAGE_FAIL, payload: message });
    }
};

export const resetCompanyUsageData = () => ({
    type: types.RESET_COMPANY_USAGE,
});

export const resetPersonalUsageData = () => ({
    type: types.RESET_PERSONAL_USAGE,
});

export const updateIsBanned = data => ({
    type: types.UPDATE_IS_BANNED,
    payload: data,
});

export const addGuideAiLearn = data => ({
    type: types.ADD_GUIDE_AI_LEARN,
    payload: data,
});

export const removeGuideAiLearn = id => ({
    type: types.REMOVE_GUIDE_AI_LEARN,
    payload: id,
});

export const filterAbnormalReports = value => ({
    type: types.SELECTED_ABNORMAL_REPORTS_FILTER,
    payload: value,
});

export const likeArc = data => async dispatch => {
    dispatch({ type: types.LIKE_ARC_REQUEST, payload: data.guide_id });
    const request1 = await axios.post('/api/guide_like', data, authorizeRequest());
    if (request1.data.is_success) {
        const request2 = await axios.get(
            `/api/guide_like?guide_id=${data.guide_id}`,
            authorizeRequest(),
        );
        if (request2.data.is_success) {
            dispatch({
                type: types.LIKE_ARC_SUCCESS,
                payload: { guide_id: data.guide_id, like_count: request2.data.like_count },
            });
        } else {
            dispatch({ type: types.LIKE_ARC_FAIL, payload: request2.data.message });
        }
    } else {
        dispatch({ type: types.LIKE_ARC_FAIL, payload: request1.data.message });
    }
};

export const unlikeArc = data => async dispatch => {
    dispatch({ type: types.UNLIKE_ARC_REQUEST, payload: data.guide_id });
    const request1 = await axios.delete('/api/guide_like', {
        headers: { Authorization: `Bearer ${fetchToken()}` },
        data,
    });
    if (request1.data.is_success) {
        const request2 = await axios.get(
            `/api/guide_like?guide_id=${data.guide_id}`,
            authorizeRequest(),
        );
        if (request2.data.is_success) {
            dispatch({
                type: types.UNLIKE_ARC_SUCCESS,
                payload: { guide_id: data.guide_id, like_count: request2.data.like_count },
            });
        } else {
            dispatch({ type: types.UNLIKE_ARC_FAIL, payload: request2.data.message });
        }
    } else {
        dispatch({ type: types.UNLIKE_ARC_FAIL, payload: request1.data.message });
    }
};

export const resetGuideLike = () => ({
    type: types.RESET_GUIDE_LIKE,
    payload: false,
});

export const fetchComments = (guide_id, limit) => async dispatch => {
    dispatch({ type: types.FETCH_COMMENTS_REQUEST, payload: true });
    const request = await axios.get(
        `/api/guide_comments?guide_id=${guide_id}&limit=${limit}`,
        authorizeRequest(),
    );
    const { is_success, comments, message } = request.data;
    if (is_success) {
        dispatch({ type: types.FETCH_COMMENTS_SUCCESS, payload: comments });
    } else {
        dispatch({ type: types.FETCH_COMMENTS_FAIL, payload: message });
    }
};

export const resetCommentsList = () => ({
    type: types.RESET_COMMENTS_LIST,
});

export const fetchResourceComments = (resource_id, limit) => async dispatch => {
    dispatch({ type: types.FETCH_RESOURCE_COMMENTS_REQUEST, payload: true });
    const request = await axios.get(
        `/api/resource_comments?resource_id=${resource_id}&limit=${limit}`,
        authorizeRequest(),
    );
    const { is_success, comments, message } = request.data;
    if (is_success) {
        dispatch({
            type: types.FETCH_RESOURCE_COMMENTS_SUCCESS,
            payload: comments,
        });
    } else {
        dispatch({ type: types.FETCH_RESOURCE_COMMENTS_FAIL, payload: message });
    }
};

export const resetResourceCommentsList = () => ({
    type: types.RESET_RESOURCE_COMMENTS_LIST,
});

export const likeResource = data => async dispatch => {
    dispatch({ type: types.LIKE_RESOURCE_REQUEST, payload: data.resource_id });
    const request1 = await axios.post('/api/resource_like', data, authorizeRequest());
    if (request1.data.is_success) {
        const request2 = await axios.get(
            `/api/resource_like?resource_id=${data.resource_id}`,
            authorizeRequest(),
        );
        if (request2.data.is_success) {
            dispatch({
                type: types.LIKE_RESOURCE_SUCCESS,
                payload: { resource_id: data.resource_id, like_count: request2.data.like_count },
            });
        } else {
            dispatch({ type: types.LIKE_RESOURCE_FAIL, payload: request2.data.message });
        }
    } else {
        dispatch({ type: types.LIKE_RESOURCE_FAIL, payload: request1.data.message });
    }
};

export const unlikeResource = data => async dispatch => {
    dispatch({ type: types.UNLIKE_RESOURCE_REQUEST, payload: data.resource_id });
    const request1 = await axios.delete('/api/resource_like', {
        headers: { Authorization: `Bearer ${fetchToken()}` },
        data,
    });
    if (request1.data.is_success) {
        const request2 = await axios.get(
            `/api/resource_like?resource_id=${data.resource_id}`,
            authorizeRequest(),
        );
        if (request2.data.is_success) {
            dispatch({
                type: types.UNLIKE_RESOURCE_SUCCESS,
                payload: { resource_id: data.resource_id, like_count: request2.data.like_count },
            });
        } else {
            dispatch({ type: types.UNLIKE_RESOURCE_FAIL, payload: request2.data.message });
        }
    } else {
        dispatch({ type: types.UNLIKE_RESOURCE_FAIL, payload: request1.data.message });
    }
};

export const resetResourceLike = () => ({
    type: types.RESET_RESOURCE_LIKE,
    payload: false,
});

export const fetchRelatedArc = resource_id => async dispatch => {
    dispatch({ type: types.FETCH_RELATED_ARC_REQUEST, payload: true });
    const request = await axios.get(`/api/related_arc?resource_id=${resource_id}`);
    const { is_success, arcs, message } = request.data;
    if (is_success) {
        dispatch({ type: types.FETCH_RELATED_ARC_SUCCESS, payload: arcs });
    } else {
        dispatch({ type: types.FETCH_RELATED_ARC_FAIL, payload: message });
    }
};

export const resetRelatedArc = () => ({
    type: types.RESET_RELATED_ARC,
});

export const fetchGroupData = id => async dispatch => {
    const createTreeNodes = (data, parent_id) => {
        if (data == null) {
            return;
        }

        let parentGroup = data.filter(element => element.parent_id === parent_id);
        let result = [];

        parentGroup.forEach(element => {
            result.push({
                title: element.name,
                key: element.id,
                children: createTreeNodes(data, element.id),
            });
        });

        return result;
    };

    dispatch({
        type: types.FETCH_GROUP_DATA_REQUEST,
        payload: { fetching: true },
    });
    if (id === null) {
        return dispatch({
            type: types.FETCH_GROUP_DATA_SUCCESS,
            payload: { data: [] },
        });
    }

    const request = await axios.get(`/api/groups?company_id=${id}`, authorizeRequest());
    const { is_success, groups, message } = request.data;
    if (is_success) {
        return dispatch({
            type: types.FETCH_GROUP_DATA_SUCCESS,
            payload: [
                {
                    title: 'ALL',
                    key: 'NULL',
                    children: createTreeNodes(groups, null),
                },
            ],
        });
    } else {
        return dispatch({
            type: types.FETCH_GROUP_DATA_FAIL,
            payload: message,
        });
    }
};

export const setGroupItem = data => ({
    type: types.SET_GROUP_ITEM,
    payload: data,
});

export const resetGroupData = data => ({
    type: types.RESET_GROUP_DATA,
    payload: data,
});

export const resetSelectedGroupItem = () => ({
    type: types.RESET_SELECTED_GROUP_ITEM,
});

export const fetchGroupUserData = id => async dispatch => {
    dispatch({
        type: types.FETCH_GROUP_USER_DATA_REQUEST,
        payload: { fetching: true },
    });
    if (id === null) {
        return dispatch({
            type: types.FETCH_GROUP_USER_DATA_SUCCESS,
            payload: [],
        });
    }

    const request = await axios.get(`/api/group_info_user?group_id=${id}`, authorizeRequest());
    const { is_success, users, message } = request.data;
    if (is_success) {
        return dispatch({
            type: types.FETCH_GROUP_USER_DATA_SUCCESS,
            payload: users,
        });
    } else {
        return dispatch({
            type: types.FETCH_GROUP_USER_DATA_FAIL,
            payload: message,
        });
    }
};

export const setGroupUserItem = data => ({
    type: types.SET_GROUP_USER_ITEM,
    payload: data,
});

export const resetGroupUserData = data => ({
    type: types.RESET_GROUP_USER_DATA,
    payload: data,
});

export const resetSelectedGroupUserItem = () => ({
    type: types.RESET_SELECTED_GROUP_USER_ITEM,
});

export const fetchGroupGuideData = id => async dispatch => {
    dispatch({
        type: types.FETCH_GROUP_GUIDE_DATA_REQUEST,
        payload: { fetching: true },
    });
    if (id === null) {
        return dispatch({
            type: types.FETCH_GROUP_GUIDE_DATA_SUCCESS,
            payload: [],
        });
    }

    const request = await axios.get(`/api/group_info_guide?group_id=${id}`, authorizeRequest());
    const { is_success, guides, message } = request.data;
    if (is_success) {
        return dispatch({
            type: types.FETCH_GROUP_GUIDE_DATA_SUCCESS,
            payload: guides,
        });
    } else {
        return dispatch({
            type: types.FETCH_GROUP_GUIDE_DATA_FAIL,
            payload: message,
        });
    }
};

export const setGroupGuideItem = data => ({
    type: types.SET_GROUP_GUIDE_ITEM,
    payload: data,
});

export const resetGroupGuideData = data => ({
    type: types.RESET_GROUP_GUIDE_DATA,
    payload: data,
});

export const resetSelectedGroupGuideItem = () => ({
    type: types.RESET_SELECTED_GROUP_GUIDE_ITEM,
});

export const fetchGroupAssetData = id => async dispatch => {
    dispatch({
        type: types.FETCH_GROUP_ASSET_DATA_REQUEST,
        payload: { fetching: true },
    });
    if (id === null) {
        return dispatch({
            type: types.FETCH_GROUP_ASSET_DATA_SUCCESS,
            payload: [],
        });
    }

    const request = await axios.get(`/api/group_info_resource?group_id=${id}`, authorizeRequest());
    const { is_success, resources, message } = request.data;
    if (is_success) {
        return dispatch({
            type: types.FETCH_GROUP_ASSET_DATA_SUCCESS,
            payload: resources,
        });
    } else {
        return dispatch({
            type: types.FETCH_GROUP_ASSET_DATA_FAIL,
            payload: message,
        });
    }
};

export const setGroupAssetItem = data => ({
    type: types.SET_GROUP_ASSET_ITEM,
    payload: data,
});

export const resetGroupAssetData = data => ({
    type: types.RESET_GROUP_ASSET_DATA,
    payload: data,
});

export const resetSelectedGroupAssetItem = () => ({
    type: types.RESET_SELECTED_GROUP_ASSET_ITEM,
});

export const changeGroupUserRole = (user_id, role_name) => ({
    type: types.CHANGE_GROUP_USER_ROLE,
    payload: { user_id, role_name },
});

export const fetchGroupDetailData = id => async dispatch => {
    dispatch({
        type: types.FETCH_GROUP_DETAIL_REQUEST,
        payload: { fetching: true },
    });
    if (id === null) {
        return dispatch({
            type: types.FETCH_GROUP_DETAIL_SUCCESS,
            payload: { data: [] },
        });
    }

    const request = await axios.get(`/api/group?id=${id}`, authorizeRequest());
    const { is_success, group, message } = request.data;
    if (is_success) {
        return dispatch({
            type: types.FETCH_GROUP_DETAIL_SUCCESS,
            payload: group,
        });
    } else {
        return dispatch({
            type: types.FETCH_GROUP_DETAIL_FAIL,
            payload: message,
        });
    }
};

export const resetGroupDetailData = () => ({
    type: types.RESET_GROUP_DETAIL,
});

export const setGroupCompanyItem = data => ({
    type: types.SET_GROUP_COMPANY_ITEM,
    payload: data,
});

export const resetGroupCompanyItem = data => ({
    type: types.RESET_GROUP_COMPANY_ITEM,
    payload: data,
});

export const fetchGroupHierarchyData = id => async dispatch => {
    dispatch({
        type: types.FETCH_GROUP_HIERARCHY_REQUEST,
        payload: { fetching: true },
    });
    if (id === null) {
        return dispatch({
            type: types.FETCH_GROUP_HIERARCHY_SUCCESS,
            payload: '',
        });
    }

    const request = await axios.get(`/api/group_hierarchy?group_id=${id}`, authorizeRequest());
    const { is_success, message, path } = request.data;
    if (is_success) {
        return dispatch({
            type: types.FETCH_GROUP_HIERARCHY_SUCCESS,
            payload: path,
        });
    } else {
        return dispatch({
            type: types.FETCH_GROUP_HIERARCHY_FAIL,
            payload: message,
        });
    }
};
export const resetGroupHierarchyData = () => ({
    type: types.RESET_GROUP_HIERARCHY,
});
export const setGroupExpandedKey = data => ({
    type: types.SET_GROUP_EXPANDED_KEY,
    payload: data,
});
export const resetGroupExpandedKey = () => ({
    type: types.RESET_GROUP_EXPANDED_KEY,
});

export const setGroupSelectKey = data => ({
    type: types.SET_GROUP_SELECT_KEY,
    payload: data,
});
export const resetGroupSelectKey = () => ({
    type: types.RESET_GROUP_SELECT_KEY,
});

export const fetchProductData = company_id => async dispatch => {
    const createTreeNodes = (data, parent_id) => {
        if (data == null) {
            return;
        }

        let parentGroup = data.filter(element => element.parent_id === parent_id);
        let result = [];

        parentGroup.forEach(element => {
            result.push({
                title: element.name,
                key: element.id,
                children: createTreeNodes(data, element.id),
            });
        });

        return result;
    };
    dispatch({
        type: types.FETCH_PRODUCT_DATA_REQUEST,
        payload: { fetching: true },
    });
    if (company_id === null) {
        return dispatch({
            type: types.FETCH_PRODUCT_DATA_SUCCESS,
            payload: {},
        });
    }

    const request = await axios.get(`/api/products?company_id=${company_id}`, authorizeRequest());
    const { is_success, message, products } = request.data;
    if (is_success) {
        return dispatch({
            type: types.FETCH_PRODUCT_DATA_SUCCESS,
            payload: [
                {
                    title: 'ALL',
                    key: 'NULL',
                    children: createTreeNodes(products, null),
                },
            ],
        });
    } else {
        return dispatch({
            type: types.FETCH_PRODUCT_DATA_FAIL,
            payload: message,
        });
    }
};

export const resetProductData = () => ({
    type: types.RESET_PRODUCT_DATA,
});

export const setProductCompanyItem = data => ({
    type: types.SET_PRODUCT_COMPANY_ID,
    payload: data,
});

export const resetProductCompanyItem = () => ({
    type: types.RESET_PRODUCT_COMPANY_ID,
});

export const fetchProductItemData = product_id => async dispatch => {
    dispatch({
        type: types.FETCH_PRODUCT_ITEM_REQUEST,
        payload: { fetching: true },
    });
    if (product_id === 'null') {
        return dispatch({
            type: types.FETCH_PRODUCT_ITEM_SUCCESS,
            payload: {},
        });
    }

    if (product_id === 'NULL') {
        return dispatch({
            type: types.FETCH_PRODUCT_ITEM_SUCCESS,
            payload: {},
        });
    }

    const request = await axios.get(`/api/product?id=${product_id}`, authorizeRequest());
    const { is_success, product, message } = request.data;
    if (is_success) {
        return dispatch({
            type: types.FETCH_PRODUCT_ITEM_SUCCESS,
            payload: product,
        });
    } else {
        return dispatch({
            type: types.FETCH_PRODUCT_ITEM_FAIL,
            payload: message,
        });
    }
};

export const resetProductItem = () => ({
    type: types.RESET_PRODUCT_ITEM,
});

export const fetchProductHierarchyData = product_id => async dispatch => {
    dispatch({
        type: types.FETCH_PRODUCT_HIERARCHY_REQUEST,
        payload: { fetching: true },
    });
    if (product_id === null) {
        return dispatch({
            type: types.FETCH_PRODUCT_HIERARCHY_SUCCESS,
            payload: '',
        });
    }

    const request = await axios.get(
        `/api/product_hierarchy?product_id=${product_id}`,
        authorizeRequest(),
    );
    const { is_success, path, message } = request.data;
    if (is_success) {
        return dispatch({
            type: types.FETCH_PRODUCT_HIERARCHY_SUCCESS,
            payload: path,
        });
    } else {
        return dispatch({
            type: types.FETCH_PRODUCT_HIERARCHY_FAIL,
            payload: message,
        });
    }
};

export const resetProductHierarchy = () => ({
    type: types.RESET_PRODUCT_HIERARCHY,
});

export const fetchProductGroupData = product_id => async dispatch => {
    let result = [];
    dispatch({
        type: types.FETCH_PRODUCT_GROUP_REQUEST,
        payload: { fetching: true },
    });
    if (product_id === null) {
        return dispatch({
            type: types.FETCH_PRODUCT_GROUP_SUCCESS,
            payload: { data: [], key: [] },
        });
    }

    const request = await axios.get(
        `/api/product_info_group?product_id=${product_id}`,
        authorizeRequest(),
    );
    const { is_success, groups, message } = request.data;
    if (is_success) {
        groups.forEach(element => result.push(element.group_id));

        return dispatch({
            type: types.FETCH_PRODUCT_GROUP_SUCCESS,
            payload: { data: groups, key: result },
        });
    } else {
        return dispatch({
            type: types.FETCH_PRODUCT_GROUP_FAIL,
            payload: message,
        });
    }
};

export const resetProductGroup = () => ({
    type: types.RESET_PRODUCT_GROUP,
});

export const fetchProductGuideData = product_id => async dispatch => {
    dispatch({
        type: types.FETCH_PRODUCT_GUIDE_REQUEST,
        payload: { fetching: true },
    });
    if (product_id === null) {
        return dispatch({
            type: types.FETCH_PRODUCT_GUIDE_SUCCESS,
            payload: {},
        });
    }

    const request = await axios.get(
        `/api/product_info_guide?product_id=${product_id}`,
        authorizeRequest(),
    );
    const { is_success, guides, message } = request.data;
    if (is_success) {
        return dispatch({
            type: types.FETCH_PRODUCT_GUIDE_SUCCESS,
            payload: guides,
        });
    } else {
        return dispatch({
            type: types.FETCH_PRODUCT_GUIDE_FAIL,
            payload: message,
        });
    }
};

export const resetProductGuide = () => ({
    type: types.RESET_PRODUCT_GUIDE,
});

export const fetchProductAssetData = product_id => async dispatch => {
    dispatch({
        type: types.FETCH_PRODUCT_ASSET_REQUEST,
        payload: { fetching: true },
    });
    if (product_id === null) {
        return dispatch({
            type: types.FETCH_PRODUCT_ASSET_SUCCESS,
            payload: [],
        });
    }

    const request = await axios.get(
        `/api/product_info_resource?product_id=${product_id}`,
        authorizeRequest(),
    );
    const { is_success, resources, message } = request.data;
    if (is_success) {
        return dispatch({
            type: types.FETCH_PRODUCT_ASSET_SUCCESS,
            payload: resources,
        });
    } else {
        return dispatch({
            type: types.FETCH_PRODUCT_ASSET_FAIL,
            payload: message,
        });
    }
};

export const resetProductAsset = () => ({
    type: types.RESET_PRODUCT_ASSET,
});

export const changeProductGroup = data => ({
    type: types.CHANGE_PRODUCT_GROUP,
    payload: data,
});

export const setCompanyID = company_id => ({
    type: types.SET_COMPANY_ID,
    payload: company_id,
});

export const resetCompanyID = () => ({
    type: types.RESET_COMPANY_ID,
});

export const setProductExpandedKey = data => ({
    type: types.SET_PRODUCT_EXPANDED_KEY,
    payload: data,
});
export const resetProductExpandedKey = () => ({
    type: types.RESET_PRODUCT_EXPANDED_KEY,
});

export const setProductID = data => ({
    type: types.SET_PRODUCT_ID,
    payload: data,
});
export const resetProductID = () => ({
    type: types.RESET_PRODUCT_ID,
});
export const setProductSelectKey = data => ({
    type: types.SET_PRODUCT_SELECT_KEY,
    payload: data,
});
export const resetProductSelectKey = () => ({
    type: types.RESET_PRODUCT_SELECT_KEY,
});

export const fetchAssignUserCompanyUsers = (company_id, email) => async dispatch => {
    dispatch({ type: types.FETCH_ASSIGN_USER_COMPANY_REQUEST, payload: true });
    const request = await axios.get(
        `/api/assign_user_company_users?company_id=${company_id}&email=` + email,
        authorizeRequest(),
    );
    const { is_success, users, message } = request.data;
    if (is_success) {
        dispatch({
            type: types.FETCH_ASSIGN_USER_COMPANY_SUCCESS,
            payload: users,
        });
    } else {
        dispatch({ type: types.FETCH_ASSIGN_USER_COMPANY_FAIL, payload: message });
    }
};

export const fetchAssignUserDomainUser = email => async dispatch => {
    dispatch({ type: types.FETCH_ASSIGN_USER_DOMAIN_REQUEST, payload: true });
    const request = await axios.get(
        `/api/assign_user_domain_user?email=${email}`,
        authorizeRequest(),
    );
    const { is_success, users, message } = request.data;
    if (is_success) {
        dispatch({
            type: types.FETCH_ASSIGN_USER_DOMAIN_SUCCESS,
            payload: users,
        });
    } else {
        dispatch({ type: types.FETCH_ASSIGN_USER_DOMAIN_FAIL, payload: message });
    }
};

export const setAssignUserCompany = company_id => ({
    type: types.SET_ASSIGN_USER_COMPANY,
    payload: company_id,
});
export const resetAssignUserCompany = () => ({
    type: types.RESET_ASSIGN_USER_COMPANY,
});
export const resetAssignUserData = () => ({
    type: types.RESET_ASSIGNED_USERS_DATA,
});

export const addSpaceListData = spaces => async dispatch => {
    dispatch({
        type: types.ADD_SPACES,
        payload: spaces,
    });
};

export const setSpaceData = space => async dispatch => {
    dispatch({
        type: types.SET_SPACE,
        payload: space,
    });
};

export const resetSpaceList = () => ({
    type: types.RESET_SPACES,
});

export const changeSpace = space => ({
    type: types.CHANGE_SPACE,
    payload: space,
});

export const updateSpaceUser = user => ({
    type: types.UPDATE_SPACE_USER,
    payload: user,
});

export const removeSpaceUser = user_id => ({
    type: types.REMOVE_SPACE_USER,
    payload: user_id,
});

export const updateSpaceContent = content => ({
    type: types.UPDATE_SPACE_CONTENT,
    payload: content,
});

export const removeSpaceContent = content_id => ({
    type: types.REMOVE_SPACE_CONTENT,
    payload: content_id,
});

export const updateSpaceContentMarkup = markup => ({
    type: types.UPDATE_SPACE_CONTENT_MARKUP,
    payload: markup,
});

export const removeSpaceContentMarkup = markup => ({
    type: types.REMOVE_SPACE_CONTENT_MARKUP,
    payload: markup,
});

export const resetSpaceContentMarkup = content_id => ({
    type: types.RESET_SPACE_CONTENT_MARKUP,
    payload: content_id,
});

export const resetSpace = () => ({
    type: types.RESET_SPACE,
});

export const addSpaceChat = chat => ({
    type: types.ADD_SPACE_CHAT,
    payload: chat,
});

export const confirmSpaceChat = () => ({
    type: types.CONFIRM_SPACE_CHAT,
});

export const resetSpaceChat = () => ({
    type: types.RESET_SPACE_CHAT,
});

export const fetchPrivacyLevelData = () => async dispatch => {
    dispatch({ type: types.FETCH_PRIVACY_LEVEL_DATA_REQUEST, payload: true });
    const request = await axios.get(`/api/privacy_level`, authorizeRequest());
    const { is_success, privacy_level, message } = request.data;
    if (is_success) {
        dispatch({
            type: types.FETCH_PRIVACY_LEVEL_DATA_SUCCESS,
            payload: privacy_level,
        });
    } else {
        dispatch({ type: types.FETCH_PRIVACY_LEVEL_DATA_FAIL, payload: message });
    }
};

export const resetPrivacyLevel = () => ({
    type: types.RESET_PRIVACY_LEVEL_DATA,
});

export const setWebRTCOption = option => ({
    type: types.SET_SPACE_WEB_RTC_OPTION,
    payload: option,
});

export const resetWebRTCOption = () => ({
    type: types.RESET_SPACE_WEB_RTC_OPTION,
});

export const setContentMarkUp = mark_up_data => ({
    type: types.SET_CONTENT_MARK_UP,
    payload: mark_up_data,
});

export const resetContentMarkUp = () => ({
    type: types.RESET_CONTENT_MARK_UP,
});

export const addContentMarkUps = mark_up_data => ({
    type: types.ADD_CONTENT_MARK_UPS,
    payload: mark_up_data,
});

export const setSpaceToolBarOption = spaceToolBar => ({
    type: types.SET_SPACE_TOOL_BAR_OPTION,
    payload: spaceToolBar,
});

export const resetSpaceToolBarOption = () => ({
    type: types.RESET_SPACE_TOOL_BAR_OPTION,
});

export const updateContentMarkUps = mark_up_data => ({
    type: types.UPDATE_CONTENT_MARK_UPS,
    payload: mark_up_data,
});

export const resetContentMarkUps = () => ({
    type: types.RESET_CONTENT_MARK_UPS,
});

export const removeContentMarkUps = markup_id => ({
    type: types.REMOVE_CONTENT_MARK_UPS,
    payload: markup_id,
});

export const setContentControl = controlData => ({
    type: types.SET_CONTENT_CONTROL,
    payload: controlData,
});

export const resetContentControl = () => ({
    type: types.RESET_CONTENT_CONTROL,
});

// content_access_reducer //
export const fetchContentAccess = (type, content_id) => async dispatch => {
    dispatch({ type: types.FETCH_CONTENT_ACCESS_REQUEST, payload: true });
    const request = await axios.get(
        `/api/contents_additional_access?type=${type}&content_id=${content_id}`,
        authorizeRequest(),
    );

    const { is_success, result, message } = request.data;

    if (is_success) {
        dispatch({
            type: types.FETCH_CONTENT_ACCESS_SUCCESS,
            payload: result,
        });
    } else {
        dispatch({ type: types.FETCH_CONTENT_ACCESS_FAIL, payload: message });
    }
};

// export const fetchAssignUserCompanyUsers = (company_id, email) => async dispatch => {
//     dispatch({ type: types.FETCH_ASSIGN_USER_COMPANY_REQUEST, payload: true });
//     const request = await axios.get(
//         `/api/assign_user_company_users?company_id=${company_id}&email=` + email,
//         authorizeRequest(),
//     );
//     const { is_success, users, message } = request.data;
//     if (is_success) {
//         dispatch({
//             type: types.FETCH_ASSIGN_USER_COMPANY_SUCCESS,
//             payload: users,
//         });
//     } else {
//         dispatch({ type: types.FETCH_ASSIGN_USER_COMPANY_FAIL, payload: message });
//     }
// };
