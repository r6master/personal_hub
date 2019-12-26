import axios from 'axios';
import io from 'socket.io-client';
import * as types from './types';

const token = localStorage.getItem('token');

export const userSignUp = (values, callback) => async dispatch => {
  dispatch({ type: types.USER_SIGNUP_REQUEST, payload: true });
  try {
    const request = await axios.post('/api/signup', values);
    const { data } = request;
    dispatch({ type: types.USER_SIGNUP_SUCCESS, payload: data });
    localStorage.setItem('token', data.token);
    callback();
  } catch (err) {
    const { response: { data } } = err;
    dispatch({ type: types.USER_SIGNUP_FAIL, payload: data });
  }
};

export const userLogin = (values, callback) => async dispatch => {
  dispatch({ type: types.USER_LOGIN_REQUEST, payload: true });
  try {
    const request = await axios.post('/api/login', values);
    const { data } = request;
    dispatch({ type: types.USER_LOGIN_SUCCESS, payload: data });
    localStorage.setItem('token', data.token);
    callback();
  } catch (err) {
    const { response: { data } } = err;
    dispatch({ type: types.USER_LOGIN_FAIL, payload: data });
  }
};

export const userLogout = callback => async dispatch => {
  dispatch({ type: types.USER_LOGOUT });
  localStorage.removeItem('token');
  await axios.get('/api/logout');
  callback();
}

export const fetchFileList = type_id => async dispatch => {
  dispatch({ type: types.FETCH_FILE_LIST_REQUEST, payload: true });
  try {
    const request = await axios.get(`/api/files?type_id=${type_id}`, { headers: { Authorization: `Bearer ${token}` } });
    const { data } = request;
    dispatch({ type: types.FETCH_FILE_LIST_SUCCESS, payload: data });
  } catch (err) {
    dispatch({ type: types.FETCH_FILE_LIST_FAIL, payload: err });
  }
};

export const fetchFileData = file => dispatch => {
  dispatch({ type: types.FETCH_FILE_DATA_REQUEST, payload: true });
  try {
    dispatch({ type: types.FETCH_FILE_DATA_SUCCESS, payload: file });
  } catch (err) {
    dispatch({ type: types.FETCH_FILE_DATA_FAIL, payload: err });
  }
};

export const fetchFileTypeId = type_id => ({
  type: types.FETCH_FILE_TYPE_ID,
  payload: type_id
});

export const fetchCurrentUserData = () => async dispatch => {
  dispatch({ type: types.FETCH_CURRENT_USER_REQUEST, payload: true });
  try {
    const request = await axios.get('/api/current_user', { headers: { Authorization: `Bearer ${token}` } });
    const { data } = request;
    dispatch({ type: types.FETCH_CURRENT_USER_SUCCESS, payload: data });
  } catch (err) {
    dispatch({ type: types.FETCH_CURRENT_USER_FAIL, payload: err });
  }
};

export const deleteFile = (type_id, id, callback) => async dispatch => {
  dispatch({ type: types.DELETE_FILE_REQUEST, payload: true });
  try {
    await axios.delete(`/api/files?type_id=${type_id}&id=${id}`, { headers: { Authorization: `Bearer ${token}` } });
    dispatch({ type: types.DELETE_FILE_SUCCESS, payload: id });
    callback();
  } catch (err) {
    const error_msg = err.response.data.detail || err.response.data;
    dispatch({ type: types.DELETE_FILE_FAIL, payload: error_msg });
    callback();
  }
};

export const fetchCompanyList = id => async dispatch => {
  dispatch({ type: types.FETCH_COMPANY_LIST_REQUEST, payload: true });
  if (id === undefined) {
    try {
      const request = await axios.get('/api/company', { headers: { Authorization: `Bearer ${token}` } });
      const { data } = request;
      dispatch({ type: types.FETCH_COMPANY_LIST_SUCCESS, payload: data });
    } catch (err) {
      dispatch({ type: types.FETCH_COMPANY_LIST_FAIL, payload: err });
    }
  } else {
    try {
      const request = await axios.get(`/api/company?id=${id}`, { headers: { Authorization: `Bearer ${token}` } });
      const { data } = request;
      dispatch({ type: types.FETCH_COMPANY_LIST_SUCCESS, payload: data });
    } catch (err) {
      dispatch({ type: types.FETCH_COMPANY_LIST_FAIL, payload: err });
    }
  }
};

export const fetchUsersList = () => async dispatch => {
  dispatch({ type: types.FETCH_USERS_LIST_REQUEST, payload: true });
  try {
    const request = await axios.get('/api/users', { headers: { Authorization: `Bearer ${token}` } });
    dispatch({ type: types.FETCH_USERS_LIST_SUCCESS, payload: request.data });
  } catch (err) {
    dispatch({ type: types.FETCH_USERS_LIST_FAIL, payload: err });
  }
};

export const fetchUser = email => async dispatch => {
  dispatch({ type: types.FETCH_USER_REQUEST, payload: true });
  try {
    const request = await axios.get(`/api/user?email=${email}`, { headers: { Authorization: `Bearer ${token}` } });
    dispatch({ type: types.FETCH_USER_SUCCESS, payload: request.data });
  } catch (err) {
    dispatch({ type: types.FETCH_USER_FAIL, payload: err });
  }
};

export const resetUserData = () => ({
  type: types.RESET_USER_DATA
});

export const saveWebsocketData = () => dispatch => {
  const socket = io.connect();
  dispatch({ type: types.SAVE_WEBSOCKET_DATA, payload: socket });
};

export const selectModule = module => ({
  type: types.SELECT_MODULE,
  payload: module
});

export const fetchCompanyGroup = id => async dispatch => {
  dispatch({ type: types.FETCH_COMPANY_GROUP_REQUEST, payload: true });
  try {
    const request = await axios.get(`/api/company_group?id=${id}`, { headers: { Authorization: `Bearer ${token}` } });
    dispatch({ type: types.FETCH_COMPANY_GROUP_SUCCESS, payload: request.data });
  } catch (err) {
    dispatch({ type: types.FETCH_COMPANY_GROUP_FAIL, payload: err });
  }
};

export const fetchGroupLevel1Data = company_id => async dispatch => {
  try {
    const request = await axios.get(`/api/group_level/1?company_id=${company_id}`, { headers: { Authorization: `Bearer ${token}` } });
    const { data } = request;
    return dispatch({ type: types.FETCH_GROUP_LEVEL_1_DATA, payload: data });
  } catch (err) {
    return console.error(err);
  }
};

export const fetchGroupLevel2Data = groupl1_id => async dispatch => {
  try {
    const request = await axios.get(`/api/group_level/2?group_level_1_id=${groupl1_id}`, { headers: { Authorization: `Bearer ${token}` } });
    const { data } = request;
    return dispatch({ type: types.FETCH_GROUP_LEVEL_2_DATA, payload: data });
  } catch (err) {
    return console.error(err);
  }
};

export const fetchGroupLevel3Data = groupl2_id => async dispatch => {
  try {
    const request = await axios.get(`/api/group_level/3?group_level_2_id=${groupl2_id}`, { headers: { Authorization: `Bearer ${token}` } });
    const { data } = request;
    return dispatch({ type: types.FETCH_GROUP_LEVEL_3_DATA, payload: data });
  } catch (err) {
    return console.error(err);
  }
};

export const fetchGroupLevel4Data = groupl3_id => async dispatch => {
  try {
    const request = await axios.get(`/api/group_level/4?group_level_3_id=${groupl3_id}`, { headers: { Authorization: `Bearer ${token}` } });
    const { data } = request;
    return dispatch({ type: types.FETCH_GROUP_LEVEL_4_DATA, payload: data });
  } catch (err) {
    console.error(err);
  }
};

export const setGroupLevelItem = data => ({
  type: types.SET_GROUP_LEVEL_ITEM,
  payload: data
});

export const resetLevelData = level => ({
  type: types.RESET_LEVEL_DATA,
  payload: level
});