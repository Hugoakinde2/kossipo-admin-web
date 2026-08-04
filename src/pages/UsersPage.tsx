import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PlusIcon, TrashIcon } from "@heroicons/react/24/outline";
import { Card, Button, Modal, Badge, Spinner, EmptyState } from "@/components/ui";
import { useUsers, useCreateUser, useSetUserActive, useDeleteUser } from "@/api/users.api";
import { userSchema, type UserFormValues } from "@/schemas/user.schema";
import { useAuthStore } from "@/stores/authStore";

const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super Administrateur",
  admin: "Administrateur",
  gerant: "Gérant",
  caissier: "Caissier",
  serveur: "Serveur",
  cuisine: "Cuisine",
  bar: "Bar",
};

export default function UsersPage() {
  const { data: users, isLoading } = useUsers();
  const [showForm, setShowForm] = useState(false);
  const setActive = useSetUserActive();
  const deleteUser = useDeleteUser();
  const currentUser = useAuthStore((s) => s.user);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-display text-xl font-extrabold">Utilisateurs</p>
          <p className="text-sm text-slate-400">7 rôles disponibles — gestion complète des permissions côté serveur.</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <PlusIcon className="h-4 w-4" /> Nouvel utilisateur
        </Button>
      </div>

      {isLoading ? (
        <Spinner />
      ) : !users || users.length === 0 ? (
        <EmptyState title="Aucun utilisateur" />
      ) : (
        <Card>
          <div className="flex flex-col divide-y divide-kossipo-border/60">
            {users.map((u) => (
              <div key={u.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="font-semibold">{u.name}</p>
                  <p className="text-xs text-slate-400">{ROLE_LABELS[u.role_code] ?? u.role_label}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={u.active ? "success" : "default"}>{u.active ? "Actif" : "Désactivé"}</Badge>
                  <button
                    className="text-xs text-slate-400 underline"
                    onClick={() => setActive.mutate({ id: u.id, active: !u.active })}
                  >
                    {u.active ? "Désactiver" : "Réactiver"}
                  </button>
                  {currentUser?.id !== u.id &&
                    (confirmDeleteId === u.id ? (
                      <Button variant="danger" className="px-2 py-1 text-xs" onClick={() => deleteUser.mutate(u.id, { onSettled: () => setConfirmDeleteId(null) })}>
                        Confirmer
                      </Button>
                    ) : (
                      <button onClick={() => setConfirmDeleteId(u.id)} aria-label="Supprimer">
                        <TrashIcon className="h-4 w-4 text-kossipo-red" />
                      </button>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {showForm && <UserFormModal onClose={() => setShowForm(false)} />}
    </div>
  );
}

function UserFormModal({ onClose }: { onClose: () => void }) {
  const createUser = useCreateUser();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UserFormValues>({ resolver: zodResolver(userSchema), defaultValues: { roleCode: "caissier" } });

  const onSubmit = (values: UserFormValues) => createUser.mutate(values, { onSuccess: onClose });

  return (
    <Modal open onClose={onClose} title="Nouvel utilisateur">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-400">Nom</label>
          <input {...register("name")} autoFocus className="w-full rounded-xl border border-kossipo-border bg-kossipo-surfaceAlt px-3 py-2 text-sm outline-none" />
          {errors.name && <p className="mt-1 text-xs text-kossipo-red">{errors.name.message}</p>}
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-400">Rôle</label>
          <select {...register("roleCode")} className="w-full rounded-xl border border-kossipo-border bg-kossipo-surfaceAlt px-3 py-2 text-sm outline-none">
            {Object.entries(ROLE_LABELS)
              .filter(([code]) => code !== "super_admin")
              .map(([code, label]) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-400">Code PIN</label>
          <input type="password" {...register("pin")} className="w-full rounded-xl border border-kossipo-border bg-kossipo-surfaceAlt px-3 py-2 text-sm outline-none" />
          {errors.pin && <p className="mt-1 text-xs text-kossipo-red">{errors.pin.message}</p>}
        </div>
        <Button type="submit" disabled={createUser.isPending} className="mt-2 justify-center">
          Créer
        </Button>
      </form>
    </Modal>
  );
}
