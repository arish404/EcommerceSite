import toast from 'react-hot-toast';

// Toast utility functions
export const showToast = {
  success: (message) => toast.success(message, {
    duration: 4000,
    position: 'top-right',
    style: {
      background: '#10B981',
      color: '#fff',
    },
  }),
  
  error: (message) => toast.error(message, {
    duration: 5000,
    position: 'top-right',
    style: {
      background: '#EF4444',
      color: '#fff',
    },
  }),
  
  loading: (message) => toast.loading(message, {
    position: 'top-right',
    style: {
      background: '#3B82F6',
      color: '#fff',
    },
  }),
  
  info: (message) => toast(message, {
    duration: 4000,
    position: 'top-right',
    style: {
      background: '#6B7280',
      color: '#fff',
    },
  }),
};

// API response handler with toast
export const handleApiResponse = (response, successMessage, errorMessage) => {
  if (response.ok) {
    showToast.success(successMessage);
    return true;
  } else {
    showToast.error(errorMessage);
    return false;
  }
};

// Handle API errors
export const handleApiError = (error, defaultMessage = 'An error occurred') => {
  console.error('API Error:', error);
  showToast.error(defaultMessage);
};
