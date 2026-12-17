import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";

export type MfaState = {
  step: "none" | "code" | "setup";
  secret?: string;
  uri?: string;
};

interface Props {
  mfa: MfaState;
  otp: string;
  setOtp: (value: string) => void;
  error: string | null;
  loading: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function LoginMfaModal({
  mfa,
  otp,
  setOtp,
  error,
  loading,
  onClose,
  onSubmit,
}: Props) {
  return (
    <Modal
      open={mfa.step === "code" || (mfa.step === "setup" && !!mfa.uri)}
      onClose={onClose}
      title={
        mfa.step === "setup"
          ? "Configura la verificación en dos pasos"
          : "Verificación en dos pasos"
      }
      size="sm"
    >
      <form onSubmit={onSubmit} className="flex flex-col items-center gap-3 text-center">
        {mfa.uri && (
          <div className="rounded-lg bg-white p-3">
            <QRCodeSVG value={mfa.uri} size={190} level="M" marginSize={2} />
          </div>
        )}
        <Input
          label="Código de verificación"
          name="otp"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="123456"
          maxLength={6}
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          required
        />
        {error && (
          <p role="alert" className="text-xs text-red-600">
            {error}
          </p>
        )}
        <Button type="submit" loading={loading} fullWidth size="sm">
          Verificar y entrar
        </Button>
      </form>
    </Modal>
  );
}
