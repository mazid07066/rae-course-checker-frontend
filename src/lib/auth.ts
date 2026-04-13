import { API_URL, getToken } from "@/lib/api";

export type CurrentUser = {
  id: number;
  username: string;
  full_name: string;
  role: string;
  is_active: boolean;
};

export async function fetchCurrentUser(): Promise<CurrentUser | null> {
  const token = getToken();

  if (!token) return null;

  try {
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (!res.ok) return null;

    return await res.json();
  } catch {
    return null;
  }
}