import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function RegistroTopBar() {
  return (
    <div className="flex items-center justify-between">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-app-muted hover:text-primary"
      >
        <ArrowLeft size={16} />
        Volver a iniciar sesión
      </Link>
      <ThemeToggle />
    </div>
  );
}
