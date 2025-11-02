// logoutHelper.js
// Utility for consistent logout behavior

export const logout = () => {
  // Clear all authentication data
  localStorage.clear();
  
  // Use replace instead of push to prevent back button access
  window.location.replace("/login");
};

export const isAuthenticated = () => {
  const access = localStorage.getItem('access');
  const refresh = localStorage.getItem('refresh');
  const userType = localStorage.getItem('user_type');
  const username = localStorage.getItem('username');
  
  return !!(access && refresh && userType && username);
};

export const checkAuthAndRedirect = () => {
  if (!isAuthenticated()) {
    logout();
    return false;
  }
  return true;
};
