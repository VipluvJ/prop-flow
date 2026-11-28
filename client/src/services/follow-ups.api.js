import api from "./api";

// Get follow-ups with optional filters and pagination
export async function getFollowUps(params = {}) {
  const response = await api.get("/follow-ups", {
    params,
  });

  return response.data;
}

// Get a single follow-up
export async function getFollowUpById(id) {
  const response = await api.get(`/follow-ups/${id}`);

  return response.data.data;
}

// Create a follow-up for a lead
export async function createFollowUp(leadId, data) {
  const response = await api.post(`/leads/${leadId}/follow-ups`, data);

  return response.data.data;
}

// Mark a follow-up as completed
export async function completeFollowUp(id) {
  const response = await api.patch(`/follow-ups/${id}/complete`, {});

  return response.data.data;
}
