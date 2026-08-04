import { Link } from "react-router-dom";
import { Button } from "@/components/ui";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-kossipo-bg text-center">
      <p className="font-display text-5xl font-extrabold text-kossipo-gold">404</p>
      <p className="text-slate-300">Cette page n'existe pas.</p>
      <Link to="/">
        <Button>Retour au tableau de bord</Button>
      </Link>
    </div>
  );
}
