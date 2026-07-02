"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import { useAuth } from "../lib/auth-context";
import { listarReservas, actualizarReserva } from "../lib/api";

type Reserva = {
  id: number;
  fecha: string;
  hora: string;
  estado: "pendiente" | "confirmada" | "cancelada" | "atendida";
  notas: string | null;
  usuario: { nombre: string; email: string };
  servicio: { nombre: string; precio: string };
};

const estiloEstado: Record<string, string> = {
  pendiente: "bg-rose/20 text-accent",
  confirmada: "bg-primary-light/40 text-primary",
  cancelada: "bg-gray-200 text-gray-500",
  atendida: "bg-dark/10 text-dark",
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
      <main className="flex-1 bg-gray-50 px-6 py-10">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-2xl font-bold text-dark mb-1">Panel de Operador</h1>
          <p className="text-gray-500 mb-8">Gestiona el estado de las reservas de clientes.</p>

          {cargando && <p className="text-gray-500">Cargando...</p>}
          {error && (
            <p className="text-accent bg-rose/20 rounded-md px-4 py-2 mb-4 text-sm">{error}</p>
          )}

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-dark text-white text-left">
                <tr>
                  <th className="px-4 py-3">Cliente</th>
                  <th className="px-4 py-3">Servicio</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Hora</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">Acción</th>
                </tr>
              </thead>
              <tbody>
                {reservas.map((reserva) => (
                  <tr key={reserva.id} className="border-t border-gray-100">
                    <td className="px-4 py-3">
                      <div className="font-medium text-dark">{reserva.usuario.nombre}</div>
                      <div className="text-xs text-gray-400">{reserva.usuario.email}</div>
                    </td>
                    <td className="px-4 py-3">{reserva.servicio.nombre}</td>
                    <td className="px-4 py-3">{reserva.fecha}</td>
                    <td className="px-4 py-3">{reserva.hora.slice(0, 5)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-medium px-3 py-1 rounded-full capitalize ${estiloEstado[reserva.estado]}`}
                      >
                        {reserva.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                      aria-label="Cambiar estado de reserva"
                        value={reserva.estado}
                        disabled={actualizandoId === reserva.id}
                        onChange={(e) => cambiarEstado(reserva.id, e.target.value)}
                        className="border border-gray-300 rounded-md px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="pendiente">Pendiente</option>
                        <option value="confirmada">Confirmada</option>
                        <option value="atendida">Atendida</option>
                        <option value="cancelada">Cancelada</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!cargando && reservas.length === 0 && (
            <p className="text-gray-400 text-center mt-10">No hay reservas registradas.</p>
          )}
        </div>
      </main>
    </>
  );
}