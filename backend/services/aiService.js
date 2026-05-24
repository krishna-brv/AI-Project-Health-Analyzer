import axios from "axios";

const baseURL = process.env.AI_SERVICE_URL || "http://localhost:8000";

export async function callAI(path, payload) {
  const { data } = await axios.post(`${baseURL}${path}`, payload, { timeout: 30000 });
  return data;
}
