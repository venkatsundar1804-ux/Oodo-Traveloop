const apiBaseUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const getAssetUrl = (path) => {
  if (!path) {
    return "";
  }

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  const origin = apiBaseUrl.replace(/\/api\/?$/, "");
  return `${origin}${path}`;
};
