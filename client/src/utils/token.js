import axios from 'axios';
import jwt_decode from 'jwt-decode';

export const fetchToken = () => localStorage.getItem('__ZINNOHUB_TOKEN__');
export const authorizeRequest = () => {
  const token = fetchToken();
  if (token) {
    let isExpired = false;
    const decoded = jwt_decode(token);
    const currentTime = new Date() / 1000;

    if (currentTime > decoded.exp) isExpired = true;
    if (isExpired) {
      axios.get('/api/logout');
      localStorage.setItem('__ZINNOHUB_TOKEN__', '');
      window.location.href = '/';
    } else {
      return { headers: { Authorization: `Bearer ${token}` } };
    }
  } else {
    return null;
  }
};
