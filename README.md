# Accesibilidad para Todos - Mar del Plata

Aplicacion web interactiva (SPA) para localizar, filtrar y reportar espacios con accesibilidad universal en Mar del Plata, apta para PC y celular con GPS.

## Areas cubiertas
- Auditiva: aro magnetico, atencion en LSA, pantallas visuales y gestion sin llamadas.
- Motriz: ingresos a nivel, rampas, banos adaptados y sillas anfibias.
- Visual: senaletica accesible, guias podotactiles y perro guia.
- Sensorial / TEA: baja estimulacion, horarios silenciosos y senaletica clara.

## Funcionalidades
- Mapa interactivo con Leaflet y OpenStreetMap.
- Filtros por area y buscador en tiempo real.
- Geolocalizacion GPS (Cerca mio).
- Carga colaborativa de puntos con persistencia en localStorage.
- Ruta externa hacia Google Maps.

## Arquitectura (flujo)
Usuario -> React + Filtros -> Estado/localStorage -> Leaflet/OSM
Usuario -> GPS -> Leaflet/OSM
Usuario -> Como llegar -> Google Maps

## Instalacion
git clone https://github.com/Uriel-byte84/mapa-accesibilidad.git
cd mapa-accesibilidad
npm install
npm run dev
