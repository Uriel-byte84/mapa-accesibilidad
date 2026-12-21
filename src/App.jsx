import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const LUGARES_INICIALES = [
  { id: 1, nombre: "Teatro Municipal Colón", lat: -38.0016, lng: -57.5476, areas: ["auditiva", "motriz"], tags: ["Aro magnético", "Ingreso a nivel", "Consulta escrita"], detalle: "Sala con aro magnético, boletería con atención escrita y acceso sin escalones." },
  { id: 2, nombre: "Hospital Interzonal (HIGA)", lat: -37.9912, lng: -57.5888, areas: ["auditiva", "motriz"], tags: ["Pantallas visuales", "Rampas", "Baño adaptado"], detalle: "Llamado visual en salas de espera y circulación accesible para sillas de ruedas." },
  { id: 3, nombre: "Municipalidad de General Pueyrredon", lat: -38.0004, lng: -57.5482, areas: ["auditiva", "motriz", "visual"], tags: ["Atención LSA", "Turnos web", "Rampa de acceso"], detalle: "Gestión digital de turnos sin llamadas y atención accesible en planta baja." },
  { id: 4, nombre: "Playa Varese (Sector Accesible)", lat: -38.0135, lng: -57.5305, areas: ["motriz", "visual"], tags: ["Silla anfibia", "Pasarela", "Baño adaptado"], detalle: "Bajada accesible con pasarelas y préstamo de sillas anfibias en temporada." },
];

const AREAS = [
  { id: "todas", label: "Todas", color: "#2563eb" },
  { id: "auditiva", label: "Auditiva", color: "#0284c7" },
  { id: "motriz", label: "Motriz", color: "#16a34a" },
  { id: "visual", label: "Visual", color: "#d97706" },
  { id: "sensorial", label: "Sensorial / TEA", color: "#7c3aed" },
];

export default function App() {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);

  const [lugares, setLugares] = useState(() => {
    const saved = localStorage.getItem("mdp_accesibilidad_universal_v1");
    return saved ? JSON.parse(saved) : LUGARES_INICIALES;
  });
  const [areaFiltro, setAreaFiltro] = useState("todas");
  const [busqueda, setBusqueda] = useState("");
  const [seleccionado, setSeleccionado] = useState(null);
  const [nuevoPunto, setNuevoPunto] = useState({ lat: -38.0055, lng: -57.5426 });
  const [formOpen, setFormOpen] = useState(false);
  const [nombre, setNombre] = useState("");
  const [detalle, setDetalle] = useState("");
  const [tagsTexto, setTagsTexto] = useState("");
  const [areasForm, setAreasForm] = useState(["auditiva"]);

  const lugaresFiltrados = useMemo(() => {
    return lugares.filter((l) => {
      const coincideArea = areaFiltro === "todas" || l.areas.includes(areaFiltro);
      const q = busqueda.trim().toLowerCase();
      const coincideTexto = !q || l.nombre.toLowerCase().includes(q) || l.detalle.toLowerCase().includes(q) || l.tags.some((t) => t.toLowerCase().includes(q));
      return coincideArea && coincideTexto;
    });
  }, [lugares, areaFiltro, busqueda]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = L.map(mapContainerRef.current).setView([-38.0055, -57.5426], 13);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; OpenStreetMap" }).addTo(map);
    const layer = L.layerGroup().addTo(map);
    map.on("click", (e) => setNuevoPunto({ lat: e.latlng.lat, lng: e.latlng.lng }));
    mapRef.current = map;
    markersLayerRef.current = layer;
    return () => { map.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    lugaresFiltrados.forEach((lugar) => {
      const marker = L.marker([lugar.lat, lugar.lng]).addTo(layer);
      marker.bindPopup(`<strong>${lugar.nombre}</strong><br/><small>${lugar.tags.join(" · ")}</small>`);
      marker.on("click", () => setSeleccionado(lugar));
    });
  }, [lugaresFiltrados]);

  useEffect(() => {
    localStorage.setItem("mdp_accesibilidad_universal_v1", JSON.stringify(lugares));
  }, [lugares]);

  const centrarGPS = () => {
    if (!navigator.geolocation || !mapRef.current) return;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const pos = { lat: coords.latitude, lng: coords.longitude };
        setNuevoPunto(pos);
        mapRef.current.setView([pos.lat, pos.lng], 16);
      },
      () => alert("Activa el GPS (en celular funciona con HTTPS al subirlo a Vercel).")
    );
  };

  const toggleAreaForm = (id) => setAreasForm((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]));

  const guardarLugar = (e) => {
    e.preventDefault();
    if (!nombre.trim()) return;
    const tags = tagsTexto.split(",").map((t) => t.trim()).filter(Boolean);
    const creado = {
      id: Date.now(),
      nombre: nombre.trim(),
      detalle: detalle.trim() || "Punto cargado por la comunidad.",
      areas: areasForm.length ? areasForm : ["motriz"],
      tags: tags.length ? tags : ["Accesible"],
      lat: nuevoPunto.lat,
      lng: nuevoPunto.lng,
    };
    setLugares((prev) => [...prev, creado]);
    setSeleccionado(creado);
    setNombre(""); setDetalle(""); setTagsTexto(""); setFormOpen(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100dvh", fontFamily: "system-ui, sans-serif", background: "#0f172a" }}>
      <header style={{ padding: "10px 14px", background: "#0f172a", color: "#fff", display: "flex", gap: 8, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", borderBottom: "1px solid #1e293b" }}>
        <strong style={{ fontSize: 16 }}>Accesibilidad para Todos · MdP</strong>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={centrarGPS} style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #334155", background: "#1e293b", color: "#fff", cursor: "pointer" }}>Cerca mío</button>
          <button onClick={() => setFormOpen(true)} style={{ padding: "6px 12px", borderRadius: 8, border: "none", background: "#2563eb", color: "#fff", fontWeight: 600, cursor: "pointer" }}>+ Agregar lugar</button>
        </div>
      </header>

      <div style={{ padding: "8px 12px", background: "#1e293b", display: "flex", flexDirection: "column", gap: 8 }}>
        <input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar rampa, aro magnético, LSA, baño adaptado, silla anfibia..." style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #334155", background: "#0f172a", color: "#fff", boxSizing: "border-box" }} />
        <nav style={{ display: "flex", gap: 6, overflowX: "auto" }}>
          {AREAS.map((a) => (
            <button key={a.id} onClick={() => setAreaFiltro(a.id)} style={{ padding: "6px 12px", borderRadius: 999, border: "none", cursor: "pointer", background: areaFiltro === a.id ? a.color : "#334155", color: "#fff", fontWeight: areaFiltro === a.id ? 600 : 400, whiteSpace: "nowrap" }}>
              {a.label}
            </button>
          ))}
        </nav>
      </div>

      <main style={{ position: "relative", flex: 1 }}>
        <div ref={mapContainerRef} style={{ width: "100%", height: "100%" }} />
        {seleccionado && (
          <aside style={{ position: "absolute", left: 12, right: 12, bottom: 12, zIndex: 500, background: "#0f172a", color: "#fff", padding: 14, borderRadius: 12, maxWidth: 480, border: "1px solid #334155", boxShadow: "0 10px 25px rgba(0,0,0,0.5)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 8 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 16 }}>{seleccionado.nombre}</h3>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 6 }}>
                  {seleccionado.tags.map((t, i) => (
                    <span key={i} style={{ fontSize: 11, background: "#1e293b", padding: "2px 8px", borderRadius: 999, color: "#93c5fd" }}>{t}</span>
                  ))}
                </div>
                <p style={{ margin: "8px 0 10px", fontSize: 14, color: "#cbd5e1" }}>{seleccionado.detalle}</p>
              </div>
              <button onClick={() => setSeleccionado(null)} style={{ background: "transparent", border: "none", color: "#94a3b8", fontSize: 18, cursor: "pointer" }}>✕</button>
            </div>
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${seleccionado.lat},${seleccionado.lng}`} target="_blank" rel="noreferrer" style={{ color: "#60a5fa", fontSize: 14, fontWeight: 600, textDecoration: "none" }}>
              Cómo llegar en Google Maps →
            </a>
          </aside>
        )}
      </main>

      {formOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 1000, display: "grid", placeItems: "center", padding: 16 }}>
          <form onSubmit={guardarLugar} style={{ background: "#0f172a", color: "#fff", padding: 18, borderRadius: 12, width: "100%", maxWidth: 400, display: "flex", flexDirection: "column", gap: 10, border: "1px solid #334155" }}>
            <h3 style={{ margin: 0 }}>Sumar punto accesible</h3>
            <input placeholder="Nombre del lugar" value={nombre} onChange={(e) => setNombre(e.target.value)} required style={{ padding: 8, borderRadius: 6, border: "1px solid #334155", background: "#1e293b", color: "#fff" }} />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {AREAS.filter((a) => a.id !== "todas").map((a) => (
                <label key={a.id} style={{ fontSize: 13, display: "flex", alignItems: "center", gap: 4 }}>
                  <input type="checkbox" checked={areasForm.includes(a.id)} onChange={() => toggleAreaForm(a.id)} />
                  {a.label}
                </label>
              ))}
            </div>
            <input placeholder="Etiquetas (ej: Rampa, Aro magnético, Baño adaptado)" value={tagsTexto} onChange={(e) => setTagsTexto(e.target.value)} style={{ padding: 8, borderRadius: 6, border: "1px solid #334155", background: "#1e293b", color: "#fff" }} />
            <textarea placeholder="Descripción de cómo es el acceso o la atención" value={detalle} onChange={(e) => setDetalle(e.target.value)} rows={2} style={{ padding: 8, borderRadius: 6, border: "1px solid #334155", background: "#1e293b", color: "#fff" }} />
            <small style={{ color: "#94a3b8" }}>Ubicación elegida: {nuevoPunto.lat.toFixed(4)}, {nuevoPunto.lng.toFixed(4)} (tocá el mapa antes de abrir para cambiarla).</small>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button type="button" onClick={() => setFormOpen(false)} style={{ padding: "6px 12px", borderRadius: 6, border: "1px solid #334155", background: "transparent", color: "#fff", cursor: "pointer" }}>Cancelar</button>
              <button type="submit" style={{ padding: "6px 12px", borderRadius: 6, border: "none", background: "#2563eb", color: "#fff", cursor: "pointer" }}>Guardar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
