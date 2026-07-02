const API_URL = "https://sistema-reserva-ze2z.onrender.com/api";

type FetchOptions = {
  method?: string;
  body?: any;
  token?: string | null;
};

async function apiFetch(endpoint: string, options: FetchOptions = {}) {
  const { method = "GET", body, token } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.mensaje || "Error en la petición.");
  }

  return data;
}

// ---- AUTH ----
export const registrar = (nombre: string, email: string, password: string) =>
  apiFetch("/auth/registro", { method: "POST", body: { nombre, email, password } });

export const login = (email: string, password: string) =>
  apiFetch("/auth/login", { method: "POST", body: { email, password } });

// ---- SERVICIOS ----
export const listarServicios = (token: string) =>
  apiFetch("/servicios", { token });

export const crearServicio = (token: string, data: any) =>
  apiFetch("/servicios", { method: "POST", body: data, token });

export const actualizarServicio = (token: string, id: number, data: any) =>
  apiFetch(`/servicios/${id}`, { method: "PUT", body: data, token });

export const eliminarServicio = (token: string, id: number) =>
  apiFetch(`/servicios/${id}`, { method: "DELETE", token });

// ---- RESERVAS ----
export const crearReserva = (token: string, data: any) =>
  apiFetch("/reservas", { method: "POST", body: data, token });

export const listarReservas = (token: string) =>
  apiFetch("/reservas", { token });

export const historialCliente = (token: string) =>
  apiFetch("/reservas/historial", { token });

export const actualizarReserva = (token: string, id: number, data: any) =>
  apiFetch(`/reservas/${id}`, { method: "PUT", body: data, token });

export const cancelarReserva = (token: string, id: number) =>
  apiFetch(`/reservas/${id}/cancelar`, { method: "PUT", token });

// ---- USUARIOS (admin) ----
export const listarUsuarios = (token: string) =>
  apiFetch("/usuarios", { token });

export const crearUsuario = (token: string, data: any) =>
  apiFetch("/usuarios", { method: "POST", body: data, token });

export const actualizarUsuario = (token: string, id: number, data: any) =>
  apiFetch(`/usuarios/${id}`, { method: "PUT", body: data, token });

export const eliminarUsuario = (token: string, id: number) =>
  apiFetch(`/usuarios/${id}`, { method: "DELETE", token });