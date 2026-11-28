import api from "./api";

export async function getLeads(params = {}) {
  const response = await api.get("/leads", { params });

  return response.data;
}

export async function getLeadById(id) {
  const response = await api.get(`/leads/${id}`);
  return response.data.data;
}

export async function createLead(data) {
  const response = await api.post("/leads", data);
  return response.data.data;
}

export async function updateLead(id, data) {
  const response = await api.patch(`/leads/${id}`, data);
  return response.data.data;
}

export async function deleteLead(id) {
  const response = await api.delete(`/leads/${id}`);
  return response.data;
}

export async function getLeadActivities(id) {
  const response = await api.get(`/leads/${id}/activities`);
  return response.data.data;
}

export async function createLeadActivity(id, data) {
  const response = await api.post(`/leads/${id}/activities`, data);
  return response.data.data;
}
export async function assignLead(leadId, agentId) {
  const response = await api.patch(`/leads/${leadId}/assign`, {
    agentId,
  });

  return response.data.data;
}
