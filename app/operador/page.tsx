"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import { useAuth } from "../lib/auth-context";
import { listarReservas, actualizarReserva } from "../lib/api";
import { AlertCircle, Clock, CheckCircle2, Ban, Calendar, User, Search, RefreshCw } from "lucide-react";

type Reserva = {
  id: number;
  fecha: string;
  hora: string;
  estado: "pendiente" | "confirmada" | "cancelada" | "atendida";
  notas: string | null;
  usuario: { nombre: string; email: string };
  servicio: { nombre: string; precio: string };
};

const getBadgeStyle = (estado: string) => {
  switch (estado) {
    case "pendiente":
      return "bg-rose/10 text-rose border-rose/20";
    case "confirmada":
      return "bg-primary-light/20 text-primary border-primary-light/30";
    case "cancelada":
      return "bg-gray-100 text-gray-500 border-gray-200";
    case "atendida":
      return "bg-dark/5 text-dark border-dark/10";
    default:
      return "bg-gray-100 text-gray-500 border-gray-200";
  }
};

const getStatusIcon = (estado: string) => {
  switch (estado) {
    case "pendiente":
      return <Clock className="w-3.5 h-3.5 mr-1.5" />;
    case "confirmada":
      return <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />;
    case "cancelada":
      return <Ban className="w-3.5 h-3.5 mr-1.5" />;
    case "atendida":
      return <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />;
    default:
      return null;
  }
};

export default function OperadorPage() {
  const { usuario, token, cargando: cargandoAuth } = useAuth();
  const router = useRouter();

  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [actualizandoId, setActualizandoId] = useState<number | null>(null);

  useEffect(() => {
    if (!cargandoAuth) {
      if (!usuario) router.push("/login");
      else if (usuario.rol !== "operador" && usuario.rol !== "administrador") {
        router.push("/servicios");
      }
    }
  }, [cargandoAuth, usuario, router]);

  const cargar = async () => {
    if (!token) return;
    setCargando(true);
    try {
      const data = await listarReservas(token);
      setReservas(data);
    } catch (err: any) {
      setError(err.message || "No se pudieron cargar las reservas.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (token) cargar();
  }, [token]);

  const cambiarEstado = async (id: number, estado: string) => {
    if (!token) return;
    setActualizandoId(id);
    try {
      await actualizarReserva(token, id, { estado });
      await cargar();
    } catch (err: any) {
      setError(err.message || "No se pudo actualizar la reserva.");
    } finally {
      setActualizandoId(null);
    }
  };

  if (cargandoAuth || !usuario) return null;

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-gray-50/50 px-6 py-10 min-h-[calc(100vh-73px)]">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 animate-fade-in">
            <div>
              <h1 className="text-3xl font-extrabold text-dark mb-2 tracking-tight">Panel de Operador</h1>
              <p className="text-gray-500 text-lg">Gestiona y actualiza el estado de las reservas de los clientes.</p>
            </div>
            <button 
              onClick={cargar} 
              disabled={cargando}
              className="flex items-center gap-2 bg-white border border-gray-200 text-gray-600 hover:text-primary hover:bg-primary/5 hover:border-primary/30 px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${cargando ? 'animate-spin' : ''}`} />
              Actualizar
            </button>
          </div>

          {error && (
            <div className="bg-rose/10 border border-rose/20 text-accent rounded-lg px-4 py-3 mb-6 text-sm flex items-center gap-2 animate-fade-in">
              <AlertCircle className="w-5 h-5 text-rose" />
              {error}
            </div>
          )}

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-slide-up">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="bg-gray-50/80 text-gray-500 uppercase text-xs font-semibold border-b border-gray-100">
                  <tr>
                    <th scope="col" className="px-6 py-4 rounded-tl-xl">Cliente</th>
                    <th scope="col" className="px-6 py-4">Servicio</th>
                    <th scope="col" className="px-6 py-4">Fecha / Hora</th>
                    <th scope="col" className="px-6 py-4">Estado</th>
                    <th scope="col" className="px-6 py-4 rounded-tr-xl">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {cargando ? (
                    // Skeleton para tabla
                    [1, 2, 3, 4, 5].map((i) => (
                      <tr key={i} className="animate-pulse">
                        <td className="px-6 py-4">
                          <div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
                          <div className="h-3 bg-gray-100 rounded w-24"></div>
                        </td>
                        <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-24"></div></td>
                        <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-28"></div></td>
                        <td className="px-6 py-4"><div className="h-6 bg-gray-200 rounded-full w-24"></div></td>
                        <td className="px-6 py-4"><div className="h-8 bg-gray-200 rounded-lg w-32"></div></td>
                      </tr>
                    ))
                  ) : reservas.length > 0 ? (
                    reservas.map((reserva) => (
                      <tr key={reserva.id} className="hover:bg-gray-50/50 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                              {reserva.usuario.nombre.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-semibold text-dark">{reserva.usuario.nombre}</div>
                              <div className="text-xs text-gray-500">{reserva.usuario.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-medium text-gray-700">
                          {reserva.servicio.nombre}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-gray-600">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            {reserva.fecha}
                            <span className="text-gray-300">|</span>
                            {reserva.hora.slice(0, 5)}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full capitalize border ${getBadgeStyle(reserva.estado)}`}
                          >
                            {getStatusIcon(reserva.estado)}
                            {reserva.estado}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="relative">
                            <select
                              aria-label={`Cambiar estado de reserva para ${reserva.usuario.nombre}`}
                              value={reserva.estado}
                              disabled={actualizandoId === reserva.id}
                              onChange={(e) => cambiarEstado(reserva.id, e.target.value)}
                              className="appearance-none w-full bg-white border border-gray-200 text-gray-700 rounded-lg px-3 py-1.5 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all disabled:opacity-50 disabled:bg-gray-50 hover:border-gray-300 cursor-pointer"
                            >
                              <option value="pendiente">Pendiente</option>
                              <option value="confirmada">Confirmada</option>
                              <option value="atendida">Atendida</option>
                              <option value="cancelada">Cancelada</option>
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                            </div>
                            {actualizandoId === reserva.id && (
                              <div className="absolute inset-0 bg-white/50 flex items-center justify-center rounded-lg">
                                <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : null}
                </tbody>
              </table>
            </div>
            
            {!cargando && reservas.length === 0 && (
              <div className="p-12 text-center flex flex-col items-center">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4 text-gray-300">
                  <Search className="w-8 h-8" />
                </div>
                <p className="text-gray-500 font-medium">No hay reservas registradas en el sistema.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}