import { combineReducers } from 'redux';
import { reducer as formReducer } from 'redux-form';
import fileListReducer from './file_list_reducer';
import fileDataReducer from './file_data_reducer';
import currentUserReducer from './current_user_reducer';
import authMessageReducer from './auth_message_reducer';
import companyReducer from './company_reducer';
import userReducer from './user_reducer';
import usersReducer from './users_reducer';
import usersWithoutCompanyReducer from './users_without_company_reducer';

const rootReducer = combineReducers({
  form: formReducer,
  file_list: fileListReducer,
  file_data: fileDataReducer,
  current_user: currentUserReducer,
  auth_message: authMessageReducer,
  company_list: companyReducer,
  user: userReducer,
  users: usersReducer,
  users_without_company: usersWithoutCompanyReducer
});

export default rootReducer;