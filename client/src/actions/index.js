import {
  FETCH_FILE_LIST_REQUEST,
  FETCH_FILE_LIST_SUCCESS,
  FETCH_FILE_LIST_FAIL,
  FETCH_FILE_DATA_REQUEST,
  FETCH_FILE_DATA_SUCCESS,
  FETCH_FILE_DATA_FAIL,
  USER_SIGNUP_REQUEST,
  USER_SIGNUP_SUCCESS,
  USER_SIGNUP_FAIL,
  USER_LOGIN_REQUEST,
  USER_LOGIN_SUCCESS,
  USER_LOGIN_FAIL,
  FETCH_CURRENT_USER_REQUEST,
  FETCH_CURRENT_USER_SUCCESS,
  FETCH_CURRENT_USER_FAIL,
  FETCH_FILE_TYPE_ID
} from './types';
import axios from 'axios';

export const userSignUp = (values, callback) => async dispatch => {
  dispatch({ type: USER_SIGNUP_REQUEST, payload: true });
  try {
    const request = await axios.post('/api/signup', values);
    const { data } = request;
    dispatch({ type: USER_SIGNUP_SUCCESS, payload: data });
    callback();
  } catch (error) {
    const { response: { data } } = error;
    dispatch({ type: USER_SIGNUP_FAIL, payload: data });
  }
};

export const userLogin = (values, callback) => async dispatch => {
  dispatch({ type: USER_LOGIN_REQUEST, payload: true });
  try {
    const request = await axios.post('/api/login', values);
    const { data } = request;
    dispatch({ type: USER_LOGIN_SUCCESS, payload: data });
    callback();
  } catch (error) {
    const { response: { data } } = error;
    dispatch({ type: USER_LOGIN_FAIL, payload: data });
  }
};

export const fetchFileList = type_id => async dispatch => {
  dispatch({ type: FETCH_FILE_LIST_REQUEST, payload: true });
  try {
    const request = await axios.get('/api/files', {
      params: {
        type_id
      }
    });
    const { data } = request;
    dispatch({ type: FETCH_FILE_LIST_SUCCESS, payload: data });
  } catch (error) {
    dispatch({ type: FETCH_FILE_LIST_FAIL, payload: error });
  }
};

export const fetchFileData = file => dispatch => {
  dispatch({ type: FETCH_FILE_DATA_REQUEST, payload: true });
  try {
    dispatch({ type: FETCH_FILE_DATA_SUCCESS, payload: file });
  } catch (error) {
    dispatch({ type: FETCH_FILE_DATA_FAIL, payload: error });
  }
};

export const fetchFileTypeId = type_id => ({
  type: FETCH_FILE_TYPE_ID,
  payload: type_id
});

export const fetchCurrentUserData = () => async dispatch => {
  dispatch({ type: FETCH_CURRENT_USER_REQUEST, payload: true });
  try {
    const request = await axios.get('/api/current_user');
    const { data } = request;
    dispatch({ type: FETCH_CURRENT_USER_SUCCESS, payload: data });
  } catch (error) {
    dispatch({ type: FETCH_CURRENT_USER_FAIL, payload: error });
  }
};