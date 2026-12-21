export async function pedirRutaOSRM(origen, destino, modo = "foot") {
  const perfil = modo === "driving" ? "driving" : "foot";
  const url = `https://router.project-osrm.org/route/v1/${perfil}/${origen.lng},${origen.lat};${destino.lng},${destino.lat}?overview=full&geometries=geojson`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("HTTP OSRM");
  const data = await res.json();
  if (!data.routes?.length) throw new Error("Sin ruta");
  const ruta = data.routes[0];
  return {
    geometry: ruta.geometry,
    km: (ruta.distance / 1000).toFixed(1),
    min: Math.max(1, Math.round(ruta.duration / 60)),
  };
}
