import { useEffect, useState, type ReactNode } from "react";
import { Helmet } from "react-helmet-async";
import Layout from "@/components/Layout";
import Navbar from "@/components/Navbar";

/* ═══════════════════════════ Datos del evento ═══════════════════════════ */

// Enlace del formulario de registro (incluye reglamento y aviso de privacidad).
const FORM_URL = "https://forms.gle/9chz24HqwjEz8gST8";
const CONTACT_EMAIL = "emmanuelpastor@hackchain.app";

// México no utiliza horario de verano: UTC-6 todo el año.
const EVENT_START = new Date("2027-01-09T08:00:00-06:00");
const EVENT_END = new Date("2027-01-09T22:00:00-06:00");
const PAYMENT_DEADLINE = new Date("2027-01-03T23:59:59-06:00");

const EVENT = {
  name: "Hackathon HackChain Lázaro Cárdenas",
  edition: "Primera edición",
  dateLabel: "Sábado 9 de enero de 2027",
  hoursLabel: "8:00 a. m. a 10:00 p. m.",
  venue: "Salón Marrakech, Hotel Casablanca",
  city: "Lázaro Cárdenas, Michoacán",
  feeGeneral: "$200 MXN",
  feeFull: "$500 MXN",
  capacity: 60,
  teams: 12,
  teamSize: 5,
  deadline: "3 de enero de 2027",
  prizeFrom: "$2,500 MXN",
};

type EventStatus = "open" | "closed" | "live" | "finished";

const STATUS: Record<EventStatus, { label: string; dot: string }> = {
  open: { label: "Registro abierto", dot: "bg-teal-300" },
  closed: { label: "Registro cerrado", dot: "bg-white/30" },
  live: { label: "Evento en curso", dot: "bg-fuchsia-400" },
  finished: { label: "Evento concluido", dot: "bg-white/30" },
};

function getEventStatus(now: Date): EventStatus {
  if (now >= EVENT_END) return "finished";
  if (now >= EVENT_START) return "live";
  if (now > PAYMENT_DEADLINE) return "closed";
  return "open";
}

function getTimeLeft(now: Date) {
  const s = Math.floor(Math.max(0, EVENT_START.getTime() - now.getTime()) / 1000);
  return {
    Días: Math.floor(s / 86400),
    Horas: Math.floor((s % 86400) / 3600),
    Minutos: Math.floor((s % 3600) / 60),
    Segundos: s % 60,
  };
}

const STATS: [string, string][] = [
  [String(EVENT.capacity), "Participantes"],
  [String(EVENT.teams), "Equipos de " + EVENT.teamSize],
  ["10 h", "De desarrollo"],
  ["Desde $2,500", "Premio por equipo"],
];

type Pass = { name: string; price: string; items: string[]; featured?: boolean };

const PASSES: Pass[] = [
  {
    name: "Pase General",
    price: EVENT.feeGeneral,
    items: ["Acceso al evento", "Competencia por premios", "Gafete", "Agua y café", "Certificado de participación"],
  },
  {
    name: "Pase Completo",
    price: EVENT.feeFull,
    featured: true,
    items: [
      "Acceso al evento",
      "Competencia por premios",
      "Gafete",
      "Agua y café",
      "Certificado de participación",
      "Comida",
      "Cena",
      "Playera",
    ],
  },
];

const STEPS: [string, string][] = [
  ["Registro", "Complete el formulario de registro y elija su pase. En él se aceptan el reglamento y el aviso de privacidad del evento."],
  [
    "Pago de la cuota",
    `Elija su pase: General (${EVENT.feeGeneral}) o Completo (${EVENT.feeFull}). El pago es por persona, mediante transferencia, a más tardar el ${EVENT.deadline}.`,
  ],
  ["Confirmación", "El lugar queda confirmado al recibir el pago y el comprobante. Los lugares se asignan por orden de pago confirmado."],
  ["Conformación de equipos", "Los equipos se integran por cinco personas. Quien no cuente con equipo podrá formarlo al inicio del evento, con apoyo del organizador."],
];

const SCHEDULE: [string, string][] = [
  ["8:00 – 9:00", "Registro, entrega de gafetes, café y conformación de equipos"],
  ["9:00 – 9:30", "Bienvenida, lectura del reglamento, criterios del jurado y presentación de los retos"],
  ["9:30", "Inicio del desarrollo"],
  ["14:00 – 15:00", "Comida (Pase Completo)"],
  ["19:30", "Cierre del desarrollo y entrega de prototipos"],
  ["19:30 – 20:30", "Cena (Pase Completo)"],
  ["20:30 – 21:30", "Presentación de proyectos ante el jurado"],
  ["21:30 – 22:00", "Deliberación y premiación"],
  ["22:00", "Clausura y fotografía grupal"],
];

const CRITERIA: [string, number][] = [
  ["Funcionalidad del prototipo", 30],
  ["Innovación", 20],
  ["Impacto y relevancia para la región", 20],
  ["Calidad técnica", 15],
  ["Presentación", 15],
];

type Tier = { name: string; price: string; slots: string; text: string; ring: string; items: string[]; featured?: boolean };

const TIERS: Tier[] = [
  {
    name: "Oro",
    price: "$10,000 MXN",
    slots: "1 lugar",
    text: "text-amber-300",
    ring: "border-amber-300/40 bg-amber-300/[0.04]",
    featured: true,
    items: [
      "Mención como patrocinador principal",
      "Mensaje de bienvenida en el evento",
      "Un lugar en el jurado",
      "Logotipo principal en la promoción y en el evento",
      "Reto propuesto por su empresa",
      "Stand durante el evento",
      "Acceso a los perfiles y proyectos de todos los participantes",
    ],
  },
  {
    name: "Plata",
    price: "$5,000 MXN",
    slots: "2 lugares",
    text: "text-slate-200",
    ring: "border-white/15 bg-white/[0.03]",
    items: [
      "Un lugar en el jurado",
      "Logotipo en la promoción y en el evento",
      "Reto propuesto por su empresa",
      "Stand durante el evento",
      "Acceso a los perfiles y proyectos de los finalistas",
    ],
  },
  {
    name: "Bronce",
    price: "$2,000 MXN",
    slots: "Sin límite de lugares",
    text: "text-orange-300",
    ring: "border-white/15 bg-white/[0.03]",
    items: ["Logotipo en la promoción y en el evento", "Acceso a los perfiles y proyectos de los finalistas"],
  },
];

const FAQS: [string, string][] = [
  ["¿Quién puede participar?", "Personas mayores de 18 años, con o sin experiencia previa en desarrollo de software."],
  [
    "¿Qué diferencia hay entre el Pase General y el Pase Completo?",
    `Ambos pases incluyen acceso al evento, competencia por premios, gafete, agua y café, y certificado de participación. El Pase Completo (${EVENT.feeFull}) agrega comida, cena y playera. El Pase General (${EVENT.feeGeneral}) no las incluye.`,
  ],
  ["¿Es necesario contar con un equipo?", "No. Quien no tenga equipo completo podrá formarlo al inicio del evento, con apoyo del organizador."],
  ["¿Qué debe llevar cada participante?", "Su propia computadora portátil. Se permite el uso de librerías, código abierto con licencia y herramientas de inteligencia artificial."],
  ["¿Cuándo se dan a conocer los retos?", "Al inicio del evento. Es posible planear ideas y realizar diseños previos, pero la programación del proyecto debe comenzar durante el hackathon."],
  [
    "¿En qué consiste el premio?",
    `Los tres primeros lugares reciben el mismo premio por equipo, desde ${EVENT.prizeFrom}. El monto final puede aumentar con el apoyo de patrocinadores y se anunciará el ${EVENT.deadline}. Se paga por transferencia a un representante del equipo, en un máximo de 5 días hábiles posteriores al evento.`,
  ],
  [
    "¿Existe reembolso de la cuota?",
    `Quien cancele a más tardar el ${EVENT.deadline} recibe el reembolso completo del pase que pagó. Después de esa fecha no hay reembolso, pero puede ceder su lugar a otra persona avisando al organizador. Si no se completan al menos 6 equipos con pago confirmado, el organizador podrá cancelar o ajustar el evento y reembolsará el 100 % de las cuotas en un máximo de 5 días hábiles.`,
  ],
  ["¿Quién conserva la propiedad de los proyectos?", "Los participantes. Autorizan al organizador a mostrar el nombre y una descripción del proyecto en la difusión del evento. Los patrocinadores no adquieren derechos sobre los proyectos, salvo acuerdo escrito con el equipo."],
  ["¿Cómo se tratan los datos personales?", "Conforme al aviso de privacidad del evento, que se acepta en el formulario de registro. Los patrocinadores solo reciben los datos de quienes aceptan dicho aviso."],
  ["¿Qué conducta se espera de los asistentes?", "Respeto hacia participantes, organizadores, jurado y personal del hotel. No se toleran el acoso, la discriminación, las amenazas ni el plagio; el incumplimiento puede derivar en descalificación sin reembolso."],
];

const SPONSOR_MAILTO = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Patrocinio – Hackathon HackChain Lázaro Cárdenas")}`;

/* ═══════════════════════════ Panel de confirmados ═══════════════════════════ */

// Los confirmados se muestran solo con su ícono a color (sin fotos ni logotipos).
// gender: "f" muestra el ícono femenino (por omisión, masculino). En patrocinadores no aplica.
type Person = { name: string; role?: string; gender?: "f" | "m" };

// Agregue aquí a cada persona o empresa al confirmarse. Ejemplos:
// { name: "Ana Pérez", role: "Mentora", gender: "f" }   → ícono femenino de mentora
// { name: "Empresa S.A." }                              → patrocinador
const CONFIRMED = {
  patrocinadores: [] as Person[],
  jurado: [
    { name: "Jesús Solís" },
    { name: "Alfonso Galiendo" },
    { name: "Raul Torres" },
    { name: "Juan Delgado" },
  ] as Person[],
  mentores: [] as Person[],
    participantes: [
    { name: "Paulo Suárez" },
  ] as Person[],
};

const fill = (total: number, confirmed: Person[]): (Person | null)[] =>
  Array.from({ length: total }, (_, i) => confirmed[i] ?? null);

/* ═══════════════════════════ Componentes base ═══════════════════════════ */

function SectionHeading({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-8">
      <p className="text-xs font-medium uppercase tracking-[0.25em] text-teal-300/80 mb-3">{eyebrow}</p>
      <h2 className="text-2xl sm:text-3xl font-bold text-white leading-tight">{title}</h2>
      {children && <p className="mt-3 text-white/60 leading-relaxed">{children}</p>}
    </div>
  );
}

function CtaButton({ children = "Completar registro" }: { children?: ReactNode }) {
  return (
    <a
      href={FORM_URL}
      className="inline-block rounded-xl bg-gradient-to-r from-teal-400 via-fuchsia-500 to-purple-500 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-fuchsia-500/20 transition hover:opacity-90 hover:-translate-y-0.5"
    >
      {children}
    </a>
  );
}

const card = "rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm";

/* ═══════════════════════════ Secciones ═══════════════════════════ */

function Hero() {
  // null hasta montar, para evitar diferencias entre servidor y cliente.
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const status = now ? getEventStatus(now) : "open";
  const left = getTimeLeft(now ?? new Date());
  const showCountdown = now !== null && (status === "open" || status === "closed");

  const info: [string, string][] = [
    ["Fecha", EVENT.dateLabel],
    ["Horario", EVENT.hoursLabel],
    ["Sede", EVENT.venue],
  ];

  return (
    <section className="text-center mb-20">
      <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-xs text-white/70 mb-8">
        <span className={`h-2 w-2 rounded-full ${STATUS[status].dot}`} />
        {STATUS[status].label}
      </span>

      <p className="text-xs uppercase tracking-[0.3em] text-teal-300/80 mb-4">{EVENT.edition}</p>
      <h1 className="text-3xl min-[400px]:text-4xl sm:text-6xl font-extrabold leading-[1.05] mb-6">
        <span className="text-white">Hackathon HackChain</span>
        <br />
        <span className="whitespace-nowrap bg-gradient-to-r from-teal-300 via-fuchsia-400 to-purple-400 bg-clip-text text-transparent">
          Lázaro Cárdenas
        </span>
      </h1>
      <p className="mx-auto max-w-xl text-lg text-white/60 leading-relaxed mb-10">
        Una jornada para integrar equipos, desarrollar un prototipo de software y presentarlo ante un jurado.
      </p>

      {showCountdown && (
        <div className="mx-auto mb-10 grid max-w-md grid-cols-4 gap-3" aria-label="Cuenta regresiva al inicio del evento">
          {Object.entries(left).map(([label, value]) => (
            <div key={label} className={`${card} py-3`}>
              <div className="text-2xl sm:text-3xl font-semibold text-white tabular-nums">{String(value).padStart(2, "0")}</div>
              <div className="mt-1 text-[10px] uppercase tracking-widest text-white/40">{label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="mx-auto mb-10 grid max-w-2xl gap-3 sm:grid-cols-3">
        {info.map(([label, value]) => (
          <div key={label} className={`${card} px-4 py-4`}>
            <p className="text-[11px] uppercase tracking-widest text-white/40 mb-1">{label}</p>
            <p className="text-sm font-medium text-white">{value}</p>
          </div>
        ))}
      </div>

      {status === "open" && (
        <div className="flex flex-col items-center gap-3">
          <CtaButton />
          <p className="text-xs text-white/40">
            Pase General {EVENT.feeGeneral} · Pase Completo {EVENT.feeFull} · {EVENT.capacity} lugares · Pago a más tardar el{" "}
            {EVENT.deadline}
          </p>
        </div>
      )}
    </section>
  );
}

function Stats() {
  return (
    <section className="mb-24">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {STATS.map(([value, label]) => (
          <div key={label} className={`${card} px-4 py-5 text-center`}>
            <p className="bg-gradient-to-r from-teal-300 to-fuchsia-400 bg-clip-text text-xl sm:text-2xl font-bold text-transparent">
              {value}
            </p>
            <p className="mt-1 text-xs text-white/50">{label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="mb-24">
      <SectionHeading eyebrow="El evento" title="De la idea al prototipo en una sola jornada">
        Esta es la primera edición del Hackathon HackChain en {EVENT.city}. Hasta{" "}
        {EVENT.capacity} participantes, organizados en {EVENT.teams} equipos de {EVENT.teamSize} integrantes, resuelven retos
        planteados por empresas de la región y presentan un prototipo funcional ante un jurado.
      </SectionHeading>
      <p className="text-white/60 leading-relaxed">
        HackChain es una plataforma que vincula a talento, educadores y empresas. Esta es la edición Lázaro Cárdenas de su hackathon.
      </p>
    </section>
  );
}

function Passes() {
  return (
    <section className="mb-24">
      <SectionHeading eyebrow="Cuota de participación" title="Elija su pase">
        Ambos pases dan acceso a la competencia y incluyen gafete. El Pase Completo agrega comida, cena y playera.
      </SectionHeading>
      <div className="grid gap-6 sm:grid-cols-2">
        {PASSES.map((p) => (
          <article
            key={p.name}
            className={`relative rounded-2xl border p-6 ${
              p.featured ? "border-fuchsia-400/40 bg-fuchsia-500/[0.05]" : "border-white/10 bg-white/[0.03]"
            }`}
          >
            {p.featured && (
              <span className="absolute right-5 top-0 -translate-y-1/2 rounded-full bg-gradient-to-r from-teal-300 to-fuchsia-400 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-black">
                Más completo
              </span>
            )}
            <h3 className="text-lg font-semibold text-white">{p.name}</h3>
            <p className="mb-4 mt-1 bg-gradient-to-r from-teal-300 to-fuchsia-400 bg-clip-text text-3xl font-extrabold text-transparent">
              {p.price}
            </p>
            <ul className="space-y-2 text-sm text-white/70">
              {p.items.map((item) => (
                <li key={item} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-300" />
                  {item}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

function Process() {
  return (
    <section id="registro" className="mb-24 scroll-mt-28">
      <SectionHeading eyebrow="Proceso" title="Cómo participar" />
      <ol className="mb-10 space-y-4">
        {STEPS.map(([title, text], i) => (
          <li key={title} className={`${card} flex gap-5 p-5`}>
            <span className="text-3xl font-bold leading-none text-fuchsia-400/90 w-8 shrink-0">{i + 1}</span>
            <div>
              <h3 className="mb-1 font-semibold text-white">{title}</h3>
              <p className="text-sm sm:text-base leading-relaxed text-white/60">{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="rounded-2xl border border-fuchsia-400/20 bg-gradient-to-br from-teal-400/[0.06] via-fuchsia-500/[0.06] to-purple-500/[0.08] p-8 text-center">
        <p className="mb-1 text-lg font-semibold text-white">Cupo limitado a {EVENT.capacity} participantes</p>
        <p className="mb-6 text-sm text-white/55">
          Pase General {EVENT.feeGeneral} o Pase Completo {EVENT.feeFull}, por persona. Fecha límite de pago: {EVENT.deadline}.
        </p>
        <CtaButton />
      </div>
    </section>
  );
}

function Schedule() {
  return (
    <section className="mb-24">
      <SectionHeading eyebrow={EVENT.dateLabel} title="Programa" />
      <ol className="relative ml-2 border-l border-white/10">
        {SCHEDULE.map(([time, text]) => (
          <li key={time + text} className="relative pb-6 pl-8 last:pb-0">
            <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-gradient-to-br from-teal-300 to-fuchsia-400 ring-4 ring-[#0b0b14]" />
            <p className="font-mono text-sm text-teal-300">{time}</p>
            <p className="mt-0.5 text-white/80">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function PrizesAndJury() {
  return (
    <section className="mb-24">
      <SectionHeading eyebrow="Reconocimientos" title="Premios y jurado" />

      <div className="mb-8 rounded-2xl border border-fuchsia-400/20 bg-gradient-to-br from-fuchsia-500/[0.08] to-purple-500/[0.06] p-8 text-center">
        <p className="text-xs uppercase tracking-[0.25em] text-white/50 mb-2">Tres primeros lugares</p>
        <p className="bg-gradient-to-r from-teal-300 via-fuchsia-400 to-purple-400 bg-clip-text text-4xl sm:text-5xl font-extrabold text-transparent">
          Desde {EVENT.prizeFrom}
        </p>
        <p className="mt-1 text-sm text-white/50">por equipo</p>
        <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-white/60">
          Los tres primeros lugares reciben el mismo premio. El monto final puede aumentar con el apoyo de patrocinadores y se
          anunciará el {EVENT.deadline}. Todos los participantes reciben certificado de participación de HackChain.
        </p>
      </div>

      <div className={`${card} p-6`}>
        <h3 className="mb-2 text-lg font-semibold text-white">Jurado</h3>
        <p className="mb-6 text-sm leading-relaxed text-white/60">
          Integrado por 4 personas independientes y 3 patrocinadores del evento. Cada equipo dispone de 5 minutos de
          presentación y 5 minutos para responder preguntas.
        </p>
        <h3 className="mb-4 text-lg font-semibold text-white">Criterios de evaluación</h3>
        <ul className="space-y-4">
          {CRITERIA.map(([name, pct]) => (
            <li key={name}>
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="text-white/80">{name}</span>
                <span className="tabular-nums text-white/50">{pct} %</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10">
                <div className="h-full rounded-full bg-gradient-to-r from-teal-300 to-fuchsia-500" style={{ width: `${pct * 3}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Sponsors() {
  return (
    <section className="mb-24">
      <SectionHeading eyebrow="Empresas" title="Niveles de patrocinio">
        Conozca talento local, plantee un reto para su empresa y obtenga visibilidad para su marca en la comunidad.
      </SectionHeading>

      <div className="space-y-4">
        {TIERS.map((tier) => (
          <article key={tier.name} className={`relative rounded-2xl border p-6 ${tier.ring}`}>
            {tier.featured && (
              <span className="absolute right-5 top-0 -translate-y-1/2 rounded-full bg-amber-300 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-black">
                Patrocinador principal
              </span>
            )}
            <header className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className={`text-xl font-bold ${tier.text}`}>{tier.name}</h3>
              <p className="text-sm">
                <span className="font-semibold text-white">{tier.price}</span>
                <span className="text-white/40"> · {tier.slots}</span>
              </p>
            </header>
            <ul className="space-y-2 text-sm text-white/70 sm:text-base">
              {tier.items.map((item) => (
                <li key={item} className="flex gap-3">
                  <span aria-hidden="true" className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-current ${tier.text}`} />
                  {item}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <p className="mt-6 text-sm text-white/50">
        Para solicitar información sobre patrocinios, escriba a{" "}
        <a href={SPONSOR_MAILTO} className="text-teal-300 hover:underline">
          {CONTACT_EMAIL}
        </a>
        .
      </p>
    </section>
  );
}

function Faq() {
  return (
    <section className="mb-24">
      <SectionHeading eyebrow="Información general" title="Preguntas frecuentes" />
      <div className="space-y-3">
        {FAQS.map(([q, a]) => (
          <details key={q} className={`${card} group px-5 py-4 open:border-fuchsia-400/30`}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-white">
              {q}
              <span aria-hidden="true" className="text-xl leading-none text-white/40 transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-white/60 sm:text-base">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function FinalCta() {
  const open = getEventStatus(new Date()) === "open";
  if (!open) return null;
  return (
    <section className="mb-24 rounded-3xl border border-white/10 bg-gradient-to-br from-teal-400/[0.08] via-fuchsia-500/[0.08] to-purple-500/[0.1] px-6 py-12 text-center">
      <h2 className="mb-3 text-2xl sm:text-3xl font-bold text-white">Asegure su lugar en la primera edición</h2>
      <p className="mx-auto mb-8 max-w-md text-white/60">
        El cupo es de {EVENT.capacity} participantes y se asigna por orden de pago confirmado.
      </p>
      <CtaButton />
    </section>
  );
}

/* ─────────────── Panel de confirmados ─────────────── */

type Kind = "patrocinador" | "jurado" | "mentor" | "participante";

// Íconos de usuario por tipo. Cada uno usa la silueta base (masculina o femenina)
// más un detalle propio: traje y corbata (jurado), birrete (mentor), laptop (participante).
// Los patrocinadores usan un ícono de empresa. Sin confirmar, los íconos van sin color; al confirmarse se colorean.
function RoleIcon({
  kind,
  gender = "m",
  colored = true,
  className = "",
}: {
  kind: Kind;
  gender?: "f" | "m";
  colored?: boolean; // false: sin color (casillas por confirmar)
  className?: string;
}) {
  if (kind === "patrocinador") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
        <path
          d="M5.5 21.5V6.2c0-.7.6-1.2 1.2-1.2h6.6c.7 0 1.2.5 1.2 1.2V10h2.6c.7 0 1.2.5 1.2 1.2v10.3z"
          fill="currentColor"
        />
        <g fill="#0b0b14">
          <rect x="8" y="7.5" width="1.6" height="1.6" rx=".3" />
          <rect x="11" y="7.5" width="1.6" height="1.6" rx=".3" />
          <rect x="8" y="11" width="1.6" height="1.6" rx=".3" />
          <rect x="11" y="11" width="1.6" height="1.6" rx=".3" />
          <rect x="8" y="14.5" width="1.6" height="1.6" rx=".3" />
          <rect x="11" y="14.5" width="1.6" height="1.6" rx=".3" />
          <rect x="15.4" y="12.5" width="1.4" height="1.4" rx=".3" />
          <rect x="15.4" y="15.5" width="1.4" height="1.4" rx=".3" />
          <rect x="9.4" y="18.2" width="2.2" height="3.3" rx=".3" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      {/* Cabello largo (variante femenina) */}
      {gender === "f" && (
        <path
          d="M7.4 9.5C7.4 6.4 9.3 4.6 12 4.6s4.6 1.8 4.6 4.9V14c0 .8-.6 1.4-1.4 1.4H8.8c-.8 0-1.4-.6-1.4-1.4z"
          fill="currentColor"
          opacity=".55"
        />
      )}
      {/* Cabeza y hombros */}
      <circle cx="12" cy="9" r="3.4" fill="currentColor" />
      <path d="M4.5 22c0-4.3 3.4-7 7.5-7s7.5 2.7 7.5 7z" fill="currentColor" />

      {/* Jurado: solapas y corbata */}
      {kind === "jurado" && (
        <>
          <path d="M9.3 15.4 12 18.8l2.7-3.4" fill="none" stroke="#0b0b14" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 18.1l-.9 1.3.9 2.4.9-2.4z" fill="#0b0b14" />
        </>
      )}

      {/* Mentor: birrete */}
      {kind === "mentor" && (
        <>
          <path d="M12 2.2 3.8 5.4 12 8.6l8.2-3.2z" fill={colored ? "#e879f9" : "currentColor"} />
          <path d="M19 6.1v3.4" stroke={colored ? "#e879f9" : "currentColor"} strokeWidth="1" strokeLinecap="round" />
        </>
      )}

      {/* Participante: laptop */}
      {kind === "participante" && (
        <>
          <rect x="8.2" y="16.4" width="7.6" height="4.8" rx=".9" fill="#0b0b14" />
          <rect x="9.2" y="17.4" width="5.6" height="2.8" rx=".5" fill={colored ? "#5eead4" : "currentColor"} />
        </>
      )}
    </svg>
  );
}

function GroupHeader({ title, confirmed, total }: { title: string; confirmed: number; total: number }) {
  return (
    <div className="mb-5 flex items-center gap-4">
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <div className="h-px flex-grow bg-white/10" />
      <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs tabular-nums text-white/60">
        {confirmed} / {total} confirmados
      </span>
    </div>
  );
}

function PersonSlot({ person, kind, size = "md" }: { person: Person | null; kind: Kind; size?: "sm" | "md" }) {
  const dim = size === "sm" ? "h-14 w-14 sm:h-16 sm:w-16" : "h-20 w-20 sm:h-24 sm:w-24";

  return (
    <div className="flex flex-col items-center text-center">
      {person ? (
        <div className={`${dim} rounded-full bg-gradient-to-br from-teal-300 via-fuchsia-400 to-purple-500 p-[2px]`}>
          <div className="flex h-full w-full items-center justify-center rounded-full bg-[#0b0b14] text-white/70">
            <RoleIcon kind={kind} gender={person.gender} className="h-3/5 w-3/5" />
          </div>
        </div>
      ) : (
        <div
          className={`${dim} flex animate-pulse items-center justify-center rounded-full border border-dashed border-white/20 bg-white/[0.03] text-white/20`}
        >
          <RoleIcon kind={kind} colored={false} className="h-3/5 w-3/5" />
        </div>
      )}
      <p className={`mt-2 text-xs leading-tight ${person ? "font-medium text-white" : "text-white/30"}`}>
        {person ? person.name : "Por confirmar"}
      </p>
      {person?.role && <p className="text-[11px] text-white/45">{person.role}</p>}
    </div>
  );
}

function ConfirmedPanel() {
  const patrocinadores = fill(6, CONFIRMED.patrocinadores);
  const jurado = fill(7, CONFIRMED.jurado);
  const mentores = fill(12, CONFIRMED.mentores);
  const participantes = fill(EVENT.capacity, CONFIRMED.participantes);
  const count = (l: (Person | null)[]) => l.filter(Boolean).length;

  return (
    <section className="mb-24">
      <SectionHeading eyebrow="Comunidad" title="Confirmados">
        Este panel se actualiza conforme se confirma la participación de patrocinadores, jurado, mentores y participantes.
      </SectionHeading>

      <div className="space-y-12">
        {/* Patrocinadores */}
        <div>
          <GroupHeader title="Patrocinadores" confirmed={count(patrocinadores)} total={patrocinadores.length} />
          <div className="grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-6">
            {patrocinadores.map((p, i) => (
              <PersonSlot key={i} person={p} kind="patrocinador" />
            ))}
          </div>
        </div>

        {/* Jurado */}
        <div>
          <GroupHeader title="Jurado" confirmed={count(jurado)} total={jurado.length} />
          <div className="grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-4">
            {jurado.map((p, i) => (
              <PersonSlot key={i} person={p} kind="jurado" />
            ))}
          </div>
        </div>

        {/* Mentores */}
        <div>
          <GroupHeader title="Mentores" confirmed={count(mentores)} total={mentores.length} />
          <div className="grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-4">
            {mentores.map((p, i) => (
              <PersonSlot key={i} person={p} kind="mentor" />
            ))}
          </div>
        </div>

        {/* Participantes */}
        <div>
          <GroupHeader title="Participantes" confirmed={count(participantes)} total={participantes.length} />
          <div className="grid grid-cols-4 gap-x-3 gap-y-5 sm:grid-cols-6">
            {participantes.map((p, i) => (
              <PersonSlot key={i} person={p} kind="participante" size="sm" />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="space-y-2 border-t border-white/10 pt-8 text-center text-sm text-white/40">
      <p>
        Organizado por HackChain<sup className="text-[10px]">®</sup> · {EVENT.city}
      </p>
      <p>El reglamento y el aviso de privacidad se encuentran incluidos en el formulario de registro.</p>
      <p>
        Contacto:{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-teal-300 hover:underline">
          {CONTACT_EMAIL}
        </a>
      </p>
    </footer>
  );
}

/* ═══════════════════════════ Página ═══════════════════════════ */

export default function HackathonPage() {
  return (
    <Layout>
      <Helmet>
        <title>Hackathon HackChain Lázaro Cárdenas | 9 de enero de 2027</title>
        <meta
          name="description"
          content="Primera edición del Hackathon HackChain en Lázaro Cárdenas. 9 de enero de 2027, Hotel Casablanca. Pases desde $200 MXN y premios desde $2,500 MXN por equipo."
        />
        <meta property="og:title" content="Hackathon HackChain Lázaro Cárdenas" />
        <meta property="og:description" content="Una jornada de desarrollo de software con premios desde $2,500 MXN por equipo. Pases desde $200 MXN. Cupo limitado a 60 participantes." />
      </Helmet>
      <Navbar />
      <main className="relative overflow-hidden pt-28 pb-24 sm:pt-32">
        {/* Ambient glow */}
        <div className="pointer-events-none absolute left-1/2 top-1/4 h-[500px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-500/[0.06] blur-[140px]" />
        <div className="pointer-events-none absolute left-1/4 top-[55%] h-[400px] w-[500px] -translate-x-1/2 rounded-full bg-teal-400/[0.04] blur-[140px]" />

        <div className="relative z-10 mx-auto max-w-3xl px-4 sm:px-6">
          <Hero />
          <Stats />
          <About />
          <Passes />
          <Process />
          <Schedule />
          <PrizesAndJury />
          <Sponsors />
          <Faq />
          <FinalCta />
          <ConfirmedPanel />
          <Footer />
        </div>
      </main>
    </Layout>
  );
}