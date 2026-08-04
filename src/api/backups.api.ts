import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { BackupEntry } from "@/types";

export function useBackups() {
  return useQuery({
    queryKey: ["backups"],
    queryFn: async () => (await api.get<{ backups: BackupEntry[] }>("/backups")).data.backups,
  });
}

export function useCreateBackup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post("/backups"),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["backups"] }),
  });
}
