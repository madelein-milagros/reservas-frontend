"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import { useAuth } from "../lib/auth-context";
import { historialCliente, cancelarReserva } from "../lib/api";

type Reserva = {
  id: number;
  fecha: string;
  hora: string;
  estado: "pendiente" | "confirmada" | "cancelada" | "atendida";
  notas: string | null;
  servicio: { nombre: string; precio: string; duracionMinutos: number };
  operador: { nombre: string } | null;
};

const estiloEstado: Record<string, string> = {
  pendiente: "bg-rose/20 text-accent",
  confirmada: "bg-primary-light/40 text-primary",
  cancelada: "bg-gray-200 text-gray-500",
  atendida: "bg-dark/10 text-dark",
};

export default function MisReservasPage() {
  const { usuario, token, cargando: cargandoAuth } = useAuth();
  const router = useRouter();

  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [cancelandoId, setCancelandoId] = useState<number | null>(null);

  useEffect(() => {
    if (!cargandoAuth && !usuario) {
      router.push("/login");
    }
  }, [cargandoAuth, usuario, router]);

  const cargar = async () => {
    if (!token) return;
    try {
      const data = await historialCliente(token);
      setReservas(data);
    } catch (err: any) {
      setError(err.message || "No se pudo cargar tu historial.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (token) cargar();
  }, [token]);

  const handleCancelar = async (id: number) => {
    if (!token) return;
    setCancelandoId(id);
    try {
      await cancelarReserva(token, id);
      await cargar();
    } catch (err: any) {
      setError(err.message || "No se pudo cancelar la reserva.");
    } finally {
      setCancelandoId(null);
    }
  };

  if (cargandoAuth || !usuario) return null;

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-gray-50 px-6 py-10">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold text-dark mb-1">Mis reservas</h1>
          <p className="text-gray-500 mb-8">Historial de tus citas agendadas.</p>

          {cargando && <p className="text-gray-500">Cargando...</p>}
          {error && (
            <p className="text-accent bg-rose/20 rounded-md px-4 py-2 mb-4 text-sm">{error}</p>
          )}

          <div className="space-y-4">
            {reservas.map((reserva) => (
              <div
                key={reserva.id}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between flex-wrap gap-4"
              >
                <div>
                  <h3 className="font-semibold text-dark">{reserva.servicio.nombre}</h3>
                  <p className="text-sm text-gray-500">
                    {reserva.fecha} · {reserva.hora.slice(0, 5)}
                  </p>
                  {reserva.operador && (
                    <p className="text-xs text-gray-400 mt-1">
                      Atendido por: {reserva.operador.nombre}
                    </p>
                  )}
                  {reserva.notas && (
                    <p className="text-xs text-gray-400 mt-1">Nota: {reserva.notas}</p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs font-medium px-3 py-1 rounded-full capitalize ${estiloEstado[reserva.estado]}`}
                  >
                    {reserva.estado}
                  </span>

                  {(reserva.estado === "pendiente" || reserva.estado === "confirmada") && (
                    <button
                      onClick={() => handleCancelar(reserva.id)}
                      disabled={cancelandoId === reserva.id}
                      className="text-xs font-medium text-accent hover:underline disabled:opacity-50"
                    >
                      {cancelandoId === reserva.id ? "Cancelando..." : "Cancelar"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {!cargando && reservas.length === 0 && (
            <p className="text-gray-400 text-center mt-10">
              Aún no tienes reservas. Ve a{" "}
              <a href="/servicios" className="text-primary hover:underline">
                servicios
              </a>{" "}
              para agendar una.
            </p>
          )}
        </div>
      </main>
    </>
  );
}