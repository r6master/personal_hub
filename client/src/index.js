import React from 'react';
import ReactDOM from 'react-dom';
import rootReducer from './reducers';
import reduxThunk from 'redux-thunk';
import { Provider } from 'react-redux';
import { createStore, applyMiddleware, compose } from 'redux';
import App from './components/App';
import 'antd/dist/antd.css';
import './index.css';

// 구글 크롬 redux devtool 사용가능
// https://chrome.google.com/webstore/detail/redux-devtools/lmhkpmbekcpmknklioeibfkpmmfibljd?hl=en
// const composeEnhancer = window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__|| compose;
const composeEnhancer =
    (window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ &&
        window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__({ 
            trace: true, 
            traceLimit: 25,
            maxAge: 30,
            actionsBlacklist:['UPDATE_SPACE_AGORA_USER', 'SET_REARRANGE_STATUS']
         })) ||
    compose;

export const store = createStore(rootReducer, {}, composeEnhancer(applyMiddleware(reduxThunk)));

ReactDOM.render(
    <Provider store={store}>
        <App />
    </Provider>,
    document.getElementById('root'),
);
