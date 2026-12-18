import { Text, View } from "react-native";
import { ROLE_LABEL } from "@/lib/permissions";
import { fullNameOf } from "@/lib/users";
import type { Usuario } from "@/types/auth";

interface Props {
  usuario: Usuario | null | undefined;
  isUsuario: boolean;
  isIngeniero: boolean;
}

export function DashboardGreeting({ usuario, isUsuario, isIngeniero }: Props) {
  const fullName = usuario ? fullNameOf(usuario) : "";
  return (
    <View>
      <Text className="text-2xl font-bold text-app-text dark:text-app-dark-text">
        Hola, {fullName} 👋
      </Text>
      {usuario && (
        <Text className="mt-1 text-sm text-app-text-muted dark:text-app-dark-text-muted">
          Tu perfil:{" "}
          <Text className="font-medium text-app-text dark:text-app-dark-text">
            {ROLE_LABEL[usuario.role]}
          </Text>
          .{" "}
          {isUsuario
            ? "Monitorea las solicitudes que has creado."
            : isIngeniero
              ? "Tus tareas asignadas: pendientes y resueltas."
              : "Resumen general del estado de los equipos biomédicos."}
        </Text>
      )}
    </View>
  );
}
