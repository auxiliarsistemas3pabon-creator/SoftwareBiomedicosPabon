export interface RegistroFormState {
  nombre: string;
  apellido: string;
  documento: string;
  cargo: string;
  correo: string;
  password: string;
  confirmPassword: string;
}

export type RegistroErrors = Partial<Record<keyof RegistroFormState, string>>;

export const REGISTRO_INITIAL: RegistroFormState = {
  nombre: "",
  apellido: "",
  documento: "",
  cargo: "",
  correo: "",
  password: "",
  confirmPassword: "",
};
