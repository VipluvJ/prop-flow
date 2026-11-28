import api from "./api";

export async function getAgents() {
  const response = await api.get("/users", {
    params: {
      role: "agent",
      isActive: "true",
      limit: 100,
    },
  });

  return response.data.data;
}

export async function createAgent(data) {
  const response = await api.post("/users", data);

  return response.data.data;
}
