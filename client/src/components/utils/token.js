// fetchToken 과 authorizeRequest 함수를 export 해주는 로직

import axios from 'axios';
import jwt_decode from 'jwt-decode';

// 로컬스토리지에 저장되어있는 token을 출력함
export const fetchToken = () => localStorage.getItem('__ZINNOHUB_TOKEN__');

// 사용자가 서버로 api 요청을 할때 토큰이 expired 됬는지 체크하는 로직
export const authorizeRequest = () => {
    const token = fetchToken();
    if (token) {
        let isExpired = false;
        const decoded = jwt_decode(token);
        const currentTime = new Date() / 1000;

        if (currentTime > decoded.exp) isExpired = true;
        // token expire시 강제로그아웃 후 로그인패이지로 이동
        if (isExpired) {
            axios.get('/api/logout');
            localStorage.setItem('__ZINNOHUB_TOKEN__', '');

            window.location.href = '/';
        } else {
            return { headers: { Authorization: `Bearer ${token}` } };
        }
    } else {
        if (window.location.pathname !== '/') {
            window.location.href = '/';
        }
        return null;
    }
};
