import { Link } from "react-router-dom";

export default function HackathonBanner() {
  return (
    <Link
      to="/hackathon"
      className="group relative z-[60] block w-full border-b border-fuchsia-400/20 bg-gradient-to-r from-teal-500/30 via-fuchsia-600/30 to-purple-600/35 backdrop-blur-md transition hover:from-teal-500/40 hover:via-fuchsia-600/40 hover:to-purple-600/45"
    >
      <div className="mx-auto flex min-h-[110px] max-w-7xl flex-col items-center justify-center gap-4 px-4 py-6 text-center sm:min-h-[96px] sm:flex-row sm:justify-between sm:px-6 sm:text-left">
        <div>
          <p className="mb-1 text-xs font-medium uppercase tracking-[0.25em] text-teal-200">
            Primera edición · 9 de enero de 2027
          </p>
          <p className="text-lg font-bold text-white sm:text-2xl">Hackathon HackChain Lázaro Cárdenas</p>
          <p className="mt-1 text-sm text-white/70">Premios desde $2,500 MXN por equipo · Cupo limitado a 60 participantes</p>
        </div>
        <span className="inline-flex shrink-0 items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#180528] transition group-hover:bg-teal-100">
          Conocer el evento →
        </span>
      </div>
    </Link>
  );
}