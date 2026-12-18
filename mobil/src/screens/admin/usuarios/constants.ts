import type { Rol } from "@/types/auth";

export interface CreateForm {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: Rol;
  phone: string;
  password: string;
  is_active: boolean;
}

export function emptyForm(): CreateForm {
  return {
    username: "",
    email: "",
    first_name: "",
    last_name: "",
    role: "tecnico",
    phone: "",
    password: "",
    is_active: true,
  };
}
