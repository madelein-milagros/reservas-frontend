"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import { useAuth } from "../lib/auth-context";
import {
  listarUsuarios,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
  listarServicios,
  crearServicio,
  actualizarServicio,
  eliminarServicio,
} from "../lib/api";

type Usuario = {
  id: number;
  nombre: string;
  email: string;
  rol: "cliente" | "operador" | "administrador";
};

type Servicio = {
  id: number;
  nombre: string;
  descripcion: string;
  duracionMinutos: number;
  precio: string;
  activo: boolean;
};

export default function AdminPage() {
  const { usuario, token, cargando: cargandoAuth } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<"usuarios" | "servicios">("usuarios");

  useEffect(() => {
    if (!cargandoAuth) {
      if (!usuario) router.push("/login");
      else if (usuario.rol !== "administrador") router.push("/servicios");
    }
  }, [cargandoAuth, usuario, router]);

  if (cargandoAuth || !usuario) return null;

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-gray-50 px-6 py-10">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-2xl font-bold text-dark mb-1">Panel de Administrador</h1>
          <p className="text-gray-500 mb-6">Gestiona usuarios y servicios del sistema.</p>

          <div className="flex gap-2 mb-6">
            <button
              onClick={() => setTab("usuarios")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                tab === "usuarios" ? "bg-primary text-white" : "bg-white text-gray-500 border border-gray-200"
              }`}
            >
              Usuarios
            </button>
            <button
              onClick={() => setTab("servicios")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                tab === "servicios" ? "bg-primary text-white" : "bg-white text-gray-500 border border-gray-200"
              }`}
            >
              Servicios
            </button>
          </div>

          {tab === "usuarios" ? <GestionUsuarios token={token!} /> : <GestionServicios token={token!} />}
        </div>
      </main>
    </>
  );
}

// ---------- GESTIÓN DE USUARIOS ----------
function GestionUsuarios({ token }: { token: string }) {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mostrarForm, setMostrarForm] = useState(false);

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState("cliente");
  const [enviando, setEnviando] = useState(false);

  const cargar = async () => {
    try {
      const data = await listarUsuarios(token);
      setUsuarios(data);
    } catch (err: any) {
      setError(err.message || "No se pudieron cargar los usuarios.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleCrear = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    setError("");
    try {
      await crearUsuario(token, { nombre, email, password, rol });
      setNombre("");
      setEmail("");
      setPassword("");
      setRol("cliente");
      setMostrarForm(false);
      await cargar();
    } catch (err: any) {
      setError(err.message || "No se pudo crear el usuario.");
    } finally {
      setEnviando(false);
    }
  };

  const handleCambiarRol = async (id: number, nuevoRol: string) => {
    try {
      await actualizarUsuario(token, id, { rol: nuevoRol });
      await cargar();
    } catch (err: any) {
      setError(err.message || "No se pudo actualizar el usuario.");
    }
  };

  const handleEliminar = async (id: number) => {
    if (!confirm("¿Seguro que deseas eliminar este usuario?")) return;
    try {
      await eliminarUsuario(token, id);
      await cargar();
    } catch (err: any) {
      setError(err.message || "No se pudo eliminar el usuario.");
    }
  };

  return (
    <div>
      {error && <p className="text-accent bg-rose/20 rounded-md px-4 py-2 mb-4 text-sm">{error}</p>}

      <div className="flex justify-end mb-4">
        <button
          onClick={() => setMostrarForm(!mostrarForm)}
          className="bg-primary hover:bg-accent transition text-white text-sm font-medium px-4 py-2 rounded-md"
        >
          {mostrarForm ? "Cancelar" : "+ Nuevo usuario"}
        </button>
      </div>

      {mostrarForm && (
        <form
          onSubmit={handleCrear}
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6 grid sm:grid-cols-2 gap-4"
        >
          <input
            required
            placeholder="Nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <input
            required
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <select
          aria-label="Cambiar rol de usuario"
            value={rol}
            onChange={(e) => setRol(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="cliente">Cliente</option>
            <option value="operador">Operador</option>
            <option value="administrador">Administrador</option>
          </select>
          <button
            type="submit"
            disabled={enviando}
            className="sm:col-span-2 bg-primary hover:bg-accent transition text-white text-sm font-medium py-2 rounded-md disabled:opacity-50"
          >
            {enviando ? "Creando..." : "Crear usuario"}
          </button>
        </form>
      )}

      {cargando ? (
        <p className="text-gray-500">Cargando...</p>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-dark text-white text-left">
              <tr>
                <th className="px-4 py-3">Nombre</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Rol</th>
                <th className="px-4 py-3">Acción</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">{u.nombre}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">
                    <select
                      value={u.rol}
                      onChange={(e) => handleCambiarRol(u.id, e.target.value)}
                      className="border border-gray-300 rounded-md px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="cliente">Cliente</option>
                      <option value="operador">Operador</option>
                      <option value="administrador">Administrador</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleEliminar(u.id)}
                      className="text-xs font-medium text-accent hover:underline"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ---------- GESTIÓN DE SERVICIOS ----------
function GestionServicios({ token }: { token: string }) {
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mostrarForm, setMostrarForm] = useState(false);

  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [duracionMinutos, setDuracionMinutos] = useState(30);
  const [precio, setPrecio] = useState(0);
  const [enviando, setEnviando] = useState(false);

  const cargar = async () => {
    try {
      const data = await listarServicios(token);
      setServicios(data);
    } catch (err: any) {
      setError(err.message || "No se pudieron cargar los servicios.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleCrear = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    setError("");
    try {
      await crearServicio(token, { nombre, descripcion, duracionMinutos, precio });
      setNombre("");
      setDescripcion("");
      setDuracionMinutos(30);
      setPrecio(0);
      setMostrarForm(false);
      await cargar();
    } catch (err: any) {
      setError(err.message || "No se pudo crear el servicio.");
    } finally {
      setEnviando(false);
    }
  };

  const handleToggleActivo = async (servicio: Servicio) => {
    try {
      await actualizarServicio(token, servicio.id, { activo: !servicio.activo });
      await cargar();
    } catch (err: any) {
      setError(err.message || "No se pudo actualizar el servicio.");
    }
  };

  const handleEliminar = async (id: number) => {
    if (!confirm("¿Seguro que deseas eliminar este servicio?")) return;
    try {
      await eliminarServicio(token, id);
      await cargar();
    } catch (err: any) {
      setError(err.message || "No se pudo eliminar el servicio.");
    }
  };

  return (
    <div>
      {error && <p className="text-accent bg-rose/20 rounded-md px-4 py-2 mb-4 text-sm">{error}</p>}

      <div className="flex justify-end mb-4">
        <button
          onClick={() => setMostrarForm(!mostrarForm)}
          className="bg-primary hover:bg-accent transition text-white text-sm font-medium px-4 py-2 rounded-md"
        >
          {mostrarForm ? "Cancelar" : "+ Nuevo servicio"}
        </button>
      </div>

      {mostrarForm && (
        <form
          onSubmit={handleCrear}
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6 grid sm:grid-cols-2 gap-4"
        >
          <input
            required
            placeholder="Nombre del servicio"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary sm:col-span-2"
          />
          <textarea
            placeholder="Descripción"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary sm:col-span-2"
            rows={2}
          />
          <input
            required
            type="number"
            min={5}
            placeholder="Duración (minutos)"
            value={duracionMinutos}
            onChange={(e) => setDuracionMinutos(Number(e.target.value))}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <input
            required
            type="number"
            step="0.01"
            min={0}
            placeholder="Precio (S/)"
            value={precio}
            onChange={(e) => setPrecio(Number(e.target.value))}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button
            type="submit"
            disabled={enviando}
            className="sm:col-span-2 bg-primary hover:bg-accent transition text-white text-sm font-medium py-2 rounded-md disabled:opacity-50"
          >
            {enviando ? "Creando..." : "Crear servicio"}
          </button>
        </form>
      )}

      {cargando ? (
        <p className="text-gray-500">Cargando...</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {servicios.map((s) => (
            <div key={s.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-dark">{s.nombre}</h3>
                <span
                  className={`text-xs font-medium px-2 py-1 rounded-full ${
                    s.activo ? "bg-primary-light/40 text-primary" : "bg-gray-200 text-gray-500"
                  }`}
                >
                  {s.activo ? "Activo" : "Inactivo"}
                </span>
              </div>
              <p className="text-sm text-gray-500 mb-3">{s.descripcion}</p>
              <div className="flex justify-between text-sm text-gray-600 mb-4">
                <span>S/ {Number(s.precio).toFixed(2)}</span>
                <span>{s.duracionMinutos} min</span>
              </div>
              <div className="flex gap-3 text-xs font-medium">
                <button onClick={() => handleToggleActivo(s)} className="text-primary hover:underline">
                  {s.activo ? "Desactivar" : "Activar"}
                </button>
                <button onClick={() => handleEliminar(s.id)} className="text-accent hover:underline">
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}