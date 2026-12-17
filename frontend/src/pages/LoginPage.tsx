import axios from "axios";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/lib/api";
import { panelHome } from "@/lib/permissions";
import { LoginBrandPanel } from "@/pages/login/LoginBrandPanel";
import { LoginHeading } from "@/pages/login/LoginHeading";
import { LoginErrorAlert } from "@/pages/login/LoginErrorAlert";
import { LoginForm } from "@/pages/login/LoginForm";
import { LoginMfaModal } from "@/pages/login/LoginMfaModal";
import type { MfaState } from "@/pages/login/LoginMfaModal";
import { LoginLinks } from "@/pages/login/LoginLinks";

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  // La URL pretendida (ej. la hoja de vida al escanear un QR sin sesión)
  // llega por `state.from` (ProtectedRoute) o por `?next=` (el interceptor
  // de api.ts cuando expira la sesión). Sólo respetamos rutas internas.
  const fromState = (location.state as { from?: string } | null)?.from;
  const fromQuery = new URLSearchParams(location.search).get("next");
  const target = fromState ?? fromQuery ?? "";
  const explicitRedirect =
    typeof target === "string" && target.startsWith("/") && !target.startsWith("//")
      ? target
      : null;

  const [formData, setFormData] = useState({ username: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  // Paso MFA: "none" (usuario+clave), "code" (dispositivo nuevo) o "setup" (primer uso).
  const [mfa, setMfa] = useState<MfaState>({
    step: "none",
  });
  const [otp, setOtp] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const u = await login(mfa.step === "none" ? formData : { ...formData, otp });
      navigate(explicitRedirect ?? panelHome(u.role), { replace: true });
    } catch (err) {
      const data = axios.isAxiosError(err) ? err.response?.data : undefined;
      const code: string | undefined = data?.code;
      if (code === "mfa_setup_required") {
        setMfa({ step: "setup", secret: data?.secret, uri: data?.otpauth_uri });
        setOtp("");
      } else if (code === "mfa_required") {
        setMfa({ step: "code", uri: data?.otpauth_uri });
        setOtp("");
      } else if (code === "mfa_invalid" || code === "mfa_locked") {
        setError(data?.detail ?? "Código inválido.");
      } else if (code === "user_not_found" || (axios.isAxiosError(err) && err.response?.status === 401)) {
        // Mismo mensaje para usuario inexistente y clave incorrecta: no revela
        // qué usuarios existen.
        console.error("Permiso no autorizado");
        setError("Acceso no autorizado");
      } else {
        setError(getApiErrorMessage(err, "Credenciales inválidas"));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-dvh w-full grid-cols-1 lg:grid-cols-2">
      <LoginBrandPanel />

      <section className="flex min-h-dvh min-w-0 items-center justify-center bg-app px-8 py-6">
        <div className="w-full max-w-sm">
          <LoginHeading />

          {error && <LoginErrorAlert message={error} />}

          <LoginForm
            username={formData.username}
            password={formData.password}
            loading={loading}
            onChange={handleChange}
            onSubmit={handleSubmit}
          />

          <LoginMfaModal
            mfa={mfa}
            otp={otp}
            setOtp={setOtp}
            error={error}
            loading={loading}
            onClose={() => {
              setMfa({ step: "none" });
              setOtp("");
            }}
            onSubmit={handleSubmit}
          />

          <LoginLinks />
        </div>
      </section>
    </div>
  );
}
