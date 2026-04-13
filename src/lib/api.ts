export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.trim() ||
  "https://mazid016-rae-course-checker-backend.hf.space";

export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}