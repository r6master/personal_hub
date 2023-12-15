import axios from 'axios';
import jwt_decode from 'jwt-decode';

const refreshInterval = 5 * 60 * 1000; // 5min
const MENU = '__ZINNOSPACE_MENU__';
const TOKEN = '__ZINNOSPACE_TOKEN__';
const REFRESH_TOKEN = '__ZINNOSPACE_REFRESHTOKEN__';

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
    let main_menus,
        side_menus,
        sub_menus,
        buttons = null;

    if (Array.isArray(menus)) {
        main_menus = menus.filter(d => d.type === 'MAIN_MENU');
        side_menus = menus.filter(d => d.type === 'SIDE_MENU');
        sub_menus = menus.filter(d => d.type === 'SUB_MENU');
        buttons = menus.filter(d => d.type === 'BUTTON');
    }

    return { main_menus, side_menus, sub_menus, buttons };
};

export const extractMenuByNames = (targetMenu, featureNames) => {
    return featureNames.flatMap(feature =>
        targetMenu.filter(menu => menu.feature_name === feature),
    );
};

export const extractMenuByID = (targetMenu, parentID) => {
    return targetMenu.filter(menu => menu.parent_id === parentID);
};

// 로컬 스토리지 사용가능한지 검사 (쿠키 차단 등의 이유)
export const CheckStorageAllowance = () => {
    let storage;
    try {
        storage = window['localStorage'];
        let x = '__storage_test__';
        storage.setItem(x, x);
        storage.removeItem(x);
        return true;
    } catch (e) {
        return (
            e instanceof window.DOMException &&
            (e.code === 22 ||
                e.code === 1014 ||
                e.name === 'QuotaExceededError' ||
                e.name === 'NS_ERROR_DOM_QUOTA_REACHED') &&
            storage &&
            storage.length !== 0
        );
    }
}

// 로컬스토리지에 저장되어있는 token을 출력함
export const setToken = value => {
    let settingValue;

    if (value) {
        settingValue = value;
    } else {
        settingValue = '';
    }

    // console.log('TOKEN: ' + settingValue);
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
            const request = await axios.post(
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
                await axios.put('/api/logout', {email: decoded.email});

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

export const makePrivacyLevelItems = (originalPrivacyLevels) => {
    try {
        let refinedPrivacyLevels = [];
        let defaultPrivacyLevel;

        //사용가능한 privacy_level 목록 구성
        for (let level of originalPrivacyLevels) {
            const privacyLevel = {
                type: level.id,
                name: level.privacy_level.toLowerCase(),
                description: level.description,
            }

            refinedPrivacyLevels.push(privacyLevel);

            //디폴트 privacy_level 설정
            if (level.is_default_level) {
                defaultPrivacyLevel = {...privacyLevel};
            }
        }

        if(!defaultPrivacyLevel) {
            //기본 privacy_level이 없으면 가장 마지막것을 기본으로 설정
            defaultPrivacyLevel = refinedPrivacyLevels[refinedPrivacyLevels.length-1];
        }

        return {
            levels: refinedPrivacyLevels,
            defaultLevel: defaultPrivacyLevel
        }  
    } catch (error) {
        console.log(error);
        return null;    
    }
};

export const findPrivacyLevelByID = (privacyLevels, levelID) => {
    try {
        const matchedLevel = privacyLevels.filter(element=>element.type === levelID)

        if (matchedLevel.length > 0) {
            return matchedLevel[0].name;
        } else {
            return null;
        }
    } catch (error) {
        console.log(error);
        return null;
    }
}