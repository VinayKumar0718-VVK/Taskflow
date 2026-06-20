import api from "./api";

export const authService = {
  login: async (email, password) => {
    const response = await api.post("/auth/login", { email, password });
    return response.data;
  },

  register: async (fullName, email, password, role) => {
    const response = await api.post("/auth/register", {
      fullName,
      email,
      password,
      role,
    });
    return response.data;
  },

  logout: () => {
    localStorage.removeItem("taskflow_token");
    localStorage.removeItem("taskflow_user");
  },

  getCurrentUser: () => {
    const user = localStorage.getItem("taskflow_user");
    return user ? JSON.parse(user) : null;
  },

  saveSession: (data) => {
    localStorage.setItem("taskflow_token", data.token);
    localStorage.setItem(
      "taskflow_user",
      JSON.stringify({
        id: data.id,
        fullName: data.fullName,
        email: data.email,
        role: data.role,
      })
    );
  },
};
