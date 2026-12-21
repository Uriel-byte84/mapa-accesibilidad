import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { pedirRutaOSRM } from "./rutaOSRM";
import { LandingSection } from "./components/LandingSection";

const LUGARES_INICIALES = [
  { id: 1, nombre: "Teatro Auditorium", categoria: "Auditiva", direccion: "Bv. Maritimo 2280", lat: -38.0055, lng: -57.5426, tags: ["Aro magnetico", "LSA"], detalles: "Aro magnetico en sala Piazzolla, LSA y acceso a nivel." },
  { id: 2, nombre: "Playa Varese (Sector Accesible)", categoria: "Motriz", direccion: "Paseo Jesus de Galindez", lat: -38.0125, lng: -57.5322, tags: ["Silla anfibia", "Pasarela"], detalles: "Pasarelas y sillas anfibias en temporada." },
  { id: 3, nombre: "Balneario Perla Norte", categoria: "Motriz", direccion: "Av. Felix U. Camet y Valencia", lat: -37.9822, lng: -57.5441, tags: ["Rampa", "Bano adaptado"], detalles: "Rampa hasta la arena y sanitarios adaptados." },
  { id: 4, nombre: "Biblioteca Leopoldo Marechal", categoria: "Visual", direccion: "25 de Mayo 3108", lat: -38.0004, lng: -57.5518, tags: ["Braille", "Audiolibros"], detalles: "Braille, audiolibros y guia podotactil." },
  { id: 5, nombre: "Museo MAR", categoria: "Sensorial", direccion: "Av. Felix U. Camet y Lopez de Gomara", lat: -37.9774, lng: -57.5429, tags: ["Baja estimulacion", "Rampas"], detalles: "Horarios distendidos y rampas amplias." },
  { id: 6, nombre: "Palacio Municipal MGP", categoria: "Auditiva", direccion: "Hipolito Yrigoyen 1627", lat: -38.0016, lng: -57.5492, tags: ["Turnero visual", "Rampa"], detalles: "Pantallas visuales y atencion escrita." },
];
const CATEGORIAS = ["Todas", "Auditiva", "Motriz", "Visual", "Sensorial"];
const COLORES = { Auditiva: "#0ea5e9", Motriz: "#10b981", Visual: "#f59e0b", Sensorial: "#8b5cf6" };

function crearPinSVG(cat, sel) {
  const c = COLORES[cat] || "#2563eb", e = sel ? 1.2 : 1;
  return L.divIcon({ className: "pin-svg", html: `<svg width="${30*e}" height="${40*e}" viewBox="0 0 24 32"><path d="M12 0C5.4 0 0 5.4 0 12c0 9 12 20 12 20s12-11 12-20C24 5.4 18.6 0 12 0z" fill="${c}" stroke="#fff" stroke-width="2.2"/><circle cx="12" cy="12" r="4.5" fill="#fff"/></svg>`, iconSize: [30*e, 40*e], iconAnchor: [15*e, 40*e] });
}
function crearPinOrigen() {
  return L.divIcon({ className: "pin-usuario", html: `<div style="width:18px;height:18px;border-radius:50%;background:#38bdf8;border:3px solid #0f172a;box-shadow:0 0 0 4px rgba(56,189,248,0.45);"></div>`, iconSize: [18, 18], iconAnchor: [9, 9] });
}

export default function App() {
  const [lugares, setLugares] = useState(() => { try { return JSON.parse(localStorage.getItem("mdp_accesibilidad_v3")) || LUGARES_INICIALES; } catch { return LUGARES_INICIALES; } });
  const [categoriaActiva, setCategoriaActiva] = useState("Todas");
  const [busqueda, setBusqueda] = useState("");
  const [seleccionado, setSeleccionado] = useState(LUGARES_INICIALES[1]);
  const [modoMapa, setModoMapa] = useState("navegar");
  const [modoViaje, setModoViaje] = useState("foot"); // "foot" | "driving" | "transit"
  const [nuevoPunto, setNuevoPunto] = useState(null);
  const [form, setForm] = useState({ nombre: "", categoria: "Motriz", direccion: "", tags: "", detalles: "" });
  const [origen, setOrigen] = useState(null);
  const [infoRuta, setInfoRuta] = useState(null);
  const [cargandoRuta, setCargandoRuta] = useState(false);
  const [aviso, setAviso] = useState("");
  const [mostrarLanding, setMostrarLanding] = useState(true);
  const mapContainerRef = useRef(null), mapRef = useRef(null), markersRef = useRef(null), userRef = useRef(null), routeRef = useRef(null);

  useEffect(() => { localStorage.setItem("mdp_accesibilidad_v3", JSON.stringify(lugares)); }, [lugares]);
  const lugaresFiltrados = useMemo(() => lugares.filter((l) => (categoriaActiva === "Todas" || l.categoria === categoriaActiva) && `${l.nombre} ${l.direccion} ${l.detalles} ${(l.tags||[]).join(" ")} ${l.categoria}`.toLowerCase().includes(busqueda.trim().toLowerCase())), [lugares, categoriaActiva, busqueda]);

  useEffect(() => {
    if (mostrarLanding || mapRef.current || !mapContainerRef.current) return;
    const map = L.map(mapContainerRef.current).setView([-38.0055, -57.5426], 13);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; OpenStreetMap" }).addTo(map);
    markersRef.current = L.layerGroup().addTo(map); mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
  }, [mostrarLanding]);

  const limpiarRuta = () => { routeRef.current?.remove(); routeRef.current = null; setInfoRuta(null); };
  const dibujarRutaHasta = async (pOrigen, dest, modo = modoViaje) => {
    const map = mapRef.current; if (!map || !dest) return;
    setCargandoRuta(true); setAviso("");
    try {
      const perfilOSRM = modo === "foot" ? "foot" : "driving";
      const r = await pedirRutaOSRM(pOrigen, dest, perfilOSRM);
      limpiarRuta();
      const colorLinea = modo === "foot" ? "#38bdf8" : modo === "driving" ? "#10b981" : "#f59e0b";
      routeRef.current = L.geoJSON(r.geometry, { style: { color: colorLinea, weight: 5, opacity: 0.9, dashArray: modo === "transit" ? "8 6" : null } }).addTo(map);
      map.fitBounds(routeRef.current.getBounds(), { padding: [50, 170] });
      setInfoRuta({ destinoId: dest.id, km: r.km, min: r.min, modo });
    } catch { setAviso("No se pudo calcular la ruta con OSRM."); }
    finally { setCargandoRuta(false); }
  };
  useEffect(() => {
    const map = mapRef.current; if (!map) return;
    const onClick = (e) => {
      if (modoMapa === "agregar") setNuevoPunto({ lat: e.latlng.lat, lng: e.latlng.lng });
      else if (modoMapa === "origen") {
        const pt = { lat: e.latlng.lat, lng: e.latlng.lng, manual: true };
        setOrigen(pt); setModoMapa("navegar"); setAviso("");
        if (seleccionado) dibujarRutaHasta(pt, seleccionado, modoViaje);
      } else setSeleccionado(null);
    };
    map.on("click", onClick); return () => map.off("click", onClick);
  }, [modoMapa, seleccionado, modoViaje]);

  useEffect(() => {
    const layer = markersRef.current; if (!layer) return; layer.clearLayers();
    lugaresFiltrados.forEach((l) => {
      const m = L.marker([l.lat, l.lng], { icon: crearPinSVG(l.categoria, seleccionado?.id === l.id) });
      m.on("click", (e) => { L.DomEvent.stopPropagation(e); setSeleccionado(l); if (origen) dibujarRutaHasta(origen, l, modoViaje); });
      m.addTo(layer);
    });
  }, [lugaresFiltrados, seleccionado, origen, modoViaje]);

  useEffect(() => {
    const map = mapRef.current; if (!map || !origen) return;
    userRef.current?.remove();
    userRef.current = L.marker([origen.lat, origen.lng], { icon: crearPinOrigen() }).addTo(map);
  }, [origen]);

  const cambiarModoViaje = (nuevoModo) => {
    setModoViaje(nuevoModo);
    if (origen && seleccionado) dibujarRutaHasta(origen, seleccionado, nuevoModo);
  };

  const solicitarGPS = (dest = null) => {
    setAviso("");
    if (!navigator.geolocation) { setModoMapa("origen"); setAviso("Sin GPS en este navegador. Toca el mapa para fijar salida."); return; }
    setCargandoRuta(true);
    navigator.geolocation.getCurrentPosition(
      (p) => { const pos = { lat: p.coords.latitude, lng: p.coords.longitude }; setOrigen(pos); setCargandoRuta(false); dest ? dibujarRutaHasta(pos, dest, modoViaje) : mapRef.current?.setView([pos.lat, pos.lng], 15); },
      () => { setCargandoRuta(false); setModoMapa("origen"); setAviso("GPS no disponible en PC. Toca el mapa para fijar salida."); },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const guardarLugar = (e) => {
    e.preventDefault(); if (!nuevoPunto || !form.nombre.trim()) return;
    const tags = form.tags.split(",").map((t) => t.trim()).filter(Boolean);
    const c = { id: Date.now(), nombre: form.nombre.trim(), categoria: form.categoria, direccion: form.direccion.trim() || "Mar del Plata", lat: nuevoPunto.lat, lng: nuevoPunto.lng, tags: tags.length ? tags : [form.categoria], detalles: form.detalles.trim() || "Acceso reportado." };
    setLugares((p) => [c, ...p]); setSeleccionado(c); setForm({ nombre: "", categoria: "Motriz", direccion: "", tags: "", detalles: "" }); setNuevoPunto(null); setModoMapa("navegar");
  };

  if (mostrarLanding) return <LandingSection onEnterMap={() => setMostrarLanding(false)} />;

  return (
    <div style={{ display: "flex", flexDirection: "column", width: "100vw", height: "100dvh", background: "#0f172a", color: "#f8fafc", position: "relative" }}>
      <header style={{ padding: "12px 16px", background: "#0f172a", borderBottom: "1px solid #1e293b", zIndex: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "10px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}><h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>Accesibilidad para Todos - MdP</h1><button type="button" onClick={() => setMostrarLanding(true)} style={{ padding: "5px 10px", borderRadius: "8px", border: "1px solid #334155", background: "#1e293b", color: "#7dd3fc", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}>Info</button></div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button onClick={() => solicitarGPS(null)} style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #334155", background: "#1e293b", color: "#f8fafc", fontWeight: 600, cursor: "pointer" }}>Cerca mio</button>
            <button onClick={() => { setModoMapa((m) => m === "origen" ? "navegar" : "origen"); setAviso(""); }} style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #334155", background: modoMapa === "origen" ? "#0284c7" : "#1e293b", color: "#f8fafc", fontWeight: 600, cursor: "pointer" }}>{modoMapa === "origen" ? "Toca tu salida..." : "Fijar salida"}</button>
            <button onClick={() => { setModoMapa((m) => m === "agregar" ? "navegar" : "agregar"); setNuevoPunto(null); }} style={{ padding: "8px 12px", borderRadius: "8px", border: "none", background: modoMapa === "agregar" ? "#dc2626" : "#2563eb", color: "#fff", fontWeight: 600, cursor: "pointer" }}>{modoMapa === "agregar" ? "Cancelar" : "+ Agregar lugar"}</button>
          </div>
        </div>
        <input type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar rampa, aro magnetico, LSA..." style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #334155", background: "#1e293b", color: "#f8fafc", marginBottom: "10px" }} />
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {CATEGORIAS.map((cat) => (
            <button key={cat} onClick={() => setCategoriaActiva(cat)} style={{ display: "flex", alignItems: "center", gap: "6px", padding: "6px 12px", borderRadius: "999px", border: "none", background: categoriaActiva === cat ? (COLORES[cat] || "#0ea5e9") : "#1e293b", color: "#fff", fontWeight: 600, fontSize: "13px", cursor: "pointer" }}>
              {COLORES[cat] && <span style={{ width: 8, height: 8, borderRadius: "50%", background: categoriaActiva === cat ? "#fff" : COLORES[cat] }} />}
              {cat === "Sensorial" ? "Sensorial / TEA" : cat}
            </button>
          ))}
        </div>
        {modoMapa === "agregar" && <div style={{ marginTop: "8px", padding: "8px 10px", background: "#1e3a8a", borderRadius: "8px", fontSize: "13px" }}>Toca en el mapa la ubicacion del lugar.</div>}
        {modoMapa === "origen" && <div style={{ marginTop: "8px", padding: "8px 10px", background: "#0369a1", borderRadius: "8px", fontSize: "13px" }}>Toca en el mapa desde donde salis.</div>}
        {aviso && <div style={{ marginTop: "8px", padding: "8px 10px", background: "#334155", borderRadius: "8px", fontSize: "13px", color: "#fde047" }}>{aviso}</div>}
      </header>
      <div ref={mapContainerRef} style={{ flex: 1, width: "100%", zIndex: 1 }} />
      {seleccionado && (
        <div style={{ position: "fixed", bottom: "16px", left: "50%", transform: "translateX(-50%)", width: "calc(100% - 24px)", maxWidth: "460px", background: "#0f172a", border: "1px solid #334155", borderRadius: "14px", padding: "14px 16px", boxShadow: "0 10px 30px rgba(0,0,0,0.55)", zIndex: 900 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
            <div>
              <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "999px", background: COLORES[seleccionado.categoria] || "#2563eb", color: "#fff", fontSize: "11px", fontWeight: 700, marginBottom: "4px" }}>{seleccionado.categoria}</span>
              <h2 style={{ margin: "2px 0", fontSize: "16px" }}>{seleccionado.nombre}</h2>
              <p style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "8px" }}>{seleccionado.direccion}</p>
            </div>
            <button onClick={() => setSeleccionado(null)} style={{ background: "transparent", border: "none", color: "#94a3b8", fontSize: "16px", fontWeight: 700, cursor: "pointer" }}>X</button>
          </div>
          {seleccionado.tags && <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "8px" }}>{seleccionado.tags.map((t, i) => <span key={i} style={{ padding: "3px 8px", borderRadius: "6px", background: "#1e293b", color: "#7dd3fc", fontSize: "11px", fontWeight: 600 }}>{t}</span>)}</div>}
          <p style={{ fontSize: "13px", color: "#cbd5e1", marginBottom: "10px", lineHeight: 1.4 }}>{seleccionado.detalles}</p>

          <div style={{ display: "flex", gap: "6px", marginBottom: "10px" }}>
            {[
              { id: "foot", label: "A pie" },
              { id: "driving", label: "Auto / Taxi / Remis" },
              { id: "transit", label: "Colectivo" },
            ].map((m) => (
              <button key={m.id} onClick={() => cambiarModoViaje(m.id)} style={{ flex: 1, padding: "6px 8px", borderRadius: "8px", border: "1px solid #334155", background: modoViaje === m.id ? "#0ea5e9" : "#1e293b", color: modoViaje === m.id ? "#0f172a" : "#e2e8f0", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>
                {m.label}
              </button>
            ))}
          </div>

          {infoRuta?.destinoId === seleccionado.id && (
            <div style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", marginBottom: "10px", fontSize: "13px", color: "#38bdf8", fontWeight: 600 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>
                  {infoRuta.modo === "foot" && `A pie: ${infoRuta.km} km (~${infoRuta.min} min)`}
                  {infoRuta.modo === "driving" && `Auto / Taxi / Remis: ${infoRuta.km} km (~${infoRuta.min} min)`}
                  {infoRuta.modo === "transit" && `Recorrido vial: ${infoRuta.km} km (ver lineas de colectivo abajo)`}
                </span>
                <button onClick={limpiarRuta} style={{ background: "transparent", border: "none", color: "#94a3b8", fontSize: "12px", cursor: "pointer" }}>Quitar</button>
              </div>
              {infoRuta.modo === "transit" && (
                <a href={`https://www.google.com/maps/dir/?api=1&destination=${seleccionado.lat},${seleccionado.lng}&travelmode=transit`} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", marginTop: "6px", color: "#fbbf24", fontSize: "12px", textDecoration: "underline" }}>
                  Ver lineas y paradas de colectivo en MdP
                </a>
              )}
            </div>
          )}

          <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
            <button onClick={() => origen ? dibujarRutaHasta(origen, seleccionado, modoViaje) : solicitarGPS(seleccionado)} disabled={cargandoRuta} style={{ padding: "8px 12px", borderRadius: "8px", border: "none", background: "#0ea5e9", color: "#0f172a", fontSize: "13px", fontWeight: 700, cursor: "pointer" }}>{cargandoRuta ? "Calculando..." : "Trazar ruta aqui"}</button>
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${seleccionado.lat},${seleccionado.lng}&travelmode=${modoViaje === "foot" ? "walking" : modoViaje === "driving" ? "driving" : "transit"}`} target="_blank" rel="noopener noreferrer" style={{ color: "#94a3b8", fontSize: "12px", textDecoration: "underline" }}>Abrir en Google Maps</a>
          </div>
        </div>
      )}
      {nuevoPunto && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(2,6,23,0.75)", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px", zIndex: 1000 }}>
          <form onSubmit={guardarLugar} style={{ width: "100%", maxWidth: "400px", background: "#1e293b", padding: "18px", borderRadius: "12px", display: "flex", flexDirection: "column", gap: "10px" }}>
            <h2 style={{ margin: 0, fontSize: "17px" }}>Nuevo punto accesible</h2>
            <input required placeholder="Nombre del lugar" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} style={{ padding: "9px", borderRadius: "8px", border: "1px solid #334155", background: "#0f172a", color: "#fff" }} />
            <select value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} style={{ padding: "9px", borderRadius: "8px", border: "1px solid #334155", background: "#0f172a", color: "#fff" }}><option value="Auditiva">Auditiva</option><option value="Motriz">Motriz</option><option value="Visual">Visual</option><option value="Sensorial">Sensorial</option></select>
            <input placeholder="Direccion" value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })} style={{ padding: "9px", borderRadius: "8px", border: "1px solid #334155", background: "#0f172a", color: "#fff" }} />
            <input placeholder="Etiquetas (ej: Rampa, Bano adaptado)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} style={{ padding: "9px", borderRadius: "8px", border: "1px solid #334155", background: "#0f172a", color: "#fff" }} />
            <textarea rows={3} placeholder="Detalles..." value={form.detalles} onChange={(e) => setForm({ ...form, detalles: e.target.value })} style={{ padding: "9px", borderRadius: "8px", border: "1px solid #334155", background: "#0f172a", color: "#fff" }} />
            <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}><button type="button" onClick={() => setNuevoPunto(null)} style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #475569", background: "transparent", color: "#fff" }}>Cancelar</button><button type="submit" style={{ padding: "8px 14px", borderRadius: "8px", border: "none", background: "#10b981", color: "#fff", fontWeight: 700 }}>Guardar punto</button></div>
          </form>
        </div>
      )}
    </div>
  );
}


