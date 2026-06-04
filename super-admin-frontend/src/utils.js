export const getApiError = (error, fallback) => {
  return error.response?.data?.message || fallback;
};

export const isValidEmail = (value) => /\S+@\S+\.\S+/.test(value);

export const formatDate = (value) => {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value));
};
