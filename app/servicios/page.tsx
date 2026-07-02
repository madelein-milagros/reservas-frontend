"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import { useAuth } from "../lib/auth-context";
import { listarServicios, crearReserva } from "../lib/api";

type Servicio = {
  id: number;
  nombre: string;
  descripcion: string;
  duracionMinutos: number;
  precio: string;
};

export default function ServiciosPage() {
  const { usuario, token, cargando: cargandoAuth } = useAuth();
  const router = useRouter();

  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [servicioSeleccionado, setServicioSeleccionado] = useState<Servicio | null>(null);
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [notas, setNotas] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState("");

  useEffect(() => {
    if (!cargandoAuth && !usuario) {
      router.push("/login");
    }
  }, [cargandoAuth, usuario, router]);

  useEffect(() => {
    const cargarServicios = async () => {
      if (!token) return;
      try {
        const data = await listarServicios(token);
        setServicios(data);
      } catch (err: any) {
        setError(err.message || "No se pudieron cargar los servicios.");
      } finally {
        setCargando(false);
      }
    };

    if (token) cargarServicios();
  }, [token]);

  const abrirReserva = (servicio: Servicio) => {
    setServicioSeleccionado(servicio);
    setFecha("");
    setHora("");
    setNotas("");
    setMensajeExito("");
  };

  const handleReservar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !servicioSeleccionado) return;

    setEnviando(true);
    setError("");

    try {
      await crearReserva(token, {
        servicioId: servicioSeleccionado.id,
        fecha,
        hora,
        notas,
      });
      setMensajeExito("¡Reserva creada exitosamente!");
      setTimeout(() => {
        setServicioSeleccionado(null);
        setMensajeExito("");
      }, 1800);
    } catch (err: any) {
      setError(err.message || "No se pudo crear la reserva.");
    } finally {
      setEnviando(false);
    }
  };

  if (cargandoAuth || !usuario) return null;

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-gray-50 px-6 py-10">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-2xl font-bold text-dark mb-1">Nuestros servicios</h1>
          <p className="text-gray-500 mb-8">Elige un servicio y agenda tu horario.</p>

          {cargando && <p className="text-gray-500">Cargando servicios...</p>}
          {error && !servicioSeleccionado && (
            <p className="text-accent bg-rose/20 rounded-md px-4 py-2 mb-4 text-sm">{error}</p>
          )}

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {servicios.map((servicio) => (
              <div
                key={servicio.id}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex flex-col justify-between hover:shadow-md transition"
              >
                <div>
                  <h2 className="font-semibold text-dark text-lg mb-1">{servicio.nombre}</h2>
                  <p className="text-sm text-gray-500 mb-3">{servicio.descripcion}</p>
                  <div className="flex items-center justify-between text-sm mb-4">
                    <span className="text-primary font-medium">
                      S/ {Number(servicio.precio).toFixed(2)}
                    </span>
                    <span className="text-gray-400">{servicio.duracionMinutos} min</span>
                  </div>
                </div>
                <button
                  onClick={() => abrirReserva(servicio)}
                  className="bg-primary hover:bg-accent transition text-white text-sm font-medium py-2 rounded-md"
                >
                  Reservar
                </button>
              </div>
            ))}
          </div>

          {!cargando && servicios.length === 0 && (
            <p className="text-gray-400 text-center mt-10">
              No hay servicios disponibles por el momento.
            </p>
          )}
        </div>
      </main>

      {/* Modal de reserva */}
      {servicioSeleccionado && (
        <div className="fixed inset-0 bg-dark/50 flex items-center justify-center px-4 z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-bold text-dark mb-1">
              Reservar: {servicioSeleccionado.nombre}
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Completa la fecha y hora deseada para tu cita.
            </p>

            {error && (
              <div className="bg-rose/20 text-accent text-sm rounded-md px-4 py-2 mb-4">
                {error}
              </div>
            )}
            {mensajeExito && (
              <div className="bg-primary-light/30 text-primary text-sm rounded-md px-4 py-2 mb-4">
                {mensajeExito}
              </div>
            )}

            <form onSubmit={handleReservar} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-dark mb-1">Fecha</label>
                <input
                  type="date"
                  required
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark mb-1">Hora</label>
                <input
                  type="time"
                  required
                  value={hora}
                  onChange={(e) => setHora(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark mb-1">
                  Notas (opcional)
                </label>
                <textarea
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                  rows={2}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Alguna indicación especial..."
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setServicioSeleccionado(null)}
                  className="flex-1 border border-gray-300 text-gray-600 rounded-md py-2 text-sm font-medium hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={enviando}
                  className="flex-1 bg-primary hover:bg-accent transition text-white rounded-md py-2 text-sm font-medium disabled:opacity-50"
                >
                  {enviando ? "Reservando..." : "Confirmar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}