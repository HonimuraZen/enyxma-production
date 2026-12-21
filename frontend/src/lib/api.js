import axios from "axios";

export const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const api = axios.create({ baseURL: API });

export const fileUrl = (p) =>
  !p ? "" : p.startsWith("http") || p.startsWith("data:") ? p : `${API}/files/${p}`;

export const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");

export const fmtDate = (d) =>
  d
    ? new Date(d + (d.length === 10 ? "T00:00:00" : "")).toLocaleDateString("id-ID", {
        day: "numeric", month: "long", year: "numeric",
      })
    : "";

export async function authHeaders(getToken) {
  const token = await getToken();
  return { headers: { Authorization: `Bearer ${token}` } };
}
