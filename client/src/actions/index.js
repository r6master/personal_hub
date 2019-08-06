import axios from 'axios';
import * as types from './types';

export const userSignUp = (values, callback) => async dispatch => {
  dispatch({ type: types.USER_SIGNUP_REQUEST, payload: true });
  try {
    const request = await axios.post('/api/signup', values);
    const { data } = request;
    dispatch({ type: types.USER_SIGNUP_SUCCESS, payload: data });
    callback();
  } catch (error) {
    const { response: { data } } = error;
    dispatch({ type: types.USER_SIGNUP_FAIL, payload: data });
  }
};

export const userLogin = (values, callback) => async dispatch => {
  dispatch({ type: types.USER_LOGIN_REQUEST, payload: true });
  try {
    const request = await axios.post('/api/login', values);
    const { data } = request;
    dispatch({ type: types.USER_LOGIN_SUCCESS, payload: data });
    callback();
  } catch (error) {
    const { response: { data } } = error;
    dispatch({ type: types.USER_LOGIN_FAIL, payload: data });
  }
};

export const fetchFileList = type_id => async dispatch => {
  dispatch({ type: types.FETCH_FILE_LIST_REQUEST, payload: true });
  try {
    const request = await axios.get(`/api/files?type_id=${type_id}`);
    const { data } = request;
    dispatch({ type: types.FETCH_FILE_LIST_SUCCESS, payload: data });
  } catch (error) {
    dispatch({ type: types.FETCH_FILE_LIST_FAIL, payload: error });
  }
};

export const fetchFileData = file => dispatch => {
  dispatch({ type: types.FETCH_FILE_DATA_REQUEST, payload: true });
  try {
    dispatch({ type: types.FETCH_FILE_DATA_SUCCESS, payload: file });
  } catch (error) {
    dispatch({ type: types.FETCH_FILE_DATA_FAIL, payload: error });
  }
};

export const fetchFileTypeId = type_id => ({
  type: types.FETCH_FILE_TYPE_ID,
  payload: type_id
});

export const fetchCurrentUserData = () => async dispatch => {
  dispatch({ type: types.FETCH_CURRENT_USER_REQUEST, payload: true });
  try {
    const request = await axios.get('/api/current_user');
    const { data } = request;
    dispatch({ type: types.FETCH_CURRENT_USER_SUCCESS, payload: data });
  } catch (error) {
    dispatch({ type: types.FETCH_CURRENT_USER_FAIL, payload: error });
  }
};