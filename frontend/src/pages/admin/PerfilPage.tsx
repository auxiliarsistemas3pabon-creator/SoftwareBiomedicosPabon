import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { usersService } from "@/services/users.service";
import { getApiErrorMessage } from "@/lib/api";
import { fullNameOf } from "@/lib/users";
import { ProfileHeader } from "@/pages/admin/profile/ProfileHeader";
import { ProfileSummaryCard } from "@/pages/admin/profile/ProfileSummaryCard";
import { ProfileAccountData } from "@/pages/admin/profile/ProfileAccountData";
import { ProfileSettings } from "@/pages/admin/profile/ProfileSettings";
import { ChangePasswordModal } from "@/pages/admin/profile/modals/ChangePasswordModal";

export function PerfilPage() {
  const { usuario, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const [pwdOpen, setPwdOpen] = useState(false);
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorPwd, setErrorPwd] = useState<string | null>(null);

  if (!usuario) return null;

  const fullName = fullNameOf(usuario);

  const initials = (
    (usuario.first_name?.[0] ?? usuario.username[0] ?? "?") +
    (usuario.last_name?.[0] ?? "")
  ).toUpperCase();

  const submitPwd = async () => {
    setErrorPwd(null);
    if (newPwd.length < 8) {
      setErrorPwd("La nueva contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (newPwd !== confirmPwd) {
      setErrorPwd("Las contraseñas no coinciden.");
      return;
    }
    setSaving(true);
    try {
      await usersService.setPassword(usuario.id, {
        current_password: currentPwd,
        new_password: newPwd,
      });
      setPwdOpen(false);
      setCurrentPwd("");
      setNewPwd("");
      setConfirmPwd("");
      setFeedback("Contraseña actualizada correctamente.");
      void refreshUser();
    } catch (err) {
      setErrorPwd(getApiErrorMessage(err, "No se pudo cambiar la contraseña"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <ProfileHeader />

      {feedback && (
        <div
          role="status"
          className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          {feedback}
        </div>
      )}

      <ProfileSummaryCard
        usuario={usuario}
        fullName={fullName}
        initials={initials}
        onChangePassword={() => setPwdOpen(true)}
      />

      <ProfileAccountData usuario={usuario} fullName={fullName} />

      <ProfileSettings
        onLogout={() => {
          logout();
          navigate("/");
        }}
      />

      <ChangePasswordModal
        open={pwdOpen}
        onClose={() => setPwdOpen(false)}
        currentPwd={currentPwd}
        setCurrentPwd={setCurrentPwd}
        newPwd={newPwd}
        setNewPwd={setNewPwd}
        confirmPwd={confirmPwd}
        setConfirmPwd={setConfirmPwd}
        error={errorPwd}
        saving={saving}
        onSubmit={submitPwd}
      />
    </div>
  );
}
