export function LandingSection({ onEnterMap }) {
  const audiencia = [
    "Personas con discapacidad motriz o movilidad reducida.",
    "Personas ciegas o de baja visión.",
    "Personas sordas o hipoacúsicas.",
    "Personas neurodivergentes o con baja estimulación sensorial (TEA).",
    "Acompañantes, familias o referentes que organizan salidas.",
  ];

  const inputs = [
    "Origen: GPS (Cerca mío) o clic manual (Fijar salida).",
    "Filtro por categoría o búsqueda por texto.",
    "Modo: A pie, Auto / Taxi / Remís o Colectivo.",
    "Aporte opcional: + Agregar lugar.",
  ];

  const outputs = [
    "Ficha del lugar, etiquetas y distancia o referencia vial.",
    "Enlaces de apoyo a Google Maps y líneas de colectivo.",
    "Nota v1.0: colectivo orientativo; aportes guardados en localStorage.",
  ];

  const cardStyle = {
    background: "rgba(24, 24, 27, 0.72)",
    border: "1px solid rgba(255, 255, 255, 0.09)",
    borderRadius: "16px",
    padding: "20px",
    backdropFilter: "blur(8px)",
  };

  return (
    <main
      style={{
        position: "relative",
        minHeight: "100dvh",
        overflowY: "auto",
        WebkitOverflowScrolling: "touch",
        background:
          "radial-gradient(900px 420px at 50% -8%, rgba(14, 165, 233, 0.16), transparent 65%), #09090b",
        color: "#f4f4f5",
        padding: "36px 18px 64px",
      }}
    >
      <div
        className="lp-enter"
        style={{ width: "100%", maxWidth: "820px", margin: "0 auto" }}
      >
        <header style={{ marginBottom: "28px" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "5px 12px",
              borderRadius: "999px",
              border: "1px solid rgba(56, 189, 248, 0.28)",
              background: "rgba(14, 165, 233, 0.1)",
              color: "#7dd3fc",
              fontSize: "12px",
              fontWeight: 600,
              letterSpacing: "0.02em",
              marginBottom: "14px",
            }}
          >
            <span>v1.0</span>
            <span style={{ opacity: 0.5 }}>·</span>
            <span>Mar del Plata · Leaflet + OSRM</span>
          </div>

          <h1
            style={{
              margin: "0 0 12px",
              fontSize: "clamp(2rem, 6vw, 3rem)",
              lineHeight: 1.06,
              letterSpacing: "-0.03em",
              fontWeight: 700,
            }}
          >
            Accesibilidad para Todos
          </h1>

          <p
            style={{
              margin: "0 0 20px",
              color: "#a1a1aa",
              fontSize: "clamp(1rem, 2.5vw, 1.125rem)",
              lineHeight: 1.6,
              maxWidth: "62ch",
            }}
          >
            Mapa y guía orientativa para ubicar espacios accesibles y estimar
            trayectos en Mar del Plata, con respaldo manual cuando no hay GPS.
          </p>

          <div
            aria-label="Flujo del producto"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "10px",
            }}
          >
            {[
              ["01 · Input", "GPS, salida manual, categoría y modo"],
              ["02 · Motor", "Leaflet + OSRM sobre MdP"],
              ["03 · Output", "Ficha, distancia, Maps y colectivo"],
            ].map(([step, desc]) => (
              <div
                key={step}
                style={{
                  padding: "12px 14px",
                  borderRadius: "12px",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  background: "rgba(255, 255, 255, 0.02)",
                }}
              >
                <div style={{ fontSize: "12px", color: "#38bdf8", fontWeight: 700 }}>
                  {step}
                </div>
                <div style={{ fontSize: "13px", color: "#d4d4d8", marginTop: "3px" }}>
                  {desc}
                </div>
              </div>
            ))}
          </div>
        </header>

        <section
          aria-labelledby="como-funciona"
          className="lp-card"
          style={{ ...cardStyle, marginBottom: "14px", animationDelay: "60ms" }}
        >
          <h2
            id="como-funciona"
            style={{ fontSize: "18px", letterSpacing: "-0.02em", marginBottom: "8px" }}
          >
            Cómo funciona
          </h2>
          <p style={{ color: "#d4d4d8", lineHeight: 1.6, fontSize: "15px" }}>
            Elegís tu punto de partida, filtrás por necesidad de accesibilidad y
            consultás la ficha del lugar con distancia o referencia vial sobre
            Leaflet y OSRM.
          </p>
        </section>

        <section
          aria-labelledby="a-quien-orientado"
          className="lp-card"
          style={{ ...cardStyle, marginBottom: "14px", animationDelay: "110ms" }}
        >
          <h2
            id="a-quien-orientado"
            style={{ fontSize: "18px", letterSpacing: "-0.02em", marginBottom: "10px" }}
          >
            A quién está orientado
          </h2>
          <ul
            style={{
              listStyle: "none",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: "8px 16px",
              color: "#d4d4d8",
              fontSize: "14.5px",
              lineHeight: 1.5,
            }}
          >
            {audiencia.map((item) => (
              <li key={item} style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                <span style={{ color: "#38bdf8", fontWeight: 700 }}>—</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "14px",
            marginBottom: "24px",
          }}
        >
          <section aria-labelledby="input-esperado" className="lp-card" style={cardStyle}>
            <h2
              id="input-esperado"
              style={{ fontSize: "18px", letterSpacing: "-0.02em", marginBottom: "10px" }}
            >
              Qué input espera
            </h2>
            <ul style={{ listStyle: "none", display: "grid", gap: "8px", color: "#d4d4d8", fontSize: "14.5px", lineHeight: 1.5 }}>
              {inputs.map((item) => (
                <li key={item} style={{ display: "flex", gap: "8px" }}>
                  <span style={{ color: "#38bdf8", fontWeight: 700 }}>•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="output-ofrecido" className="lp-card" style={cardStyle}>
            <h2
              id="output-ofrecido"
              style={{ fontSize: "18px", letterSpacing: "-0.02em", marginBottom: "10px" }}
            >
              Qué output ofrece
            </h2>
            <ul style={{ listStyle: "none", display: "grid", gap: "8px", color: "#d4d4d8", fontSize: "14.5px", lineHeight: 1.5 }}>
              {outputs.map((item) => (
                <li key={item} style={{ display: "flex", gap: "8px" }}>
                  <span style={{ color: "#10b981", fontWeight: 700 }}>•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <button
          type="button"
          onClick={onEnterMap}
          className="lp-cta"
          style={{
            width: "100%",
            padding: "15px 20px",
            borderRadius: "12px",
            border: "1px solid rgba(255, 255, 255, 0.14)",
            background: "#0ea5e9",
            color: "#09090b",
            fontSize: "16px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Abrir el mapa interactivo
        </button>
      </div>
    </main>
  );
}
