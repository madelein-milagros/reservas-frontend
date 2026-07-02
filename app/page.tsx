"use client";

import Image from "next/image";
import Link from "next/link";
import Navbar from "./components/Navbar";
import { useAuth } from "./lib/auth-context";

export default function HomePage() {
  const { usuario } = useAuth();

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-gray-50">
        {/* Hero */}
        <section className="max-w-5xl mx-auto px-6 py-16 grid md:grid-cols-2 gap-10 items-center">
          <div className="text-center md:text-left">
            <h1 className="text-4xl sm:text-5xl font-bold text-dark mb-4">
              Reserva tus servicios <span className="text-primary">en minutos</span>
            </h1>
            <p className="text-gray-500 text-lg mb-8">
              Agenda citas, revisa tu historial y gestiona tus reservas desde un solo lugar,
              de forma rápida, segura y sin complicaciones.
            </p>

            {!usuario ? (
              <div className="flex justify-center md:justify-start gap-4">
                <Link
                  href="/registro"
                  className="bg-primary hover:bg-accent transition text-white font-medium px-6 py-3 rounded-md"
                >
                  Crear cuenta gratis
                </Link>
                <Link
                  href="/login"
                  className="border border-gray-300 text-dark font-medium px-6 py-3 rounded-md hover:bg-gray-100 transition"
                >
                  Iniciar sesión
                </Link>
              </div>
            ) : (
              <Link
                href="/servicios"
                className="bg-primary hover:bg-accent transition text-white font-medium px-6 py-3 rounded-md inline-block"
              >
                Ver servicios disponibles
              </Link>
            )}
          </div>

          <div className="flex justify-center">
            <Image
              src="/hero-illustration.svg"
              alt="Ilustración de un calendario de reservas con citas confirmadas"
              width={400}
              height={320}
              priority
            />
          </div>
        </section>

        {/* Features */}
        <section className="max-w-5xl mx-auto px-6 pb-20 grid sm:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 text-center">
            <div className="w-10 h-10 rounded-full bg-primary-light/40 text-primary flex items-center justify-center mx-auto mb-3 font-bold">
              1
            </div>
            <h3 className="font-semibold text-dark mb-1">Elige un servicio</h3>
            <p className="text-sm text-gray-500">
              Explora el catálogo y encuentra lo que necesitas.
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 text-center">
            <div className="w-10 h-10 rounded-full bg-primary-light/40 text-primary flex items-center justify-center mx-auto mb-3 font-bold">
              2
            </div>
            <h3 className="font-semibold text-dark mb-1">Agenda tu horario</h3>
            <p className="text-sm text-gray-500">
              Selecciona la fecha y hora que mejor te acomode.
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 text-center">
            <div className="w-10 h-10 rounded-full bg-primary-light/40 text-primary flex items-center justify-center mx-auto mb-3 font-bold">
              3
            </div>
            <h3 className="font-semibold text-dark mb-1">Listo</h3>
            <p className="text-sm text-gray-500">
              Recibe la confirmación y da seguimiento desde tu panel.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}