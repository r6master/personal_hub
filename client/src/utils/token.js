import axios from 'axios';
import jwt_decode from 'jwt-decode';

export const fetchToken = () => localStorage.getItem('token');
export const authorizeRequest = () => {
  let isExpired = false;
  const token = fetchToken();
  const decoded = jwt_decode(token);
  const currentTime = new Date() / 1000;

  if (currentTime > decoded.exp) isExpired = true;
  if (isExpired) {
    axios.get('/api/logout');
    localStorage.setItem('token', '');
    window.location.href = '/';
  } else {
    return { headers: { Authorization: `Bearer ${token}` } };
  }
};
