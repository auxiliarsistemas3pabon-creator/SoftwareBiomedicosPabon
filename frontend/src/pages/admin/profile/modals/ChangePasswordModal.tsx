import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";

interface Props {
  open: boolean;
  onClose: () => void;
  currentPwd: string;
  setCurrentPwd: (v: string) => void;
  newPwd: string;
  setNewPwd: (v: string) => void;
  confirmPwd: string;
  setConfirmPwd: (v: string) => void;
  error: string | null;
  saving: boolean;
  onSubmit: () => void;
}

export function ChangePasswordModal({
  open,
  onClose,
  currentPwd,
  setCurrentPwd,
  newPwd,
  setNewPwd,
  confirmPwd,
  setConfirmPwd,
  error,
  saving,
  onSubmit,
}: Props) {
  return (
    <Modal open={open} onClose={onClose} title="Cambiar contraseña" size="sm">
      <div className="flex flex-col gap-4">
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </div>
        )}
        <Input
          label="Contraseña actual"
          type="password"
          value={currentPwd}
          onChange={(e) => setCurrentPwd(e.target.value)}
        />
        <Input
          label="Nueva contraseña"
          type="password"
          value={newPwd}
          onChange={(e) => setNewPwd(e.target.value)}
          hint="Mínimo 8 caracteres."
        />
        <Input
          label="Confirmar nueva contraseña"
          type="password"
          value={confirmPwd}
          onChange={(e) => setConfirmPwd(e.target.value)}
        />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={onSubmit} loading={saving}>
            Guardar
          </Button>
        </div>
      </div>
    </Modal>
  );
}
