import { combineReducers } from 'redux';
import fileListReducer from './file_list_reducer';
import fileDataReducer from './file_data_reducer';
import currentUserReducer from './current_user_reducer';
import authMessageReducer from './auth_message_reducer';
import companyReducer from './company_reducer';
import userReducer from './user_reducer';
import usersReducer from './users_reducer';
import socketReducer from './socket_reducer';
import selectedModuleReducer from './selected_module_reducer';
import companyGroupReducer from './company_group_reducer';
import groupLevelReducer from './group_level_reducer';
import modulesReducer from './modules_reducer';

const rootReducer = combineReducers({
  auth_message: authMessageReducer,
  company_group: companyGroupReducer,
  company_list: companyReducer,
  current_user: currentUserReducer,
  file_data: fileDataReducer,
  file_list: fileListReducer,
  group_level: groupLevelReducer,
  modules: modulesReducer,
  selected_module: selectedModuleReducer,
  socket: socketReducer,
  user: userReducer,
  users: usersReducer
});

export default rootReducer;