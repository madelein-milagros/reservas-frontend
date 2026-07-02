"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import { useAuth } from "../lib/auth-context";
import { historialCliente, cancelarReserva } from "../lib/api";
import { Calendar, Clock, AlertCircle, XCircle, CheckCircle2, User, FileText, Ban } from "lucide-react";

type Reserva = {
  id: number;
  fecha: string;
  hora: string;
  estado: "pendiente" | "confirmada" | "cancelada" | "atendida";
  notas: string | null;
  servicio: { nombre: string; precio: string; duracionMinutos: number };
  operador: { nombre: string } | null;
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
      return <Clock className="w-3.5 h-3.5" />;
    case "confirmada":
      return <CheckCircle2 className="w-3.5 h-3.5" />;
    case "cancelada":
      return <Ban className="w-3.5 h-3.5" />;
    case "atendida":
      return <CheckCircle2 className="w-3.5 h-3.5" />;
    default:
      return null;
  }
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
      <main className="flex-1 bg-gray-50/50 px-6 py-10 min-h-[calc(100vh-73px)]">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8 animate-fade-in">
            <h1 className="text-3xl font-extrabold text-dark mb-2 tracking-tight">Mis reservas</h1>
            <p className="text-gray-500 text-lg">Historial de tus citas agendadas y su estado actual.</p>
          </div>

          {error && (
            <div className="bg-rose/10 border border-rose/20 text-accent rounded-lg px-4 py-3 mb-6 text-sm flex items-center gap-2 animate-fade-in">
              <AlertCircle className="w-5 h-5 text-rose" />
              {error}
            </div>
          )}

          {cargando ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pulse">
                  <div className="space-y-3 w-full sm:w-1/2">
                    <div className="h-6 bg-gray-200 rounded w-2/3"></div>
                    <div className="h-4 bg-gray-100 rounded w-1/2"></div>
                    <div className="h-4 bg-gray-100 rounded w-1/3"></div>
                  </div>
                  <div className="flex flex-col sm:items-end gap-3">
                    <div className="h-6 bg-gray-200 rounded-full w-24"></div>
                    <div className="h-8 bg-gray-100 rounded-lg w-24"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : reservas.length > 0 ? (
            <div className="space-y-4">
              {reservas.map((reserva, index) => (
                <div
                  key={reserva.id}
                  className="bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 transition-all duration-300 animate-slide-up"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="flex-1">
                    <h3 className="font-bold text-xl text-dark mb-3 flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary/40 hidden sm:block"></div>
                      {reserva.servicio.nombre}
                    </h3>
                    
                    <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-sm text-gray-500 mb-3">
                      <div className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1 rounded-md">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="font-medium text-gray-600">{reserva.fecha}</span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1 rounded-md">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="font-medium text-gray-600">{reserva.hora.slice(0, 5)}</span>
                      </div>
                    </div>

                    {(reserva.operador || reserva.notas) && (
                      <div className="space-y-2 mt-3 pt-3 border-t border-gray-50">
                        {reserva.operador && (
                          <div className="flex items-center gap-1.5 text-xs text-gray-500">
                            <User className="w-3.5 h-3.5 text-gray-400" />
                            <span>Atendido por: <span className="font-medium text-gray-700">{reserva.operador.nombre}</span></span>
                          </div>
                        )}
                        {reserva.notas && (
                          <div className="flex items-start gap-1.5 text-xs text-gray-500">
                            <FileText className="w-3.5 h-3.5 text-gray-400 mt-0.5 shrink-0" />
                            <span className="italic">"{reserva.notas}"</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 min-w-[120px] pt-4 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full capitalize border ${getBadgeStyle(reserva.estado)}`}
                    >
                      {getStatusIcon(reserva.estado)}
                      {reserva.estado}
                    </span>

                    {(reserva.estado === "pendiente" || reserva.estado === "confirmada") && (
                      <button
                        onClick={() => handleCancelar(reserva.id)}
                        disabled={cancelandoId === reserva.id}
                        aria-label={`Cancelar reserva de ${reserva.servicio.nombre}`}
                        className="flex items-center justify-center gap-1.5 text-sm font-medium text-rose hover:text-white border border-rose/30 hover:border-transparent hover:bg-rose transition-all rounded-lg px-3 py-1.5 disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
                      >
                        {cancelandoId === reserva.id ? (
                          <>
                            <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                            Cancelando
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4" />
                            Cancelar
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center max-w-lg mx-auto animate-fade-in">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
                <Calendar className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-dark mb-2">Aún no tienes reservas</h3>
              <p className="text-gray-500 mb-6">
                No has agendado ninguna cita todavía. Explora nuestros servicios y reserva tu primer turno.
              </p>
              <a 
                href="/servicios" 
                className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-light transition-colors text-white font-medium px-6 py-2.5 rounded-lg shadow-sm"
              >
                Ver servicios
              </a>
            </div>
          )}
        </div>
      </main>
    </>
  );
}