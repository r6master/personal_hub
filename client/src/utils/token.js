export const fetchToken = () => localStorage.getItem('token');
export const authorizeRequest = () => ({ headers: { Authorization: `Bearer ${fetchToken()}` } }); 