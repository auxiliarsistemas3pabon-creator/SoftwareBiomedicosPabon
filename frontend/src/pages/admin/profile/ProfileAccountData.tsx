import {
  Building2,
  IdCard,
  Mail,
  Phone,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { ROLE_LABEL } from "@/lib/permissions";
import { ProfileField } from "@/pages/admin/profile/ProfileField";
import type { Usuario } from "@/types/authentication/auth";

interface Props {
  usuario: Usuario;
  fullName: string;
}

export function ProfileAccountData({ usuario, fullName }: Props) {
  return (
    <Card padding="lg">
      <h3 className="mb-4 text-base font-semibold text-app">Datos de la cuenta</h3>
      <dl className="grid gap-4 sm:grid-cols-2">
        <ProfileField icon={<UserIcon size={14} />} label="Nombre completo">
          {fullName}
        </ProfileField>
        <ProfileField icon={<IdCard size={14} />} label="Usuario">
          {usuario.username}
        </ProfileField>
        <ProfileField icon={<Mail size={14} />} label="Correo electrónico">
          {usuario.email}
        </ProfileField>
        <ProfileField icon={<Phone size={14} />} label="Teléfono">
          {usuario.phone || "—"}
        </ProfileField>
        <ProfileField icon={<ShieldCheck size={14} />} label="Rol">
          {ROLE_LABEL[usuario.role]}
        </ProfileField>
        <ProfileField icon={<Building2 size={14} />} label="Sede asignada">
          {usuario.branch_name ?? (
            <span className="text-app-muted">
              Sin sede asignada · contacta a un administrador
            </span>
          )}
        </ProfileField>
      </dl>
    </Card>
  );
}
