// Referencia migrada a src/features/dashboard/AjiDashboard.tsx
// Conservamos este archivo como insumo inicial del diseño.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, Cell, ComposedChart } from "recharts";
import { Upload, HelpCircle, Calendar as CalendarIcon, Download, ChevronDown, ChevronUp, Users, PieChart, Flame, Database, Cog, Layers, MessagesSquare, Gauge } from "lucide-react";

// --- Utilities ---
const fmt = new Intl.NumberFormat("es-PE");
const fmtPct = new Intl.NumberFormat("es-PE", { style: "percent", minimumFractionDigits: 0, maximumFractionDigits: 1 });
const fmt2 = new Intl.NumberFormat("es-PE", { maximumFractionDigits: 2 });

// Palette
const COLORS = {
  bg: "#1B1E1E",
  card: "#232726",
  border: "#2B302F",
  text: "#F3EFE7",
  text2: "#A3A9A6",
  primary: "#F2B705", // AJI amarillo
  secondary: "#0C9B99", // teal
  success: "#2ECC71",
  alert: "#FFCC66",
  error: "#FF6B6B",
  info: "#3DA5D9",
  channels: {
    Organic: "#3DA5D9",
    "Paid Social": "#D12B2B",
    "Paid Search": "#F2B705",
    Direct: "#6C8E7C",
    Referral: "#8D6E57",
    Email: "#0C9B99",
  },
};

// --- Mock Data (replace with GA4/CSV) ---
const days = Array.from({ length: 14 }).map((_, i) => {
  const d = new Date();
  d.setDate(d.getDate() - (13 - i));
  const sessions = 700 + Math.round(Math.sin(i / 2) * 120) + Math.round(Math.random() * 40);
  const reserves = Math.max(1, Math.round(sessions * (0.045 + Math.sin(i / 3) * 0.01)));
  return {
    date: d.toISOString().slice(5, 10),
    sessions,
    reserve_submit: reserves,
    conv: reserves / Math.max(1, sessions),
  };
});

const channels = ["Organic", "Paid Social", "Paid Search", "Direct", "Referral", "Email"] as const;
type Channel = typeof channels[number];

const channelRows: { channel: Channel; sessions: number; reserves: number; convC: number }[] = channels.map((c) => {
  const sessions = 400 + Math.round(Math.random() * 600);
  const reserves = Math.max(1, 15 + Math.round(Math.random() * 40));
  const convC = reserves / Math.max(1, sessions);
  return { channel: c, sessions, reserves, convC };
});

const campaigns = [
  { name: "Summer Launch", channel: "Paid Social", cost: 1200 },
  { name: "Brand Search", channel: "Paid Search", cost: 600 },
  { name: "Newsletter #21", channel: "Email", cost: 120 },
  { name: "Foodie Collab IG", channel: "Paid Social", cost: 900 },
  { name: "Organic PR", channel: "Organic", cost: 0 },
].map((r) => ({
  ...r,
  reserves: 20 + Math.round(Math.random() * 60),
  roi: r.cost ? (rsvm(20 + Math.random() * 60) - r.cost) / r.cost : 3.2 + Math.random(),
}));
function rsvm(r: number) {
  const avg = 120; // S/.
  return r * avg;
}

// RFM mock heatmap 5x5
const rfmGrid = Array.from({ length: 5 }).map((_, r) =>
  Array.from({ length: 5 }).map((_, f) => ({
    r: 5 - r,
    f: f + 1,
    count: 15 + Math.round(Math.random() * 120),
    avgTicket: 80 + Math.round(Math.random() * 140),
  }))
);

// --- Pyodide Loader ---
function usePyodide() {
  const [pyodide, setPyodide] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    setLoading(true);
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js";
    script.async = true;
    script.onload = async () => {
      // @ts-ignore
      const py = await (window as any).loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.2/full/" });
      setPyodide(py);
      setLoading(false);
    };
    script.onerror = () => setLoading(false);
    document.body.appendChild(script);
  }, []);

  return { pyodide, loading } as const;
}

// --- CSV helpers ---
function parseCSV(text: string): Record<string, string>[] {
  const [headerLine, ...lines] = text.split(/\r?\n/).filter(Boolean);
  const headers = headerLine.split(",").map((h) => h.trim());
  return lines.map((line) => {
    const cols = line.split(",");
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => (obj[h] = (cols[i] ?? "").trim()));
    return obj;
  });
}

// --- UI Bits ---
function TopBar({ onExport, onUploadClick }: { onExport: () => void; onUploadClick: () => void }) {
  return (
    <div className="sticky top-0 z-40 flex items-center gap-3 px-4 py-3 border-b" style={{ background: COLORS.bg, borderColor: COLORS.border, color: COLORS.text }}>
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded" style={{ background: COLORS.primary }} />
        <span className="font-semibold" style={{ color: COLORS.text }}>AJI</span>
      </div>

      <div className="ml-4 flex items-center gap-2 text-sm">
        <span className="text-[12px]" style={{ color: COLORS.text2 }}>Sede</span>
        <button className="px-2 py-1 rounded border flex items-center gap-1" style={{ borderColor: COLORS.border, color: COLORS.text2, background: COLORS.card }}>
          LA73 <ChevronDown size={14} />
        </button>
      </div>

      <div className="ml-2 flex items-center gap-2 text-sm">
        <CalendarIcon size={16} />
        <button className="px-2 py-1 rounded border" style={{ borderColor: COLORS.border, color: COLORS.text2, background: COLORS.card }}>
          Últimos 7 días
        </button>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button onClick={onExport} className="px-3 py-1 rounded-full font-medium flex items-center gap-2" style={{ background: COLORS.primary, color: "#0F1414" }}>
          <Download size={16} /> Export CSV
        </button>
        <button onClick={onUploadClick} className="px-3 py-1 rounded-full font-medium flex items-center gap-2 border" style={{ borderColor: COLORS.border, color: COLORS.text }}>
          <Upload size={16} /> Cargar GA4.csv
        </button>
        <button className="w-8 h-8 rounded-full border flex items-center justify-center" title="Glosario y cómo se calcula" style={{ borderColor: COLORS.border }}>
          <HelpCircle size={18} />
        </button>
      </div>
    </div>
  );
}

function Sidebar() {
  const items = [
    { icon: <Flame size={18} />, label: "Dashboard" },
    { icon: <PieChart size={18} />, label: "GA4" },
    { icon: <Gauge size={18} />, label: "Restaurante (RFM)" },
    { icon: <Users size={18} />, label: "Audiencias" },
    { icon: <Layers size={18} />, label: "Journeys" },
    { icon: <MessagesSquare size={18} />, label: "Mensajes" },
    { icon: <Database size={18} />, label: "Integraciones" },
    { icon: <Cog size={18} />, label: "Configuración" },
  ];
  return (
    <aside className="hidden md:flex md:flex-col w-56 shrink-0 border-r p-3" style={{ borderColor: COLORS.border, background: COLORS.bg, color: COLORS.text2 }}>
      {items.map((it) => (
        <button key={it.label} className="flex items-center gap-2 px-2 py-2 rounded hover:opacity-100 transition-opacity" style={{ opacity: 0.9 }}>
          {it.icon}<span>{it.label}</span>
        </button>
      ))}
      <div className="mt-auto text-[11px] opacity-70">v0.1 • modo oscuro</div>
    </aside>
  );
}

function Sparkline({ data, color = COLORS.info }: { data: number[]; color?: string }) {
  const max = Math.max(...data, 1);
  const points = data.map((v, i) => `${(i / Math.max(1, data.length - 1)) * 100},${100 - (v / max) * 100}`).join(" ");
  return (
    <svg viewBox="0 0 100 100" className="w-full h-6">
      <polyline fill="none" stroke={color} strokeWidth="3" points={points} />
    </svg>
  );
}

function KpiCard({ title, value, delta, spark, tooltip, note }: { title: string; value: string; delta: number; spark: number[]; tooltip?: string; note?: string }) {
  const up = delta >= 0;
  return (
    <div className="rounded-xl p-4 border" title={tooltip ?? ""} style={{ background: COLORS.card, borderColor: COLORS.border, color: COLORS.text }}>
      <div className="text-xs" style={{ color: COLORS.text2 }}>{title} <span className="opacity-70">• vs. 7 días prev.</span></div>
      <div className="mt-1 text-2xl font-semibold" style={{ fontFamily: "Spectral, serif" }}>{value}</div>
      <div className="mt-1 flex items-center gap-1 text-xs" style={{ color: up ? COLORS.success : COLORS.error }}>
        {up ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        {fmt2.format(Math.abs(delta))}%
      </div>
      {note && (
        <div className="mt-1 text-[11px] px-2 py-1 inline-flex rounded-full" style={{ background: COLORS.bg, border: `1px solid ${COLORS.border}`, color: COLORS.text2 }}>
          {note}
        </div>
      )}
      <div className="mt-2">
        <Sparkline data={spark} color={COLORS.info} />
      </div>
    </div>
  );
}

function TrendAndChannels() {
  const trendData = days;
  const barData = channelRows;
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Trend */}
      <div className="rounded-xl p-4 border" style={{ background: COLORS.card, borderColor: COLORS.border }}>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold" style={{ color: COLORS.text }}>Tendencia: sesiones vs reservas</h3>
          <div className="text-xs" style={{ color: COLORS.text2 }}>tooltip muestra tasa y ratio sesiones→reserva</div>
        </div>
        <div className="mt-2 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={COLORS.border} strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fill: COLORS.text2 }} axisLine={{ stroke: COLORS.border }} tickLine={{ stroke: COLORS.border }} />
              <YAxis yAxisId="left" tick={{ fill: COLORS.text2 }} axisLine={{ stroke: COLORS.border }} tickLine={{ stroke: COLORS.border }} />
              <YAxis yAxisId="right" orientation="right" tickFormatter={(v) => fmtPct.format(v)} tick={{ fill: COLORS.text2 }} axisLine={{ stroke: COLORS.border }} tickLine={{ stroke: COLORS.border }} />
              <Tooltip
                formatter={(value: any, name: any, props: any) => {
                  if (name === "Conv") {
                    const p: any = props?.payload || {};
                    const ratio = p.reserve_submit ? p.sessions / p.reserve_submit : 0;
                    return `${fmtPct.format(value as number)} • 1 reserva cada ${fmt2.format(ratio)} sesiones`;
                  }
                  return fmt.format(Number(value));
                }}
                labelFormatter={(l) => `Día ${l}`}
                contentStyle={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, color: COLORS.text }}
              />
              <Legend wrapperStyle={{ color: COLORS.text2 }} />
              <Line type="monotone" yAxisId="left" dataKey="sessions" name="Sesiones" stroke={COLORS.info} dot={false} strokeWidth={2} />
              <Line type="monotone" yAxisId="left" dataKey="reserve_submit" name="Reservas" stroke={COLORS.primary} dot={false} strokeWidth={2} />
              <Line type="monotone" yAxisId="right" dataKey="conv" name="Conv" stroke={COLORS.secondary} dot={false} strokeDasharray="4 4" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      {/* Channels */}
      <div className="rounded-xl p-4 border" style={{ background: COLORS.card, borderColor: COLORS.border }}>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold" style={{ color: COLORS.text }}>Canales (Default Channel Group)</h3>
          <div className="text-xs" style={{ color: COLORS.text2 }}>barras (sesiones+reservas) + línea de conversión</div>
        </div>
        <div className="mt-2 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={barData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={COLORS.border} strokeDasharray="3 3" />
              <XAxis dataKey="channel" tick={{ fill: COLORS.text2 }} axisLine={{ stroke: COLORS.border }} tickLine={{ stroke: COLORS.border }} />
              <YAxis yAxisId="left" tick={{ fill: COLORS.text2 }} axisLine={{ stroke: COLORS.border }} tickLine={{ stroke: COLORS.border }} />
              <YAxis yAxisId="right" orientation="right" tickFormatter={(v) => fmtPct.format(v)} tick={{ fill: COLORS.text2 }} axisLine={{ stroke: COLORS.border }} tickLine={{ stroke: COLORS.border }} />
              <Tooltip
                formatter={(value: any, name: any, props: any) => {
                  if (name === 'Conv canal') {
                    const p: any = props?.payload || {};
                    const ratio = p.reserves ? p.sessions / p.reserves : 0;
                    return `${fmtPct.format(value as number)} • 1 reserva cada ${fmt2.format(ratio)} sesiones`;
                  }
                  return fmt.format(Number(value));
                }}
                contentStyle={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, color: COLORS.text }} cursor={{ fill: "#000", opacity: 0.05 }}
              />
              <Legend wrapperStyle={{ color: COLORS.text2 }} />
              <Bar yAxisId="left" dataKey="sessions" name="Sesiones" stackId="a" fill={COLORS.info} />
              <Bar yAxisId="left" dataKey="reserves" name="Reservas" stackId="a" fill={COLORS.primary} />
              <Line yAxisId="right" type="monotone" dataKey="convC" name="Conv canal" stroke={COLORS.secondary} dot={false} strokeDasharray="4 4" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function RfmHeatmap({ grid }: { grid: { r: number; f: number; count: number; avgTicket: number }[][] }) {
  const max = Math.max(...grid.flat().map((c) => c.count));
  return (
    <div>
      <div className="flex items-center justify-between">
        <h3 className="font-semibold" style={{ color: COLORS.text }}>RFM 5×5</h3>
        <span className="text-xs" style={{ color: COLORS.text2 }}>clic = tabla filtrada</span>
      </div>
      <div className="mt-3 grid grid-cols-5 gap-1">
        {grid.flat().map((cell, idx) => {
          const intensity = 0.2 + (cell.count / Math.max(1, max)) * 0.8;
          const bg = `rgba(12, 155, 153, ${intensity.toFixed(2)})`;
          return (
            <button key={idx} className="aspect-square rounded-md p-1 flex flex-col items-center justify-center" style={{ background: bg }} title={`R${cell.r}-F${cell.f} • ${cell.count} clientes • ticket S/. ${cell.avgTicket}`}>
              <div className="text-xs font-semibold" style={{ color: COLORS.text }}>R{cell.r}-F{cell.f}</div>
              <div className="text-[10px]" style={{ color: COLORS.text }}>n={cell.count}</div>
              <div className="text-[10px]" style={{ color: COLORS.text2 }}>S/.{fmt.format(cell.avgTicket)}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function TicketOcasiones() {
  const data = [
    { name: "Cotidiano", ticket: 86, delta: 2.1 },
    { name: "Exploración", ticket: 112, delta: -1.4 },
    { name: "Celebración", ticket: 158, delta: 4.6 },
  ];
  return (
    <div>
      <div className="flex items-center justify-between">
        <h3 className="font-semibold" style={{ color: COLORS.text }}>Ticket por ocasión</h3>
        <span className="text-xs" style={{ color: COLORS.text2 }}>badge ↑ donde sube más</span>
      </div>
      <div className="mt-2 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={COLORS.border} strokeDasharray="3 3" />
            <XAxis dataKey="name" tick={{ fill: COLORS.text2 }} axisLine={{ stroke: COLORS.border }} tickLine={{ stroke: COLORS.border }} />
            <YAxis tick={{ fill: COLORS.text2 }} axisLine={{ stroke: COLORS.border }} tickLine={{ stroke: COLORS.border }} />
            <Tooltip contentStyle={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, color: COLORS.text }} />
            <Bar dataKey="ticket" fill={COLORS.primary}>
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS.primary} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 flex items-center gap-2">
        {data.map((d) => (
          <span key={d.name} className="text-xs px-2 py-1 rounded-full" style={{ background: d.delta > 0 ? COLORS.success : COLORS.error, color: "#0F1414" }}>
            {d.name} {d.delta > 0 ? "↑" : "↓"} {fmt2.format(Math.abs(d.delta))}%
          </span>
        ))}
      </div>
    </div>
  );
}

function DecisionsPanel() {
  const items = [
    { tag: "Éxito", color: COLORS.success, text: "Audiencia 'Cumpleaños 7d' generó +18 reservas. Duplicar presupuesto." },
    { tag: "Alerta", color: COLORS.alert, text: "Tasa de reserva en 'Direct' cayó 1.2 pp vs. semana anterior. Revisar UX de formulario." },
    { tag: "Info", color: COLORS.info, text: "30% de reservas provienen de 'Brand Search'. Considerar campaña de defensa." },
  ];
  return (
    <div className="rounded-xl p-4 border" style={{ background: COLORS.card, borderColor: COLORS.border }}>
      <div className="flex items-center justify-between">
        <h3 className="font-semibold" style={{ color: COLORS.text }}>Qué haría hoy</h3>
      </div>
      <ul className="mt-2 space-y-2">
        {items.map((it, i) => (
          <li key={i} className="flex gap-2">
            <span className="px-2 py-0.5 rounded-full text-[11px]" style={{ background: it.color, color: "#0F1414" }}>{it.tag}</span>
            <span className="text-sm" style={{ color: COLORS.text }}>{it.text}</span>
            <button className="ml-auto text-xs underline" style={{ color: COLORS.secondary }}>ver audiencia</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CampaignsTable() {
  const rows = campaigns
    .slice()
    .sort((a, b) => b.roi - a.roi)
    .map((r) => ({ ...r, reservesFmt: fmt.format(r.reserves) }));
  return (
    <div className="rounded-xl p-4 border" style={{ background: COLORS.card, borderColor: COLORS.border }}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold" style={{ color: COLORS.text }}>Top campañas por ROI</h3>
      </div>
      <div className="overflow-auto">
        <table className="w-full text-sm" style={{ color: COLORS.text }}>
          <thead style={{ color: COLORS.text2 }}>
            <tr className="text-left">
              <th className="py-2">Campaña</th>
              <th>Canal</th>
              <th>Reservas</th>
              <th>Costo</th>
              <th>ROI</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t" style={{ borderColor: COLORS.border, background: i % 2 === 0 ? "#1F2222" : "transparent" }}>
                <td className="py-2">{r.name}</td>
                <td>{r.channel}</td>
                <td>{r.reservesFmt}</td>
                <td>S/.{fmt.format(r.cost)}</td>
                <td>{fmt2.format(r.roi * 100)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RightRailFilters({ onReset }: { onReset: () => void }) {
  return (
    <aside className="hidden xl:flex xl:flex-col w-72 shrink-0 p-3 gap-3" style={{ background: COLORS.bg, color: COLORS.text }}>
      <div className="flex items-center justify-between">
        <div className="font-semibold">Filtros</div>
        <button onClick={onReset} className="text-xs underline" style={{ color: COLORS.secondary }}>Reset</button>
      </div>
      <div className="rounded-xl p-3 border space-y-2" style={{ background: COLORS.card, borderColor: COLORS.border }}>
        <label className="text-xs" style={{ color: COLORS.text2 }}>Canal</label>
        <div className="flex flex-wrap gap-2">
          {channels.map((c) => (
            <button key={c} className="px-2 py-1 rounded-full border text-xs" style={{ borderColor: COLORS.border, color: COLORS.text2 }}>{c}</button>
          ))}
        </div>
      </div>
      <div className="rounded-xl p-3 border space-y-2" style={{ background: COLORS.card, borderColor: COLORS.border }}>
        <label className="text-xs" style={{ color: COLORS.text2 }}>Ocasión</label>
        <div className="flex flex-wrap gap-2">
          {["Cotidiano", "Exploración", "Celebración"].map((o) => (
            <button key={o} className="px-2 py-1 rounded-full border text-xs" style={{ borderColor: COLORS.border, color: COLORS.text2 }}>{o}</button>
          ))}
        </div>
      </div>
      <div className="rounded-xl p-3 border space-y-2" style={{ background: COLORS.card, borderColor: COLORS.border }}>
        <label className="text-xs" style={{ color: COLORS.text2 }}>Zona</label>
        <div className="flex flex-wrap gap-2">
          {["Terraza", "Salón"].map((z) => (
            <button key={z} className="px-2 py-1 rounded-full border text-xs" style={{ borderColor: COLORS.border, color: COLORS.text2 }}>{z}</button>
          ))}
        </div>
      </div>
    </aside>
  );
}

// --- Main App ---
export default function AjiDashboard() {
  const { pyodide, loading } = usePyodide();
  const inputRef = useRef<HTMLInputElement>(null);
  const [repeatWindow, setRepeatWindow] = useState<60 | 90>(60);

  // KPIs (mock). Replace with computed state from CSV/GA4
  const totals = useMemo(() => {
    const sessions = days.reduce((s, d) => s + d.sessions, 0);
    const reserves = days.reduce((s, d) => s + d.reserve_submit, 0);
    const users = Math.round(sessions * 0.65);
    const conv = reserves / Math.max(1, sessions);
    const knownAttr = 0.72;
    const repeatRate = repeatWindow === 60 ? 0.27 : 0.34;
    const sPerR = reserves ? sessions / reserves : 0;
    return { users, sessions, conv, knownAttr, repeatRate, sPerR };
  }, [repeatWindow]);

  const kpis = [
    { title: "Usuarios (GA4)", value: fmt.format(totals.users), delta: 3.2, spark: days.map((d) => d.sessions * 0.65) },
    { title: "Sesiones", value: fmt.format(totals.sessions), delta: 1.8, spark: days.map((d) => d.sessions) },
    { title: "Conv. a reserva", value: fmtPct.format(totals.conv), delta: -0.6, spark: days.map((d) => d.conv * 100), note: totals.sPerR ? `1 reserva cada ${fmt2.format(totals.sPerR)} sesiones` : undefined },
    { title: "Atribución conocida", value: fmtPct.format(totals.knownAttr), delta: 2.4, spark: days.map((d) => 60 + Math.random() * 10) },
    { title: `Repetición ${repeatWindow}d`, value: fmtPct.format(totals.repeatRate), delta: 0.9, spark: days.map(() => 20 + Math.random() * 10) },
  ];

  const openUpload = () => inputRef.current?.click();

  const onExport = () => {
    const csv = [
      ["metric", "value"].join(","),
      ["users", totals.users].join(","),
      ["sessions", totals.sessions].join(","),
      ["conversion_rate", totals.conv].join(","),
      ["known_attribution_pct", totals.knownAttr].join(","),
      ["repeat_rate", totals.repeatRate].join(","),
      ["sessions_per_reservation", totals.sPerR].join(","),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "aji_kpis.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const onUploadCSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const rows = parseCSV(text);
    if (pyodide) {
      try {
        pyodide.globals.set("rows", rows);
        const code = `
import pandas as pd
import numpy as np

df = pd.DataFrame(rows)
df['recency_days'] = pd.to_numeric(df.get('recency_days', 0))
df['frequency'] = pd.to_numeric(df.get('frequency', 0))
df['monetary'] = pd.to_numeric(df.get('monetary', 0))

# Score into 5 bins each
r = pd.qcut(-df['recency_days'], 5, labels=[1,2,3,4,5]) if df['recency_days'].nunique()>4 else pd.cut(-df['recency_days'], 5, labels=[1,2,3,4,5])
f = pd.qcut(df['frequency'], 5, labels=[1,2,3,4,5]) if df['frequency'].nunique()>4 else pd.cut(df['frequency'], 5, labels=[1,2,3,4,5])

rfm = df.assign(R=r.astype(int), F=f.astype(int))
heat = rfm.groupby(['R','F']).agg(count=('monetary','size'), avgTicket=('monetary','mean')).reset_index()
# fill 5x5
cells = []
for R in range(5,0,-1):
  for F in range(1,6):
    sub = heat[(heat['R']==R) & (heat['F']==F)]
    if len(sub):
      cells.append({'r':int(R), 'f':int(F), 'count':int(sub['count'].values[0]), 'avgTicket': float(sub['avgTicket'].values[0] or 0)})
    else:
      cells.append({'r':int(R), 'f':int(F), 'count':0, 'avgTicket': 0.0})
res = []
for i in range(0,25,5):
  res.append(cells[i:i+5])
res
`;
        const gridPy = pyodide.runPython(code);
        const converted = JSON.parse(JSON.stringify(gridPy));
        setRfm(converted);
      } catch (err) {
        console.error(err);
        alert("Error procesando CSV en Pyodide. Revisa columnas: customer_id, recency_days, frequency, monetary");
      }
    }
  };

  const [rfm, setRfm] = useState(rfmGrid);

  // Load fonts (Spectral + Inter) for preview
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Spectral:wght@600;700&display=swap';
    document.head.appendChild(link);
    return () => { document.head.removeChild(link); };
  }, []);

  // --- Lightweight runtime checks ("tests") ---
  useEffect(() => {
    console.assert(days.every((d) => d.sessions >= d.reserve_submit), 'Esperado: sesiones >= reservas por día');
    console.assert(channelRows.every((c) => c.sessions >= c.reserves), 'Esperado: sesiones >= reservas por canal');
    console.assert(Number.isFinite(totals.sPerR), 'sessions_per_reservation debe ser finito');
  }, [totals.sPerR]);

  return (
    <div className="min-h-screen" style={{ background: COLORS.bg, color: COLORS.text, fontFamily: "Inter, system-ui, sans-serif" }}>
      <TopBar onExport={onExport} onUploadClick={() => inputRef.current?.click()} />

      <div className="flex">
        <Sidebar />

        {/* Main + Right rail */}
        <main className="flex-1 p-4">
          {/* Hero mini */}
          <div className="mb-3">
            <div className="text-sm" style={{ color: COLORS.text2 }}>Qué está pasando esta semana</div>
            <div className="text-[13px]" style={{ color: COLORS.text2 }}>origen, reservas y valor del cliente</div>
          </div>

          {/* KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
            {kpis.map((k) => (
              <KpiCard key={k.title} {...k} tooltip={k.title === 'Conv. a reserva' ? 'reservas / sesiones' : undefined} note={(k as any).note} />
            ))}
          </div>

          {/* Toggle 60/90 */}
          <div className="mt-2 flex items-center gap-2 text-xs" style={{ color: COLORS.text2 }}>
            Ventana de repetición:
            <div className="inline-flex rounded-full border overflow-hidden" style={{ borderColor: COLORS.border }}>
              <button onClick={() => setRepeatWindow(60)} className={`px-2 py-1 ${repeatWindow===60? 'font-semibold' : ''}`} style={{ background: repeatWindow===60? COLORS.card : 'transparent', color: COLORS.text }}>
                60d
              </button>
              <button onClick={() => setRepeatWindow(90)} className={`px-2 py-1 ${repeatWindow===90? 'font-semibold' : ''}`} style={{ background: repeatWindow===90? COLORS.card : 'transparent', color: COLORS.text }}>
                90d
              </button>
            </div>
          </div>

          {/* Row: Trend & Channels */}
          <div className="mt-4">
            <TrendAndChannels />
          </div>

          {/* Row: Valor del cliente */}
          <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl p-4 border" style={{ background: COLORS.card, borderColor: COLORS.border }}>
              <RfmHeatmap grid={rfm} />
            </div>
            <div className="rounded-xl p-4 border" style={{ background: COLORS.card, borderColor: COLORS.border }}>
              <TicketOcasiones />
            </div>
          </div>

          {/* Row: Decisiones & Campañas */}
          <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
            <DecisionsPanel />
            <CampaignsTable />
          </div>

          {/* Footer */}
          <div className="mt-6 flex items-center justify-between text-xs" style={{ color: COLORS.text2 }}>
            <div>Última carga: {new Date().toLocaleString()}</div>
            <a href="#" className="underline" style={{ color: COLORS.secondary }}>Glosario / definiciones</a>
          </div>
        </main>

        <RightRailFilters onReset={() => { /* TODO: reset filters */ }} />
      </div>

      {/* Mobile CTA: upload CSV */}
      <button onClick={() => inputRef.current?.click()} className="fixed bottom-4 right-4 md:hidden px-4 py-2 rounded-full shadow-lg flex items-center gap-2" style={{ background: COLORS.primary, color: "#0F1414" }}>
        <Upload size={16} /> Subir CSV
      </button>

      <input ref={inputRef} type="file" accept=".csv" className="hidden" onChange={onUploadCSV} />

      {/* Subtle skeleton while loading pyodide */}
      {loading && (
        <div className="fixed inset-0 pointer-events-none">
          <div className="absolute top-2 right-2 px-3 py-1 rounded-full text-xs animate-pulse" style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, color: COLORS.text2 }}>
            Cargando motor Python…
          </div>
        </div>
      )}

      {/* Inline styles to ensure fonts for preview */}
      <style>{`
        * { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
        .rounded-xl { border-radius: 1rem; }
      `}</style>
    </div>
  );
}
