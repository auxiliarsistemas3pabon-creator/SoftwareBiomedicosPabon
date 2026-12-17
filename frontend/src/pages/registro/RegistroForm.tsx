import { Link } from "react-router-dom";
import { IdCard, Lock, Mail, User } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { RegistroCargoSelect } from "@/pages/registro/RegistroCargoSelect";
import type { RegistroErrors, RegistroFormState } from "@/pages/registro/registro.types";

interface Props {
  form: RegistroFormState;
  errors: RegistroErrors;
  loading: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onCargoChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function RegistroForm({
  form,
  errors,
  loading,
  onChange,
  onCargoChange,
  onSubmit,
}: Props) {
  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <Input
        label="Nombre"
        name="nombre"
        value={form.nombre}
        onChange={onChange}
        leftIcon={<User size={16} />}
        error={errors.nombre}
        required
      />
      <Input
        label="Apellido"
        name="apellido"
        value={form.apellido}
        onChange={onChange}
        leftIcon={<User size={16} />}
        error={errors.apellido}
        required
      />
      <Input
        label="Documento de identidad"
        name="documento"
        value={form.documento}
        onChange={onChange}
        leftIcon={<IdCard size={16} />}
        error={errors.documento}
        hint="Solo números, sin puntos ni guiones"
        required
      />

      <RegistroCargoSelect
        value={form.cargo}
        error={errors.cargo}
        onChange={onCargoChange}
      />

      <Input
        label="Correo institucional"
        name="correo"
        type="email"
        value={form.correo}
        onChange={onChange}
        leftIcon={<Mail size={16} />}
        error={errors.correo}
        className="sm:col-span-2"
        required
      />
      <Input
        label="Contraseña"
        name="password"
        type="password"
        value={form.password}
        onChange={onChange}
        leftIcon={<Lock size={16} />}
        error={errors.password}
        hint="Mínimo 8 caracteres, una mayúscula y un número"
        required
      />
      <Input
        label="Confirmar contraseña"
        name="confirmPassword"
        type="password"
        value={form.confirmPassword}
        onChange={onChange}
        leftIcon={<Lock size={16} />}
        error={errors.confirmPassword}
        required
      />

      <div className="sm:col-span-2">
        <Button type="submit" loading={loading} fullWidth size="lg">
          {loading ? "Enviando..." : "Enviar solicitud"}
        </Button>
        <p className="mt-3 text-center text-xs text-app-muted">
          ¿Ya tienes cuenta?{" "}
          <Link to="/" className="font-medium text-primary hover:underline">
            Inicia sesión
          </Link>
        </p>
      </div>
    </form>
  );
}
