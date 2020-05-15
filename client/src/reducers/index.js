import { combineReducers } from 'redux';
import activePanelReducer from './active_panel_reducer';
import companyGroupReducer from './company_group_reducer';
import companyReducer from './company_reducer';
import currentUserReducer from './current_user_reducer';
import dimmerReducer from './dimmer_reducer';
import fileDataReducer from './file_data_reducer';
import fileListReducer from './file_list_reducer';
import groupLevelReducer from './group_level_reducer';
import jobReducer from './job_reducer';
import jobListReducer from './job_list_reducer';
import openedMenuReducer from './opened_menu_reducer';
import modulesReducer from './modules_reducer';
import selectedModuleReducer from './selected_module_reducer';
import toolsReducer from './tools_reducer';
import usersReducer from './users_reducer';

const rootReducer = combineReducers({
  active_panel: activePanelReducer,
  company_group: companyGroupReducer,
  company_list: companyReducer,
  current_user: currentUserReducer,
  dimmer: dimmerReducer,
  file_data: fileDataReducer,
  file_list: fileListReducer,
  group_level: groupLevelReducer,
  job: jobReducer,
  job_list: jobListReducer,
  modules: modulesReducer,
  opened_menu: openedMenuReducer,
  selected_module: selectedModuleReducer,
  tools: toolsReducer,
  users: usersReducer
});

export default rootReducer;