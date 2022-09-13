import React from 'react';
import ReactDOM from 'react-dom';
import rootReducer from './reducers';
import reduxThunk from 'redux-thunk';
import { Provider } from 'react-redux';
import { createStore, applyMiddleware, compose } from 'redux';
import App from './components/App';
import 'antd/dist/antd.css';
import './index.css';
import dotenv from "dotenv";
import path from 'path';

//get environment from .env
dotenv.config({
  path: path.resolve(
      process.cwd(),
      process.env.NODE_ENV === 'development' ? '.env.development' : '.env.production'
    ),
  path: path.resolve(
    process.cwd(),
    process.env.NODE_ENV === 'development' ? '.env.development' : '.env.production'
  )
});

// 구글 크롬 redux devtool 사용가능
// https://chrome.google.com/webstore/detail/redux-devtools/lmhkpmbekcpmknklioeibfkpmmfibljd?hl=en
const composeEnhancer = window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ || compose;

export const store = createStore(
  rootReducer,
  {},
  composeEnhancer(applyMiddleware(reduxThunk))
);

ReactDOM.render(
  <Provider store={store}>
    <App />
  </Provider>,
  document.getElementById('root')
);
