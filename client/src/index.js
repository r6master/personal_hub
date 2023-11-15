import React from 'react';
import ReactDOM from 'react-dom';
import rootReducer from './reducers';
import reduxThunk from 'redux-thunk';
import { Provider } from 'react-redux';
import { createStore, applyMiddleware, compose } from 'redux';
import App from './components/App';
import 'antd/dist/antd.css';
import './index.css';

const composeEnhancer =
    (window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ &&
        window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__({ 
            trace: true, 
            traceLimit: 25,
            maxAge: 30,
            actionsBlacklist:['UPDATE_SPACE_USER_WEBRTC_UID', 'SET_REARRANGE_STATUS']
         })) ||
    compose;

export const store = createStore(rootReducer, {}, composeEnhancer(applyMiddleware(reduxThunk)));

ReactDOM.render(
    <Provider store={store}>
        <App />
    </Provider>,
    document.getElementById('root'),
);
