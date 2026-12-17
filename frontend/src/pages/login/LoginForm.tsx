import { Lock, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface Props {
  username: string;
  password: string;
  loading: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function LoginForm({ username, password, loading, onChange, onSubmit }: Props) {
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-2.5">
      <Input
        label="Usuario"
        name="username"
        type="text"
        autoComplete="username"
        placeholder="usuario"
        value={username}
        onChange={onChange}
        leftIcon={<UserIcon size={14} />}
        className="py-1.5! text-xs!"
        required
      />
      <Input
        label="Contraseña"
        name="password"
        type="password"
        autoComplete="current-password"
        placeholder="••••••••"
        value={password}
        onChange={onChange}
        leftIcon={<Lock size={14} />}
        className="py-1.5! text-xs!"
        required
      />

      <Button
        type="submit"
        loading={loading}
        fullWidth
        size="sm"
        className="mt-1 h-8! text-xs!"
      >
        {loading ? "Ingresando..." : "Iniciar sesión"}
      </Button>
    </form>
  );
}
