import api from "./api";

export async function loginUser(credentials) {
  const response = await api.post("/auth/login", credentials);
  return response.data.data;
}

export async function registerUser(userData) {
  const response = await api.post("/auth/register", userData);
  return response.data.data;
}

let refreshRequest = null;

export function refreshSession() {
  if (!refreshRequest) {
    refreshRequest = api
      .post("/auth/refresh")
      .then((response) => response.data.data)
      .finally(() => {
        refreshRequest = null;
      });
  }

  return refreshRequest;
}

export async function logoutUser() {
  const response = await api.post("/auth/logout");
  return response.data;
}
