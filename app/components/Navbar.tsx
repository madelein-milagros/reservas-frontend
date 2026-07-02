"use client";

import Link from "next/link";
import { useAuth } from "../lib/auth-context";
import { LogOut, Calendar, LayoutDashboard, Settings, User } from "lucide-react";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const { usuario, logout } = useAuth();
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <nav className="sticky top-0 z-40 w-full bg-dark/95 backdrop-blur-md text-white px-6 py-4 flex items-center justify-between border-b border-white/10 shadow-sm transition-all duration-300">
      <Link href="/" className="text-xl font-bold tracking-tight text-white flex items-center gap-2 group">
        <div className="bg-primary/20 p-1.5 rounded-lg group-hover:bg-primary/30 transition-colors">
          <Calendar className="w-5 h-5 text-primary-light" />
        </div>
        Reservas<span className="text-primary-light">Online</span>
      </Link>

      <div className="flex items-center gap-2 sm:gap-6 text-sm">
        {!usuario && (
          <>
            <Link 
              href="/login" 
              className="text-gray-300 hover:text-white px-3 py-2 rounded-md transition-colors"
            >
              Iniciar sesión
            </Link>
            <Link
              href="/registro"
              className="bg-primary hover:bg-primary-light text-white transition-colors px-4 py-2 rounded-md font-medium shadow-[0_0_15px_rgba(85,163,165,0.3)] hover:shadow-[0_0_20px_rgba(85,163,165,0.5)]"
            >
              Registrarse
            </Link>
          </>
        )}

        {usuario?.rol === "cliente" && (
          <>
            <Link 
              href="/servicios" 
              className={`flex items-center gap-1.5 px-3 py-2 rounded-md transition-colors ${isActive('/servicios') ? 'bg-white/10 text-white font-medium' : 'text-gray-300 hover:text-white hover:bg-white/5'}`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Servicios
            </Link>
            <Link 
              href="/mis-reservas" 
              className={`flex items-center gap-1.5 px-3 py-2 rounded-md transition-colors ${isActive('/mis-reservas') ? 'bg-white/10 text-white font-medium' : 'text-gray-300 hover:text-white hover:bg-white/5'}`}
            >
              <Calendar className="w-4 h-4" />
              Mis Reservas
            </Link>
          </>
        )}

        {usuario?.rol === "operador" && (
          <Link 
            href="/operador" 
            className={`flex items-center gap-1.5 px-3 py-2 rounded-md transition-colors ${isActive('/operador') ? 'bg-white/10 text-white font-medium' : 'text-gray-300 hover:text-white hover:bg-white/5'}`}
          >
            <Settings className="w-4 h-4" />
            Panel Operador
          </Link>
        )}

        {usuario?.rol === "administrador" && (
          <Link 
            href="/admin" 
            className={`flex items-center gap-1.5 px-3 py-2 rounded-md transition-colors ${isActive('/admin') ? 'bg-white/10 text-white font-medium' : 'text-gray-300 hover:text-white hover:bg-white/5'}`}
          >
            <Settings className="w-4 h-4" />
            Panel Admin
          </Link>
        )}

        {usuario && (
          <div className="flex items-center gap-4 border-l border-white/20 pl-4 sm:pl-6 ml-2 sm:ml-0">
            <div className="hidden sm:flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
              <User className="w-4 h-4 text-primary-light" />
              <span className="text-gray-200 text-xs font-medium">{usuario.nombre.split(" ")[0]}</span>
            </div>
            <button
              onClick={logout}
              aria-label="Cerrar sesión"
              className="flex items-center gap-1.5 text-rose hover:text-white hover:bg-rose/80 bg-rose/10 transition-colors px-3 py-1.5 rounded-md text-xs font-medium border border-rose/20 hover:border-transparent"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}