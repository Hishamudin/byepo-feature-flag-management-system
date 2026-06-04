export const getApiError = (error, fallback) => {
  return error.response?.data?.message || fallback;
};

export const isValidEmail = (value) => /\S+@\S+\.\S+/.test(value);

export const isValidFeatureKey = (value) => /^[a-zA-Z0-9_.-]+$/.test(value);
