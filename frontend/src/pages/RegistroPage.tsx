import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { RegistroSuccess } from "@/pages/registro/RegistroSuccess";
import { RegistroTopBar } from "@/pages/registro/RegistroTopBar";
import { RegistroHeader } from "@/pages/registro/RegistroHeader";
import { RegistroForm } from "@/pages/registro/RegistroForm";
import { REGISTRO_INITIAL } from "@/pages/registro/registro.types";
import type { RegistroErrors, RegistroFormState } from "@/pages/registro/registro.types";

export function RegistroPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState<RegistroFormState>(REGISTRO_INITIAL);
  const [errors, setErrors] = useState<RegistroErrors>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validate = (): boolean => {
    const e: typeof errors = {};
    if (!form.nombre.trim()) e.nombre = "El nombre es obligatorio";
    if (!form.apellido.trim()) e.apellido = "El apellido es obligatorio";
    if (!form.documento.trim()) e.documento = "El documento es obligatorio";
    else if (!/^\d{6,15}$/.test(form.documento))
      e.documento = "El documento debe tener entre 6 y 15 dígitos";
    if (!form.cargo.trim()) e.cargo = "Selecciona un cargo";
    if (!form.correo.trim()) e.correo = "El correo es obligatorio";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.correo))
      e.correo = "Correo no válido";
    if (form.password.length < 8)
      e.password = "Mínimo 8 caracteres";
    else if (!/[A-Z]/.test(form.password) || !/\d/.test(form.password))
      e.password = "Debe incluir al menos una mayúscula y un número";
    if (form.confirmPassword !== form.password)
      e.confirmPassword = "Las contraseñas no coinciden";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    // MOCK: cuando exista backend → api.post("/auth/registro", form)
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    setSuccess(true);
  };

  if (success) {
    return <RegistroSuccess correo={form.correo} onContinue={() => navigate("/")} />;
  }

  return (
    <div className="min-h-screen bg-app-muted">
      <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-8 sm:px-6">
        <RegistroTopBar />

        <Card padding="lg">
          <RegistroHeader />
          <RegistroForm
            form={form}
            errors={errors}
            loading={loading}
            onChange={handleChange}
            onCargoChange={(cargo) => setForm((p) => ({ ...p, cargo }))}
            onSubmit={handleSubmit}
          />
        </Card>
      </div>
    </div>
  );
}
