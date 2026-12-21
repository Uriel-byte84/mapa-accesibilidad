export function LandingSection({ onEnterMap }) {
  return (
    <main
      style={{
        minHeight: "100dvh",
        background: "#0f172a",
        color: "#f8fafc",
        padding: "32px 20px 48px",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div style={{ width: "100%", maxWidth: "760px" }}>
        <header style={{ marginBottom: "28px" }}>
          <span
            style={{
              display: "inline-block",
              padding: "4px 10px",
              borderRadius: "999px",
              background: "#1e293b",
              color: "#7dd3fc",
              fontSize: "12px",
              fontWeight: 700,
              marginBottom: "10px",
            }}
          >
            v1.0 · Mar del Plata
          </span>
          <h1 style={{ margin: "0 0 10px", fontSize: "28px", lineHeight: 1.2 }}>
            Accesibilidad para Todos — Mar del Plata
          </h1>
          <p style={{ margin: 0, color: "#cbd5e1", fontSize: "16px", lineHeight: 1.5 }}>
            Guía orientativa para ubicar espacios accesibles y estimar trayectos
            en Mar del Plata.
          </p>
        </header>

        <section
          aria-labelledby="como-funciona"
          style={{
            background: "#1e293b",
            border: "1px solid #334155",
            borderRadius: "14px",
            padding: "18px 20px",
            marginBottom: "16px",
          }}
        >
          <h2 id="como-funciona" style={{ margin: "0 0 8px", fontSize: "18px" }}>
            Cómo funciona
          </h2>
          <p style={{ margin: 0, color: "#e2e8f0", lineHeight: 1.55 }}>
            Elegís tu punto de partida, filtrás por necesidad de accesibilidad y
            consultás la ficha del lugar con distancia o referencia vial sobre
            Leaflet y OSRM.
          </p>
        </section>

        <section
          aria-labelledby="a-quien-orientado"
          style={{
            background: "#1e293b",
            border: "1px solid #334155",
            borderRadius: "14px",
            padding: "18px 20px",
            marginBottom: "16px",
          }}
        >
          <h2 id="a-quien-orientado" style={{ margin: "0 0 8px", fontSize: "18px" }}>
            A quién está orientado
          </h2>
          <ul style={{ margin: 0, paddingLeft: "20px", color: "#e2e8f0", lineHeight: 1.65 }}>
            <li>Personas con discapacidad motriz o movilidad reducida.</li>
            <li>Personas ciegas o de baja visión.</li>
            <li>Personas sordas o hipoacúsicas.</li>
            <li>Personas neurodivergentes o con baja estimulación sensorial (TEA).</li>
            <li>Acompañantes, familias o referentes que organizan salidas.</li>
          </ul>
        </section>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "16px",
            marginBottom: "24px",
          }}
        >
          <section
            aria-labelledby="input-esperado"
            style={{
              background: "#1e293b",
              border: "1px solid #334155",
              borderRadius: "14px",
              padding: "18px 20px",
            }}
          >
            <h2 id="input-esperado" style={{ margin: "0 0 8px", fontSize: "18px" }}>
              Qué input espera
            </h2>
            <ul style={{ margin: 0, paddingLeft: "20px", color: "#e2e8f0", lineHeight: 1.65 }}>
              <li>Origen: GPS (Cerca mío) o clic manual (Fijar salida).</li>
              <li>Filtro por categoría o búsqueda por texto.</li>
              <li>Modo: A pie, Auto / Taxi / Remís o Colectivo.</li>
              <li>Aporte opcional: + Agregar lugar.</li>
            </ul>
          </section>

          <section
            aria-labelledby="output-ofrecido"
            style={{
              background: "#1e293b",
              border: "1px solid #334155",
              borderRadius: "14px",
              padding: "18px 20px",
            }}
          >
            <h2 id="output-ofrecido" style={{ margin: "0 0 8px", fontSize: "18px" }}>
              Qué output ofrece
            </h2>
            <ul style={{ margin: 0, paddingLeft: "20px", color: "#e2e8f0", lineHeight: 1.65 }}>
              <li>Ficha del lugar, etiquetas y distancia o referencia vial.</li>
              <li>Enlaces de apoyo a Google Maps y líneas de colectivo.</li>
              <li>
                Nota de v1.0: el colectivo es referencia orientativa y los
                lugares nuevos quedan guardados en tu navegador (localStorage).
              </li>
            </ul>
          </section>
        </div>

        <button
          type="button"
          onClick={onEnterMap}
          style={{
            width: "100%",
            padding: "14px 18px",
            borderRadius: "10px",
            border: "none",
            background: "#0ea5e9",
            color: "#0f172a",
            fontSize: "16px",
            fontWeight: 800,
            cursor: "pointer",
          }}
        >
          Abrir el mapa
        </button>
      </div>
    </main>
  );
}
