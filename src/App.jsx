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

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);
  const userMarkerRef = useRef(null);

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
    map.setView([ubicacionUsuario.lat, ubicacionUsuario.lng], 15);
  }, [ubicacionUsuario]);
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

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);
  const userMarkerRef = useRef(null);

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
    map.setView([ubicacionUsuario.lat, ubicacionUsuario.lng], 15);
  }, [ubicacionUsuario]);
