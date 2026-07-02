"use client";

import Link from "next/link";
import { useAuth } from "../lib/auth-context";

export default function Navbar() {
  const { usuario, logout } = useAuth();

  return (
    <nav className="bg-dark text-white px-6 py-4 flex items-center justify-between shadow-md">
      <Link href="/" className="text-lg font-bold text-primary-light">
        Reservas<span className="text-white">Online</span>
      </Link>

      <div className="flex items-center gap-6 text-sm">
        {!usuario && (
          <>
            <Link href="/login" className="hover:text-primary-light transition">
              Iniciar sesión
            </Link>
            <Link
              href="/registro"
              className="bg-primary hover:bg-accent transition px-4 py-2 rounded-md font-medium"
            >
              Registrarse
            </Link>
          </>
        )}

        {usuario?.rol === "cliente" && (
          <>
            <Link href="/servicios" className="hover:text-primary-light transition">
              Servicios
            </Link>
            <Link href="/mis-reservas" className="hover:text-primary-light transition">
              Mis Reservas
            </Link>
          </>
        )}

        {usuario?.rol === "operador" && (
          <Link href="/operador" className="hover:text-primary-light transition">
            Panel Operador
          </Link>
        )}

        {usuario?.rol === "administrador" && (
          <Link href="/admin" className="hover:text-primary-light transition">
            Panel Admin
          </Link>
        )}

        {usuario && (
          <div className="flex items-center gap-3 border-l border-white/20 pl-6">
            <span className="text-rose">Hola, {usuario.nombre.split(" ")[0]}</span>
            <button
  onClick={logout}
  aria-label="Cerrar sesión"
  className="bg-accent hover:bg-rose transition px-3 py-1.5 rounded-md text-xs font-medium"
>
  Salir
</button>
          </div>
        )}
      </div>
    </nav>
  );
}