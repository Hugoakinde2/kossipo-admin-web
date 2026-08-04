import { api } from "@/lib/api";
import type { LoginResponse } from "@/types";

export async function login(name: string, pin: string): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>("/auth/login", { name, pin });
  return data;
}

export async function fetchMe() {
  const { data } = await api.get("/auth/me");
  return data;
}
