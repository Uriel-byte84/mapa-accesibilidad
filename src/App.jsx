import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./App.css";

const LUGARES_INICIALES = [
  { id: 1, nombre: "Teatro Auditorium", categoria: "Auditiva", direccion: "Bv. Marítimo 2280", lat: -38.0055, lng: -57.5426, detalles: "Aro magnético, funciones con LSA y acceso a nivel." },
  { id: 2, nombre: "Balneario Perla Norte", categoria: "Motriz", direccion: "Av. Félix U. Camet y Valencia", lat: -37.9822, lng: -57.5441, detalles: "Rampa hasta la arena, sillas anfibias y baño adaptado." },
  { id: 3, nombre: "Biblioteca Leopoldo Marechal", categoria: "Visual", direccion: "25 de Mayo 3108", lat: -38.0004, lng: -57.5518, detalles: "Colección en Braille, audiolibros y guías podotáctiles." },
  { id: 4, nombre: "Museo MAR", categoria: "Sensorial", direccion: "Av. Félix U. Camet y López de Gomara", lat: -37.9774, lng: -57.5429, detalles: "Horarios de baja estimulación sensorial y rampas amplias." },
  { id: 5, nombre: "Palacio Municipal MGP", categoria: "Auditiva", direccion: "Hipólito Yrigoyen 1627", lat: -38.0016, lng: -57.5492, detalles: "Pantallas visuales de llamado y atención por texto." },
  { id: 6, nombre: "Playa Grande Acceso Norte", categoria: "Motriz", direccion: "Paseo Celso Aldao", lat: -38.0268, lng: -57.5305, detalles: "Pasarela accesible, baño adaptado y estacionamiento reservado." },
];

const CATEGORIAS = ["Todas", "Auditiva", "Motriz", "Visual", "Sensorial"];
const COLORES = { Auditiva: "#0ea5e9", Motriz: "#10b981", Visual: "#f59e0b", Sensorial: "#8b5cf6" };

function crearPinSVG(categoria) {
  const color = COLORES[categoria] || "#2563eb";
  return L.divIcon({
    className: "pin-accesibilidad",
    html: `<svg width="30" height="40" viewBox="0 0 24 32" xmlns="http://www.w3.org/2000/svg"><path d="M12 0C5.4 0 0 5.4 0 12c0 9 12 20 12 20s12-11 12-20C24 5.4 18.6 0 12 0z" fill="${color}" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="4.5" fill="#fff"/></svg>`,
    iconSize: [30, 40],
    iconAnchor: [15, 40],
    popupAnchor: [0, -36],
  });
}

function crearPinUsuario() {
  return L.divIcon({
    className: "pin-usuario",
    html: `<div style="width:18px;height:18px;border-radius:50%;background:#2563eb;border:3px solid #fff;box-shadow:0 0 0 4px rgba(37,99,235,0.35);"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}
export default function App() {
  const [lugares, setLugares] = useState(() => {
    try {
      const g = localStorage.getItem("mdp_accesibilidad_v2");
      return g ? JSON.parse(g) : LUGARES_INICIALES;
    } catch { return LUGARES_INICIALES; }
  });
  const [categoriaActiva, setCategoriaActiva] = useState("Todas");
  const [busqueda, setBusqueda] = useState("");
  const [modoAgregar, setModoAgregar] = useState(false);
  const [nuevoPunto, setNuevoPunto] = useState(null);
  const [form, setForm] = useState({ nombre: "", categoria: "Motriz", direccion: "", detalles: "" });
  const [ubicacionUsuario, setUbicacionUsuario] = useState(null);

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);
  const userMarkerRef = useRef(null);

  useEffect(() => { localStorage.setItem("mdp_accesibilidad_v2", JSON.stringify(lugares)); }, [lugares]);

  const lugaresFiltrados = useMemo(() => lugares.filter((l) => {
    const okCat = categoriaActiva === "Todas" || l.categoria === categoriaActiva;
    const txt = `${l.nombre} ${l.direccion} ${l.detalles} ${l.categoria}`.toLowerCase();
    return okCat && txt.includes(busqueda.trim().toLowerCase());
  }), [lugares, categoriaActiva, busqueda]);

  useEffect(() => {
    if (mapRef.current || !mapContainerRef.current) return;
    const map = L.map(mapContainerRef.current).setView([-38.0023, -57.5575], 13);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; OpenStreetMap" }).addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const onClick = (e) => { if (modoAgregar) setNuevoPunto({ lat: e.latlng.lat, lng: e.latlng.lng }); };
    map.on("click", onClick);
    return () => map.off("click", onClick);
  }, [modoAgregar]);

  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    lugaresFiltrados.forEach((l) => {
      const gmaps = `https://www.google.com/maps/dir/?api=1&destination=${l.lat},${l.lng}`;
      const color = COLORES[l.categoria] || "#2563eb";
      const html = `<div style="min-width:200px;font-family:system-ui,sans-serif;"><span style="display:inline-block;padding:2px 8px;border-radius:999px;background:${color};color:#fff;font-size:11px;font-weight:700;">${l.categoria}</span><h3 style="margin:4px 0;font-size:15px;">${l.nombre}</h3><p style="margin:0 0 6px;font-size:12px;color:#475569;">${l.direccion}</p><p style="margin:0 0 8px;font-size:13px;">${l.detalles}</p><a href="${gmaps}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:6px 10px;background:#2563eb;color:#fff;border-radius:6px;text-decoration:none;font-size:12px;font-weight:600;">Cómo llegar en Google Maps</a></div>`;
      L.marker([l.lat, l.lng], { icon: crearPinSVG(l.categoria) }).bindPopup(html).addTo(layer);
    });
  }, [lugaresFiltrados]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ubicacionUsuario) return;
    if (userMarkerRef.current) userMarkerRef.current.remove();
    userMarkerRef.current = L.marker([ubicacionUsuario.lat, ubicacionUsuario.lng], { icon: crearPinUsuario() }).bindPopup("Tu ubicación").addTo(map);
    map.setView([ubicacionUsuario.lat, ubicacionUsuario.lng], 15);
  }, [ubicacionUsuario]);
  const irAMiUbicacion = () => {
    if (!navigator.geolocation) return alert("Tu navegador no soporta GPS.");
    navigator.geolocation.getCurrentPosition(
      (p) => setUbicacionUsuario({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => alert("Activá el GPS y otorgá permiso de ubicación."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const guardarLugar = (e) => {
    e.preventDefault();
    if (!nuevoPunto || !form.nombre.trim()) return;
    setLugares((prev) => [{ id: Date.now(), nombre: form.nombre.trim(), categoria: form.categoria, direccion: form.direccion.trim() || "Mar del Plata", lat: nuevoPunto.lat, lng: nuevoPunto.lng, detalles: form.detalles.trim() || "Acceso reportado." }, ...prev]);
    setForm({ nombre: "", categoria: "Motriz", direccion: "", detalles: "" });
    setNuevoPunto(null);
    setModoAgregar(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100dvh", background: "#0f172a", color: "#f8fafc" }}>
      <header style={{ padding: "12px 14px", background: "#0f172a", borderBottom: "1px solid #1e293b" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "10px" }}>
          <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>Accesibilidad para Todos · MdP</h1>
          <div style={{ display: "flex", gap: "8px" }}>
            <button onClick={irAMiUbicacion} style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #334155", background: "#1e293b", color: "#fff", fontWeight: 600 }}>Cerca mío</button>
            <button onClick={() => { setModoAgregar((v) => !v); setNuevoPunto(null); }} style={{ padding: "8px 12px", borderRadius: "8px", border: "none", background: modoAgregar ? "#dc2626" : "#2563eb", color: "#fff", fontWeight: 600 }}>{modoAgregar ? "Cancelar" : "+ Agregar lugar"}</button>
          </div>
        </div>
        <input type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar rampa, aro magnético, LSA, baño adaptado..." style={{ width: "100%", boxSizing: "border-box", padding: "9px 12px", borderRadius: "8px", border: "1px solid #334155", background: "#1e293b", color: "#fff", marginBottom: "10px" }} />
        <div style={{ display: "flex", gap: "6px", overflowX: "auto", paddingBottom: "2px" }}>
          {CATEGORIAS.map((cat) => (
            <button key={cat} onClick={() => setCategoriaActiva(cat)} style={{ display: "flex", alignItems: "center", gap: "6px", padding: "6px 12px", borderRadius: "999px", border: "none", background: categoriaActiva === cat ? "#0ea5e9" : "#1e293b", color: "#fff", fontWeight: 600, fontSize: "13px", whiteSpace: "nowrap" }}>
              {COLORES[cat] && <span style={{ width: 8, height: 8, borderRadius: "50%", background: COLORES[cat] }} />}
              {cat === "Sensorial" ? "Sensorial / TEA" : cat}
            </button>
          ))}
        </div>
        {modoAgregar && <div style={{ marginTop: "8px", padding: "8px 10px", background: "#1e3a8a", borderRadius: "8px", fontSize: "13px" }}>Tocá en el mapa la ubicación exacta del lugar.</div>}
      </header>
      <div ref={mapContainerRef} style={{ flex: 1, width: "100%", zIndex: 1 }} />
      {nuevoPunto && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(2,6,23,0.75)", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px", zIndex: 1000 }}>
          <form onSubmit={guardarLugar} style={{ width: "100%", maxWidth: "400px", background: "#1e293b", padding: "18px", borderRadius: "12px", display: "flex", flexDirection: "column", gap: "10px" }}>
            <h2 style={{ margin: 0, fontSize: "17px" }}>Nuevo punto accesible</h2>
            <input required placeholder="Nombre del lugar" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} style={{ padding: "9px", borderRadius: "8px", border: "1px solid #334155", background: "#0f172a", color: "#fff" }} />
            <select value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} style={{ padding: "9px", borderRadius: "8px", border: "1px solid #334155", background: "#0f172a", color: "#fff" }}>
              <option value="Auditiva">Auditiva (Aro magnético / LSA)</option>
              <option value="Motriz">Motriz (Rampa / Baño adaptado)</option>
              <option value="Visual">Visual (Braille / Podotáctil)</option>
              <option value="Sensorial">Sensorial / TEA</option>
            </select>
            <input placeholder="Dirección aproximada" value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })} style={{ padding: "9px", borderRadius: "8px", border: "1px solid #334155", background: "#0f172a", color: "#fff" }} />
            <textarea rows={3} placeholder="Detalles de accesibilidad..." value={form.detalles} onChange={(e) => setForm({ ...form, detalles: e.target.value })} style={{ padding: "9px", borderRadius: "8px", border: "1px solid #334155", background: "#0f172a", color: "#fff" }} />
            <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
              <button type="button" onClick={() => setNuevoPunto(null)} style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #475569", background: "transparent", color: "#fff" }}>Cancelar</button>
              <button type="submit" style={{ padding: "8px 14px", borderRadius: "8px", border: "none", background: "#10b981", color: "#fff", fontWeight: 700 }}>Guardar punto</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
