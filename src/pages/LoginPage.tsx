import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { loginSchema, type LoginFormValues } from "@/schemas/auth.schema";
import { login as loginRequest } from "@/api/auth.api";
import { useAuthStore } from "@/stores/authStore";
import { Button } from "@/components/ui";
import axios from "axios";

export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.login);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    setSubmitting(true);
    try {
      const { token, user } = await loginRequest(values.name, values.pin);
      setAuth(token, user);
      navigate("/", { replace: true });
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        setServerError(err.response.data.error);
      } else {
        setServerError("Impossible de joindre le serveur. Vérifie l'adresse API configurée (VITE_API_URL).");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-kossipo-bg p-4">
      <div className="w-full max-w-sm rounded-2xl border border-kossipo-border bg-kossipo-surface p-6 shadow-xl">
        <p className="mb-1 text-center font-display text-2xl font-extrabold text-kossipo-gold">KOSSIPO Admin</p>
        <p className="mb-6 text-center text-sm text-slate-400">Connexion au serveur central</p>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">Nom d'utilisateur</label>
            <input
              {...register("name")}
              autoFocus
              className="w-full rounded-xl border border-kossipo-border bg-kossipo-surfaceAlt px-3 py-2.5 text-sm outline-none focus:border-kossipo-gold"
              placeholder="Ex: Akinde"
            />
            {errors.name && <p className="mt-1 text-xs text-kossipo-red">{errors.name.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">Code PIN</label>
            <input
              type="password"
              {...register("pin")}
              className="w-full rounded-xl border border-kossipo-border bg-kossipo-surfaceAlt px-3 py-2.5 text-sm tracking-widest outline-none focus:border-kossipo-gold"
              placeholder="••••"
            />
            {errors.pin && <p className="mt-1 text-xs text-kossipo-red">{errors.pin.message}</p>}
          </div>

          {serverError && <p className="rounded-lg bg-kossipo-red/10 px-3 py-2 text-xs text-kossipo-red">{serverError}</p>}

          <Button type="submit" disabled={submitting} className="mt-2 w-full justify-center">
            {submitting ? "Connexion…" : "Se connecter"}
          </Button>
        </form>

        <p className="mt-5 text-center text-[11px] text-slate-500">
          Se connecte au serveur configuré via <code>VITE_API_URL</code> — voir{" "}
          <span className="text-slate-400">VARIABLES_ENVIRONNEMENT.md</span>.
        </p>
      </div>
    </div>
  );
}
