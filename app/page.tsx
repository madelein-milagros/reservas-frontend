"use client";

import Image from "next/image";
import Link from "next/link";
import Navbar from "./components/Navbar";
import { useAuth } from "./lib/auth-context";
import { Search, CalendarDays, CheckCircle2 } from "lucide-react";

export default function HomePage() {
  const { usuario } = useAuth();

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-gray-50 overflow-hidden relative">
        {/* Background decorative elements */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary-light/20 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-accent/10 blur-[100px] pointer-events-none" />

        {/* Hero */}
        <section className="max-w-5xl mx-auto px-6 py-20 lg:py-28 grid md:grid-cols-2 gap-10 items-center relative z-10 animate-fade-in">
          <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-light/20 text-primary font-medium text-sm mb-6 shadow-sm border border-primary/10">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Plataforma v2.0 disponible
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-dark mb-6 leading-tight tracking-tight">
              Reserva tus servicios <br className="hidden lg:block"/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary-light">en minutos</span>
            </h1>
            <p className="text-gray-500 text-lg mb-8 leading-relaxed max-w-xl mx-auto md:mx-0">
              Agenda citas, revisa tu historial y gestiona tus reservas desde un solo lugar,
              de forma rápida, segura y sin complicaciones.
            </p>

            {!usuario ? (
              <div className="flex flex-col sm:flex-row justify-center md:justify-start gap-4">
                <Link
                  href="/registro"
                  className="bg-primary hover:bg-primary-light transition-all text-white font-medium px-8 py-3.5 rounded-lg shadow-lg hover:shadow-primary/30 flex items-center justify-center gap-2"
                >
                  Crear cuenta gratis
                </Link>
                <Link
                  href="/login"
                  className="bg-white border border-gray-200 text-dark font-medium px-8 py-3.5 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-all flex items-center justify-center shadow-sm"
                >
                  Iniciar sesión
                </Link>
              </div>
            ) : (
              <Link
                href="/servicios"
                className="bg-primary hover:bg-primary-light transition-all text-white font-medium px-8 py-3.5 rounded-lg shadow-lg hover:shadow-primary/30 inline-flex items-center gap-2"
              >
                Ver servicios disponibles
              </Link>
            )}
          </div>

          <div className="flex justify-center relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent rounded-full blur-3xl animate-pulse-slow"></div>
            <Image
              src="/hero-illustration.svg"
              alt="Ilustración de un calendario de reservas con citas confirmadas"
              width={500}
              height={400}
              priority
              className="relative z-10 drop-shadow-2xl transition-transform hover:scale-105 duration-500"
            />
          </div>
        </section>

        {/* Features */}
        <section className="max-w-5xl mx-auto px-6 pb-24 grid sm:grid-cols-3 gap-8 relative z-10">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-5 group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-300">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-dark text-lg mb-2">1. Elige un servicio</h3>
            <p className="text-gray-500 leading-relaxed">
              Explora el catálogo, compara opciones y encuentra lo que necesitas al instante.
            </p>
          </div>
          
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-5 group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-300">
              <CalendarDays className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-dark text-lg mb-2">2. Agenda tu horario</h3>
            <p className="text-gray-500 leading-relaxed">
              Selecciona la fecha y hora que mejor te acomode desde nuestra vista de calendario.
            </p>
          </div>
          
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-5 group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-300">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-dark text-lg mb-2">3. Confirmación lista</h3>
            <p className="text-gray-500 leading-relaxed">
              Recibe la confirmación inmediata y haz el seguimiento desde tu panel de usuario.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}