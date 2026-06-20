import api from "./api";

export const taskService = {
  getAllTasks: async () => {
    const response = await api.get("/tasks");
    return response.data;
  },

  getMyTasks: async () => {
    const response = await api.get("/tasks?assignedToMe=1");
    return response.data;
  },

  getTaskById: async (id) => {
    const response = await api.get(`/tasks/${id}`);
    return response.data;
  },

  createTask: async (task) => {
    const response = await api.post("/tasks", task);
    return response.data;
  },

  updateTask: async (id, task) => {
    const response = await api.put(`/tasks/${id}`, task);
    return response.data;
  },

  updateStatus: async (id, status) => {
    const response = await api.patch(`/tasks/${id}/status`, { status });
    return response.data;
  },

  deleteTask: async (id) => {
    const response = await api.delete(`/tasks/${id}`);
    return response.data;
  },

  getSummary: async (myTasksOnly = false) => {
    const response = await api.get(
      `/tasks/summary${myTasksOnly ? "?myTasksOnly=1" : ""}`
    );
    return response.data;
  },
};

export const userService = {
  getAllUsers: async () => {
    const response = await api.get("/users");
    return response.data;
  },
};
