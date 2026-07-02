"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import { useAuth } from "../lib/auth-context";
import { listarServicios, crearReserva } from "../lib/api";
import { Clock, DollarSign, CalendarPlus, X, CheckCircle2, AlertCircle } from "lucide-react";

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
  
  // Para animación de cierre
  const [isClosing, setIsClosing] = useState(false);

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
    setIsClosing(false);
  };
  
  const cerrarReserva = () => {
    setIsClosing(true);
    setTimeout(() => {
      setServicioSeleccionado(null);
      setIsClosing(false);
    }, 300); // Wait for animation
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
        cerrarReserva();
        setMensajeExito("");
      }, 2000);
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
      <main className="flex-1 bg-gray-50/50 px-6 py-10 min-h-[calc(100vh-73px)]">
        <div className="max-w-5xl mx-auto">
          <div className="mb-10 animate-fade-in">
            <h1 className="text-3xl font-extrabold text-dark mb-2 tracking-tight">Nuestros servicios</h1>
            <p className="text-gray-500 text-lg">Elige el servicio ideal y agenda tu horario en pocos clics.</p>
          </div>

          {error && !servicioSeleccionado && (
            <div className="bg-rose/10 border border-rose/20 text-accent rounded-lg px-4 py-3 mb-6 text-sm flex items-center gap-2 animate-fade-in">
              <AlertCircle className="w-5 h-5 text-rose" />
              {error}
            </div>
          )}

          {cargando ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm animate-pulse">
                  <div className="h-6 bg-gray-200 rounded w-3/4 mb-3"></div>
                  <div className="h-4 bg-gray-100 rounded w-full mb-2"></div>
                  <div className="h-4 bg-gray-100 rounded w-5/6 mb-6"></div>
                  <div className="flex justify-between items-center mb-6">
                    <div className="h-5 bg-primary/20 rounded w-1/3"></div>
                    <div className="h-5 bg-gray-200 rounded w-1/4"></div>
                  </div>
                  <div className="h-10 bg-gray-200 rounded-lg w-full"></div>
                </div>
              ))}
            </div>
          ) : servicios.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {servicios.map((servicio, index) => (
                <div
                  key={servicio.id}
                  className="bg-white rounded-2xl shadow-sm hover:shadow-xl border border-gray-100 p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 animate-slide-up group"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div>
                    <h2 className="font-bold text-dark text-xl mb-2 group-hover:text-primary transition-colors">{servicio.nombre}</h2>
                    <p className="text-gray-500 text-sm mb-6 leading-relaxed line-clamp-3">{servicio.descripcion}</p>
                    
                    <div className="flex items-center justify-between text-sm mb-6 pb-6 border-b border-gray-50">
                      <div className="flex items-center gap-1.5 text-primary font-bold text-lg bg-primary/5 px-3 py-1 rounded-full">
                        <DollarSign className="w-4 h-4" />
                        {Number(servicio.precio).toFixed(2)}
                      </div>
                      <div className="flex items-center gap-1.5 text-gray-400 font-medium bg-gray-50 px-3 py-1 rounded-full">
                        <Clock className="w-4 h-4" />
                        {servicio.duracionMinutos} min
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => abrirReserva(servicio)}
                    aria-label={`Reservar ${servicio.nombre}`}
                    className="w-full bg-primary hover:bg-primary-light transition-all text-white font-medium py-2.5 rounded-lg flex items-center justify-center gap-2 shadow-sm shadow-primary/20 hover:shadow-primary/40 active:scale-[0.98]"
                  >
                    <CalendarPlus className="w-4 h-4" />
                    Reservar ahora
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center max-w-lg mx-auto animate-fade-in">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
                <CalendarPlus className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-dark mb-2">Sin servicios disponibles</h3>
              <p className="text-gray-500">
                No hay servicios disponibles por el momento. Por favor, vuelve a revisar más tarde.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Modal de reserva con animación */}
      {servicioSeleccionado && (
        <div className={`fixed inset-0 z-50 flex items-center justify-center px-4 bg-dark/40 backdrop-blur-sm transition-opacity duration-300 ${isClosing ? 'opacity-0' : 'opacity-100'}`}>
          <div 
            className={`bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md relative overflow-hidden transition-all duration-300 transform ${isClosing ? 'scale-95 opacity-0 translate-y-4' : 'scale-100 opacity-100 translate-y-0'}`}
          >
            {/* Cabecera del modal */}
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-xl font-extrabold text-dark tracking-tight pr-8">
                  {servicioSeleccionado.nombre}
                </h3>
                <p className="text-sm text-primary font-medium mt-1">
                  S/ {Number(servicioSeleccionado.precio).toFixed(2)} • {servicioSeleccionado.duracionMinutos} min
                </p>
              </div>
              <button 
                onClick={cerrarReserva}
                aria-label="Cerrar modal"
                className="absolute top-6 right-6 text-gray-400 hover:text-dark hover:bg-gray-100 p-1.5 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="bg-rose/10 border border-rose/20 text-accent text-sm rounded-lg px-4 py-3 mb-5 flex items-center gap-2 animate-fade-in">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose" />
                <p>{error}</p>
              </div>
            )}
            
            {mensajeExito && (
              <div className="bg-primary/10 border border-primary/20 text-primary font-medium text-sm rounded-lg px-4 py-3 mb-5 flex items-center gap-2 animate-fade-in">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                <p>{mensajeExito}</p>
              </div>
            )}

            <form onSubmit={handleReservar} className="space-y-5 relative">
              
              {/* Overlay de cargando o éxito */}
              {(enviando || mensajeExito) && (
                <div className="absolute inset-0 z-10 bg-white/80 backdrop-blur-[2px] flex items-center justify-center rounded-lg animate-fade-in">
                  {enviando && (
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin mb-3"></div>
                      <p className="text-sm font-medium text-primary">Procesando reserva...</p>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fecha" className="block text-sm font-semibold text-dark mb-1.5">Fecha</label>
                  <input
                    id="fecha"
                    type="date"
                    required
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-sm"
                  />
                </div>

                <div>
                  <label htmlFor="hora" className="block text-sm font-semibold text-dark mb-1.5">Hora</label>
                  <input
                    id="hora"
                    type="time"
                    required
                    value={hora}
                    onChange={(e) => setHora(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="notas" className="block text-sm font-semibold text-dark mb-1.5">
                  Notas adicionales <span className="text-gray-400 font-normal">(Opcional)</span>
                </label>
                <textarea
                  id="notas"
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                  rows={3}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-sm resize-none"
                  placeholder="Ej. Requiero accesibilidad especial, prefiero un color específico..."
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={cerrarReserva}
                  className="flex-1 bg-white border border-gray-200 text-gray-700 rounded-lg py-2.5 text-sm font-medium hover:bg-gray-50 hover:text-dark transition-colors active:bg-gray-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={enviando || !!mensajeExito}
                  className="flex-1 bg-primary hover:bg-primary-light transition-all text-white rounded-lg py-2.5 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shadow-primary/20 active:scale-[0.98]"
                >
                  Confirmar cita
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}