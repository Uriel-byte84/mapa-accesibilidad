import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const LUGARES_INICIALES = [
  { id: 1, nombre: "Teatro Auditorium", categoria: "Auditiva", direccion: "Bv. Marítimo 2280", lat: -38.0055, lng: -57.5426, tags: ["Aro magnético", "LSA", "Acceso a nivel"], detalles: "Aro magnético en sala Piazzolla, funciones con interpretación en LSA y acceso sin escalones." },
  { id: 2, nombre: "Playa Varese (Sector Accesible)", categoria: "Motriz", direccion: "Paseo Jesús de Galíndez", lat: -38.0125, lng: -57.5322, tags: ["Silla anfibia", "Pasarela", "Baño adaptado"], detalles: "Bajada accesible con pasarelas y préstamo de sillas anfibias en temporada." },
  { id: 3, nombre: "Balneario Perla Norte", categoria: "Motriz", direccion: "Av. Félix U. Camet y Valencia", lat: -37.9822, lng: -57.5441, tags: ["Rampa", "Silla anfibia", "Baño adaptado"], detalles: "Rampa hasta la arena, sillas anfibias y sanitarios adaptados." },
  { id: 4, nombre: "Biblioteca Leopoldo Marechal", categoria: "Visual", direccion: "25 de Mayo 3108", lat: -38.0004, lng: -57.5518, tags: ["Braille", "Audiolibros", "Podotáctil"], detalles: "Colección en Braille, audiolibros, señalética podotáctil e ingreso con perro guía." },
  { id: 5, nombre: "Museo MAR", categoria: "Sensorial", direccion: "Av. Félix U. Camet y López de Gomara", lat: -37.9774, lng: -57.5429, tags: ["Baja estimulación", "Pictogramas", "Rampas"], detalles: "Horarios distendidos de baja estimulación sensorial y rampas amplias." },
  { id: 6, nombre: "Palacio Municipal MGP", categoria: "Auditiva", direccion: "Hipólito Yrigoyen 1627", lat: -38.0016, lng: -57.5492, tags: ["Turnero visual", "Atención por texto", "Rampa"], detalles: "Pantallas visuales de llamado, atención escrita y rampa de ingreso." },
];

const CATEGORIAS = ["Todas", "Auditiva", "Motriz", "Visual", "Sensorial"];
const COLORES = { Auditiva: "#0ea5e9", Motriz: "#10b981", Visual: "#f59e0b", Sensorial: "#8b5cf6" };

function crearPinSVG(categoria, seleccionado) {
  const color = COLORES[categoria] || "#2563eb";
  const escala = seleccionado ? 1.2 : 1;
  return L.divIcon({
    className: "pin-svg",
    html: `<svg width="${30 * escala}" height="${40 * escala}" viewBox="0 0 24 32" xmlns="http://www.w3.org/2000/svg"><path d="M12 0C5.4 0 0 5.4 0 12c0 9 12 20 12 20s12-11 12-20C24 5.4 18.6 0 12 0z" fill="${color}" stroke="#ffffff" stroke-width="2.2"/><circle cx="12" cy="12" r="4.5" fill="#ffffff"/></svg>`,
    iconSize: [30 * escala, 40 * escala],
    iconAnchor: [15 * escala, 40 * escala],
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
      const g = localStorage.getItem("mdp_accesibilidad_v3");
      return g ? JSON.parse(g) : LUGARES_INICIALES;
    } catch { return LUGARES_INICIALES; }
  });
  const [categoriaActiva, setCategoriaActiva] = useState("Todas");
  const [busqueda, setBusqueda] = useState("");
  const [seleccionado, setSeleccionado] = useState(LUGARES_INICIALES[1]);
  const [modoAgregar, setModoAgregar] = useState(false);
  const [nuevoPunto, setNuevoPunto] = useState(null);
  const [form, setForm] = useState({ nombre: "", categoria: "Motriz", direccion: "", tags: "", detalles: "" });
  const [ubicacionUsuario, setUbicacionUsuario] = useState(null);
  const [infoRuta, setInfoRuta] = useState(null);
  const [cargandoRuta, setCargandoRuta] = useState(false);

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);
  const userMarkerRef = useRef(null);
  const routeLayerRef = useRef(null);

  useEffect(() => { localStorage.setItem("mdp_accesibilidad_v3", JSON.stringify(lugares)); }, [lugares]);

  const lugaresFiltrados = useMemo(() => lugares.filter((l) => {
    const okCat = categoriaActiva === "Todas" || l.categoria === categoriaActiva;
    const txt = `${l.nombre} ${l.direccion} ${l.detalles} ${(l.tags || []).join(" ")} ${l.categoria}`.toLowerCase();
    return okCat && txt.includes(busqueda.trim().toLowerCase());
  }), [lugares, categoriaActiva, busqueda]);

  useEffect(() => {
    if (mapRef.current || !mapContainerRef.current) return;
    const map = L.map(mapContainerRef.current).setView([-38.0055, -57.5426], 13);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; OpenStreetMap" }).addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const onClick = (e) => {
      if (modoAgregar) setNuevoPunto({ lat: e.latlng.lat, lng: e.latlng.lng });
      else setSeleccionado(null);
    };
    map.on("click", onClick);
    return () => map.off("click", onClick);
  }, [modoAgregar]);

  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    lugaresFiltrados.forEach((l) => {
      const esSel = seleccionado?.id === l.id;
      const marker = L.marker([l.lat, l.lng], { icon: crearPinSVG(l.categoria, esSel) });
      marker.on("click", (e) => {
        L.DomEvent.stopPropagation(e);
        setSeleccionado(l);
      });
      marker.addTo(layer);
    });
  }, [lugaresFiltrados, seleccionado]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ubicacionUsuario) return;
    if (userMarkerRef.current) userMarkerRef.current.remove();
    userMarkerRef.current = L.marker([ubicacionUsuario.lat, ubicacionUsuario.lng], { icon: crearPinUsuario() }).addTo(map);
  }, [ubicacionUsuario]);

  const limpiarRuta = () => {
    if (routeLayerRef.current) {
      routeLayerRef.current.remove();
      routeLayerRef.current = null;
    }
    setInfoRuta(null);
  };

  const dibujarRutaHasta = async (origen, destino) => {
    const map = mapRef.current;
    if (!map) return;
    setCargandoRuta(true);
    try {
      const url = `https://router.project-osrm.org/route/v1/foot/${origen.lng},${origen.lat};${destino.lng},${destino.lat}?overview=full&geometries=geojson`;
      const res = await fetch(url);
      const data = await res.json();
      if (!data.routes?.length) throw new Error("Sin ruta");

      const ruta = data.routes[0];
      limpiarRuta();
      routeLayerRef.current = L.geoJSON(ruta.geometry, {
        style: { color: "#38bdf8", weight: 5, opacity: 0.9 },
      }).addTo(map);

      map.fitBounds(routeLayerRef.current.getBounds(), { padding: [50, 140] });
      const km = (ruta.distance / 1000).toFixed(1);
      const min = Math.max(1, Math.round(ruta.duration / 60));
      setInfoRuta({ destinoId: destino.id, km, min });
    } catch {
      alert("No se pudo calcular la ruta en este momento.");
    } finally {
      setCargandoRuta(false);
    }
  };

  const trazarRutaInterna = (destino) => {
    if (ubicacionUsuario) {
      dibujarRutaHasta(ubicacionUsuario, destino);
      return;
    }
    if (!navigator.geolocation) return alert("Tu navegador no soporta GPS.");
    setCargandoRuta(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const origen = { lat: p.coords.latitude, lng: p.coords.longitude };
        setUbicacionUsuario(origen);
        dibujarRutaHasta(origen, destino);
      },
      () => {
        setCargandoRuta(false);
        alert("Activá el GPS y otorgá permiso de ubicación para trazar la ruta.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const irAMiUbicacion = () => {
    if (!navigator.geolocation) return alert("Tu navegador no soporta GPS.");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const pos = { lat: p.coords.latitude, lng: p.coords.longitude };
        setUbicacionUsuario(pos);
        mapRef.current?.setView([pos.lat, pos.lng], 15);
      },
      () => alert("Activá el GPS y otorgá permiso de ubicación."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const guardarLugar = (e) => {
    e.preventDefault();
    if (!nuevoPunto || !form.nombre.trim()) return;
    const tagsArray = form.tags.split(",").map((t) => t.trim()).filter(Boolean);
    const creado = { id: Date.now(), nombre: form.nombre.trim(), categoria: form.categoria, direccion: form.direccion.trim() || "Mar del Plata", lat: nuevoPunto.lat, lng: nuevoPunto.lng, tags: tagsArray.length ? tagsArray : [form.categoria], detalles: form.detalles.trim() || "Acceso reportado por la comunidad." };
    setLugares((prev) => [creado, ...prev]);
    setSeleccionado(creado);
    setForm({ nombre: "", categoria: "Motriz", direccion: "", tags: "", detalles: "" });
    setNuevoPunto(null);
    setModoAgregar(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", width: "100vw", height: "100dvh", background: "#0f172a", color: "#f8fafc", position: "relative" }}>
      <header style={{ padding: "12px 16px", background: "#0f172a", borderBottom: "1px solid #1e293b", zIndex: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "10px" }}>
          <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 700, color: "#f8fafc" }}>Accesibilidad para Todos · MdP</h1>
          <div style={{ display: "flex", gap: "8px" }}>
            <button onClick={irAMiUbicacion} style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #334155", background: "#1e293b", color: "#f8fafc", fontWeight: 600, cursor: "pointer" }}>Cerca mío</button>
            <button onClick={() => { setModoAgregar((v) => !v); setNuevoPunto(null); }} style={{ padding: "8px 12px", borderRadius: "8px", border: "none", background: modoAgregar ? "#dc2626" : "#2563eb", color: "#fff", fontWeight: 600, cursor: "pointer" }}>{modoAgregar ? "Cancelar" : "+ Agregar lugar"}</button>
          </div>
        </div>
        <input type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar rampa, aro magnético, LSA, baño adaptado..." style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #334155", background: "#1e293b", color: "#f8fafc", marginBottom: "10px" }} />
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {CATEGORIAS.map((cat) => (
            <button key={cat} onClick={() => setCategoriaActiva(cat)} style={{ display: "flex", alignItems: "center", gap: "6px", padding: "6px 12px", borderRadius: "999px", border: "none", background: categoriaActiva === cat ? (COLORES[cat] || "#0ea5e9") : "#1e293b", color: "#fff", fontWeight: 600, fontSize: "13px", cursor: "pointer" }}>
              {COLORES[cat] && <span style={{ width: 8, height: 8, borderRadius: "50%", background: categoriaActiva === cat ? "#fff" : COLORES[cat] }} />}
              {cat === "Sensorial" ? "Sensorial / TEA" : cat}
            </button>
          ))}
        </div>
        {modoAgregar && <div style={{ marginTop: "8px", padding: "8px 10px", background: "#1e3a8a", borderRadius: "8px", fontSize: "13px" }}>Tocá en el mapa la ubicación exacta del lugar.</div>}
      </header>

      <div ref={mapContainerRef} style={{ flex: 1, width: "100%", zIndex: 1 }} />

      {seleccionado && (
        <div style={{ position: "fixed", bottom: "16px", left: "50%", transform: "translateX(-50%)", width: "calc(100% - 24px)", maxWidth: "460px", background: "#0f172a", border: "1px solid #334155", borderRadius: "14px", padding: "14px 16px", boxShadow: "0 10px 30px rgba(0,0,0,0.55)", zIndex: 900 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
            <div>
              <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "999px", background: COLORES[seleccionado.categoria] || "#2563eb", color: "#fff", fontSize: "11px", fontWeight: 700, marginBottom: "4px" }}>{seleccionado.categoria}</span>
              <h2 style={{ margin: "2px 0", fontSize: "16px", color: "#f8fafc" }}>{seleccionado.nombre}</h2>
              <p style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "8px" }}>{seleccionado.direccion}</p>
            </div>
            <button onClick={() => setSeleccionado(null)} aria-label="Cerrar" style={{ background: "transparent", border: "none", color: "#94a3b8", fontSize: "18px", cursor: "pointer" }}>✕</button>
          </div>
          {seleccionado.tags && (
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "8px" }}>
              {seleccionado.tags.map((t, i) => (
                <span key={i} style={{ padding: "3px 8px", borderRadius: "6px", background: "#1e293b", color: "#7dd3fc", fontSize: "11px", fontWeight: 600 }}>{t}</span>
              ))}
            </div>
          )}
          <p style={{ fontSize: "13px", color: "#cbd5e1", marginBottom: "10px", lineHeight: 1.4 }}>{seleccionado.detalles}</p>

          {infoRuta?.destinoId === seleccionado.id && (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", borderRadius: "8px", background: "#1e293b", marginBottom: "10px", fontSize: "13px", color: "#38bdf8", fontWeight: 600 }}>
              <span>A pie: {infoRuta.km} km (~{infoRuta.min} min)</span>
              <button onClick={limpiarRuta} style={{ background: "transparent", border: "none", color: "#94a3b8", fontSize: "12px", cursor: "pointer" }}>Quitar ruta</button>
            </div>
          )}

          <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
            <button onClick={() => trazarRutaInterna(seleccionado)} disabled={cargandoRuta} style={{ padding: "8px 12px", borderRadius: "8px", border: "none", background: "#0ea5e9", color: "#0f172a", fontSize: "13px", fontWeight: 700, cursor: "pointer" }}>
              {cargandoRuta ? "Calculando..." : "Cómo llegar en este mapa"}
            </button>
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${seleccionado.lat},${seleccionado.lng}`} target="_blank" rel="noopener noreferrer" style={{ color: "#94a3b8", fontSize: "12px", textDecoration: "underline" }}>
              Abrir en Google Maps
            </a>
          </div>
        </div>
      )}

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
            <input placeholder="Etiquetas (ej: Rampa, Baño adaptado)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} style={{ padding: "9px", borderRadius: "8px", border: "1px solid #334155", background: "#0f172a", color: "#fff" }} />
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
