import axios from 'axios';
import jwt_decode from 'jwt-decode';

const refreshInterval = 5 * 60 * 1000; // 5min
const MENU = '__ZINNOHUB_MENU__';
const TOKEN = '__ZINNOHUB_TOKEN__';
const REFRESH_TOKEN = '__ZINNOHUB_REFRESHTOKEN__';

export const setMenu = value => {
    let settingValue;

    if (value) {
        settingValue = JSON.stringify(value);
    } else {
        settingValue = '';
    }

    localStorage.setItem(MENU, settingValue);
};

const fetchMenu = () => {
    return JSON.parse(localStorage.getItem(MENU));
};

export const extractMenuStructure = () => {
    const menus = fetchMenu();
    let level_1_menus,
        level_2_menus,
        level_3_menus,
        buttons = null;

    if (Array.isArray(menus)) {
        level_1_menus = menus.filter(d => d.type === 'MENU_L1');
        level_2_menus = menus.filter(d => d.type === 'MENU_L2');
        level_3_menus = menus.filter(d => d.type === 'MENU_L3');
        buttons = menus.filter(d => d.type === 'BUTTON');
    }

    return { level_1_menus, level_2_menus, level_3_menus, buttons };
};

export const extractMenuByNames = (targetMenu, featureNames) => {
    return featureNames.flatMap(feature =>
        targetMenu.filter(menu => menu.feature_name === feature),
    );
};

export const extractMenuByID = (targetMenu, parentID) => {
    return targetMenu.filter(menu => menu.parent_id === parentID);
};

// 로컬스토리지에 저장되어있는 token을 출력함
export const setToken = value => {
    let settingValue;

    if (value) {
        settingValue = value;
    } else {
        settingValue = '';
    }

    localStorage.setItem(TOKEN, settingValue);
};

export const setRefreshToken = token => {
    let settingValue;

    if (token) {
        settingValue = token;
    } else {
        settingValue = '';
    }

    localStorage.setItem(REFRESH_TOKEN, settingValue);
};

export const fetchToken = () => {
    return localStorage.getItem(TOKEN);
};

export const fetchRefreshToken = () => {
    return localStorage.getItem(REFRESH_TOKEN);
};

// 사용자가 서버로 api 요청을 할때 토큰이 expired 됬는지 체크하는 로직
export const checkTokenExpire = async () => {
    let token = fetchToken();
    if (token) {
        //check expiration before 5min
        const decoded = jwt_decode(token);
        const currentTime = new Date().getTime() - refreshInterval;

        if (currentTime > decoded.exp) {
            // reterieve refresh token
            const refreshToken = fetchRefreshToken();

            // request new token
            const request = await axios.put(
                '/api/refresh_token',
                { refresh_token: refreshToken },
                { headers: { Authorization: `Bearer ${token}` } },
            );
            const { is_success, result } = request.data;

            if (is_success) {
                token = result.token;

                // update token
                setToken(token);
            } else {
                axios.get('/api/logout');
                setToken('');
                setRefreshToken('');

                window.location.href = '/';
            }
        }

        return { headers: { Authorization: `Bearer ${token}` } };
    } else {
        if (window.location.pathname !== '/') {
            window.location.href = '/';
        }
        return null;
    }
};
