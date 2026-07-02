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
import { 
  Users, 
  LayoutList, 
  AlertCircle, 
  Plus, 
  Trash2, 
  Search, 
  Mail, 
  ShieldCheck, 
  Clock, 
  DollarSign, 
  Power 
} from "lucide-react";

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
      <main className="flex-1 bg-gray-50/50 px-6 py-10 min-h-[calc(100vh-73px)]">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8 animate-fade-in">
            <h1 className="text-3xl font-extrabold text-dark mb-2 tracking-tight">Panel de Administrador</h1>
            <p className="text-gray-500 text-lg">Gestiona usuarios y servicios del sistema.</p>
          </div>

          <div className="flex gap-2 mb-8 bg-gray-200/50 p-1.5 rounded-xl w-fit animate-fade-in">
            <button
              onClick={() => setTab("usuarios")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 ${
                tab === "usuarios" 
                  ? "bg-white text-primary shadow-sm" 
                  : "text-gray-500 hover:text-dark hover:bg-gray-200/50"
              }`}
            >
              <Users className="w-4 h-4" />
              Usuarios
            </button>
            <button
              onClick={() => setTab("servicios")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 ${
                tab === "servicios" 
                  ? "bg-white text-primary shadow-sm" 
                  : "text-gray-500 hover:text-dark hover:bg-gray-200/50"
              }`}
            >
              <LayoutList className="w-4 h-4" />
              Servicios
            </button>
          </div>

          <div className="animate-slide-up">
            {tab === "usuarios" ? <GestionUsuarios token={token!} /> : <GestionServicios token={token!} />}
          </div>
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
      {error && (
        <div className="bg-rose/10 border border-rose/20 text-accent rounded-lg px-4 py-3 mb-6 text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-rose" />
          {error}
        </div>
      )}

      <div className="flex justify-end mb-6">
        <button
          onClick={() => setMostrarForm(!mostrarForm)}
          className={`flex items-center gap-2 transition-all text-white text-sm font-medium px-5 py-2.5 rounded-lg shadow-sm ${
            mostrarForm ? "bg-gray-500 hover:bg-gray-600" : "bg-primary hover:bg-primary-light"
          }`}
        >
          {mostrarForm ? (
            "Cancelar"
          ) : (
            <>
              <Plus className="w-4 h-4" /> Nuevo usuario
            </>
          )}
        </button>
      </div>

      {mostrarForm && (
        <form
          onSubmit={handleCrear}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8 grid sm:grid-cols-2 gap-5 animate-slide-up"
        >
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Nombre completo</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Users className="h-4 w-4 text-gray-400" />
              </div>
              <input
                required
                placeholder="Ej. Juan Pérez"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="pl-10 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Correo electrónico</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail className="h-4 w-4 text-gray-400" />
              </div>
              <input
                required
                type="email"
                placeholder="juan@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Contraseña</label>
            <input
              required
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Rol de sistema</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <ShieldCheck className="h-4 w-4 text-gray-400" />
              </div>
              <select
                aria-label="Seleccionar rol para nuevo usuario"
                value={rol}
                onChange={(e) => setRol(e.target.value)}
                className="pl-10 appearance-none w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-sm cursor-pointer"
              >
                <option value="cliente">Cliente</option>
                <option value="operador">Operador</option>
                <option value="administrador">Administrador</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
              </div>
            </div>
          </div>
          <div className="sm:col-span-2 pt-2">
            <button
              type="submit"
              disabled={enviando}
              className="w-full bg-primary hover:bg-primary-light transition-all text-white text-sm font-medium py-2.5 rounded-lg disabled:opacity-50 shadow-sm shadow-primary/20"
            >
              {enviando ? "Creando usuario..." : "Registrar usuario"}
            </button>
          </div>
        </form>
      )}

      {cargando ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50/80 text-gray-500 uppercase text-xs font-semibold border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Usuario</th>
                <th className="px-6 py-4">Rol</th>
                <th className="px-6 py-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3].map((i) => (
                <tr key={i} className="animate-pulse border-b border-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-200"></div>
                      <div>
                        <div className="h-4 bg-gray-200 rounded w-32 mb-1.5"></div>
                        <div className="h-3 bg-gray-100 rounded w-24"></div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4"><div className="h-8 bg-gray-200 rounded-lg w-32"></div></td>
                  <td className="px-6 py-4 text-right"><div className="h-8 bg-gray-200 rounded-lg w-10 ml-auto"></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead className="bg-gray-50/80 text-gray-500 uppercase text-xs font-semibold border-b border-gray-100">
                <tr>
                  <th scope="col" className="px-6 py-4 rounded-tl-xl">Usuario</th>
                  <th scope="col" className="px-6 py-4">Rol en el sistema</th>
                  <th scope="col" className="px-6 py-4 text-right rounded-tr-xl">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {usuarios.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs uppercase">
                          {u.nombre.charAt(0)}
                        </div>
                        <div>
                          <div className="font-semibold text-dark">{u.nombre}</div>
                          <div className="text-xs text-gray-500">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="relative w-40">
                        <select
                          aria-label={`Cambiar rol de ${u.nombre}`}
                          value={u.rol}
                          onChange={(e) => handleCambiarRol(u.id, e.target.value)}
                          className="appearance-none w-full bg-white border border-gray-200 text-gray-700 rounded-lg px-3 py-1.5 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all hover:border-gray-300 cursor-pointer"
                        >
                          <option value="cliente">Cliente</option>
                          <option value="operador">Operador</option>
                          <option value="administrador">Administrador</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                          <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleEliminar(u.id)}
                        aria-label={`Eliminar usuario ${u.nombre}`}
                        className="text-gray-400 hover:text-rose hover:bg-rose/10 p-2 rounded-lg transition-colors inline-flex items-center justify-center"
                        title="Eliminar usuario"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {usuarios.length === 0 && (
            <div className="p-10 text-center text-gray-500 flex flex-col items-center">
              <Search className="w-8 h-8 text-gray-300 mb-3" />
              No hay usuarios registrados.
            </div>
          )}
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
      {error && (
        <div className="bg-rose/10 border border-rose/20 text-accent rounded-lg px-4 py-3 mb-6 text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-rose" />
          {error}
        </div>
      )}

      <div className="flex justify-end mb-6">
        <button
          onClick={() => setMostrarForm(!mostrarForm)}
          className={`flex items-center gap-2 transition-all text-white text-sm font-medium px-5 py-2.5 rounded-lg shadow-sm ${
            mostrarForm ? "bg-gray-500 hover:bg-gray-600" : "bg-primary hover:bg-primary-light"
          }`}
        >
          {mostrarForm ? (
            "Cancelar"
          ) : (
            <>
              <Plus className="w-4 h-4" /> Nuevo servicio
            </>
          )}
        </button>
      </div>

      {mostrarForm && (
        <form
          onSubmit={handleCrear}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8 grid sm:grid-cols-2 gap-5 animate-slide-up"
        >
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Nombre del servicio</label>
            <input
              required
              placeholder="Ej. Limpieza Dental"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Descripción</label>
            <textarea
              placeholder="Detalles sobre lo que incluye el servicio..."
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-sm resize-none"
              rows={3}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Duración (minutos)</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Clock className="h-4 w-4 text-gray-400" />
              </div>
              <input
                required
                type="number"
                min={5}
                placeholder="30"
                value={duracionMinutos}
                onChange={(e) => setDuracionMinutos(Number(e.target.value))}
                className="pl-10 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Precio (S/)</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <DollarSign className="h-4 w-4 text-gray-400" />
              </div>
              <input
                required
                type="number"
                step="0.01"
                min={0}
                placeholder="50.00"
                value={precio}
                onChange={(e) => setPrecio(Number(e.target.value))}
                className="pl-10 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-sm"
              />
            </div>
          </div>
          <div className="sm:col-span-2 pt-2">
            <button
              type="submit"
              disabled={enviando}
              className="w-full bg-primary hover:bg-primary-light transition-all text-white text-sm font-medium py-2.5 rounded-lg disabled:opacity-50 shadow-sm shadow-primary/20"
            >
              {enviando ? "Creando servicio..." : "Guardar servicio"}
            </button>
          </div>
        </form>
      )}

      {cargando ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm animate-pulse">
              <div className="flex justify-between items-center mb-4">
                <div className="h-5 bg-gray-200 rounded w-1/2"></div>
                <div className="h-5 bg-gray-100 rounded-full w-16"></div>
              </div>
              <div className="h-4 bg-gray-100 rounded w-full mb-2"></div>
              <div className="h-4 bg-gray-100 rounded w-3/4 mb-6"></div>
              <div className="flex gap-2">
                <div className="h-8 bg-gray-200 rounded-lg w-1/2"></div>
                <div className="h-8 bg-gray-200 rounded-lg w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {servicios.map((s, index) => (
            <div 
              key={s.id} 
              className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-6 transition-all duration-300 animate-slide-up relative overflow-hidden group ${!s.activo ? 'opacity-70 grayscale-[20%]' : ''}`}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              {!s.activo && (
                <div className="absolute top-0 right-0 left-0 h-1 bg-gray-300"></div>
              )}
              {s.activo && (
                <div className="absolute top-0 right-0 left-0 h-1 bg-primary"></div>
              )}
              
              <div className="flex justify-between items-start mb-3 mt-1">
                <h3 className="font-bold text-dark text-lg pr-4">{s.nombre}</h3>
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-full shrink-0 ${
                    s.activo ? "bg-primary-light/20 text-primary" : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {s.activo ? "Activo" : "Inactivo"}
                </span>
              </div>
              <p className="text-sm text-gray-500 mb-5 leading-relaxed line-clamp-3 min-h-[60px]">{s.descripcion}</p>
              
              <div className="flex justify-between text-sm text-gray-600 mb-5 pb-5 border-b border-gray-50">
                <div className="flex items-center gap-1.5 font-bold text-dark">
                  <DollarSign className="w-4 h-4 text-primary" />
                  {Number(s.precio).toFixed(2)}
                </div>
                <div className="flex items-center gap-1.5 font-medium text-gray-500">
                  <Clock className="w-4 h-4 text-gray-400" />
                  {s.duracionMinutos} min
                </div>
              </div>
              
              <div className="flex gap-3 text-sm font-medium">
                <button 
                  onClick={() => handleToggleActivo(s)} 
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border transition-colors ${
                    s.activo 
                      ? "border-gray-200 text-gray-600 hover:bg-gray-50" 
                      : "border-primary/30 text-primary hover:bg-primary/5"
                  }`}
                >
                  <Power className="w-4 h-4" />
                  {s.activo ? "Desactivar" : "Activar"}
                </button>
                <button 
                  onClick={() => handleEliminar(s.id)} 
                  aria-label={`Eliminar servicio ${s.nombre}`}
                  className="px-3 border border-gray-200 text-gray-400 hover:text-rose hover:bg-rose/5 hover:border-rose/30 rounded-lg transition-colors flex items-center justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          {servicios.length === 0 && (
            <div className="sm:col-span-2 lg:col-span-3 p-10 text-center text-gray-500 flex flex-col items-center">
              <LayoutList className="w-8 h-8 text-gray-300 mb-3" />
              No hay servicios registrados.
            </div>
          )}
        </div>
      )}
    </div>
  );
}