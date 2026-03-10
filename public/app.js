/* ══════════════════════════════════════════════
   PALASED 2.0 — Lógica Frontend
   ══════════════════════════════════════════════ */

// Coordenadas de los países
const COORDS = {
    "Luxemburgo": [49.8153, 6.1296],
    "Suiza": [46.8182, 8.2275],
    "Noruega": [60.4720, 8.4689],
    "Estados Unidos": [37.0902, -95.7129],
    "Holanda": [52.1326, 5.2913],
    "Finlandia": [61.9241, 25.7482],
    "Alemania": [51.1657, 10.4515],
    "Japon": [36.2048, 138.2529],
    "España": [40.4637, -3.7492],
    "Chile": [-35.675, -71.5430],
    "Mexico": [23.6345, -102.5528],
    "Brasil": [-14.235, -51.9253],
    "Argentina": [-38.416, -63.6167],
    "Canada": [56.1304, -106.3468],
    "Australia": [-25.274, 133.775],
    "Francia": [46.2276, 2.2137],
    "Reino Unido": [55.3781, -3.4360],
    "Italia": [41.8719, 12.5674],
    "Corea del Sur": [35.9078, 127.7669],
    "Nueva Zelanda": [-40.900, 174.8860],
    "Portugal": [39.3999, -8.2245],
    "Polonia": [51.9194, 19.1451],
    "Grecia": [39.0742, 21.8243],
    "Colombia": [4.5709, -74.2973],
    "Peru": [-9.1900, -75.0152],
    "Venezuela": [6.4238, -66.5897],
    "China": [35.8617, 104.1954],
    "India": [20.5937, 78.9629],
};

let markers = {};
let mapa;
let todosLosPaises = [];

// ═══════════════════════════════════════
// INICIALIZAR MAPA
// ═══════════════════════════════════════
function initMapa() {
    mapa = L.map("map", { center: [20, 0], zoom: 2, zoomControl: false, attributionControl: false });
    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", { maxZoom: 18 }).addTo(mapa);
    L.control.zoom({ position: "bottomright" }).addTo(mapa);
    L.control.attribution({ position: "bottomleft", prefix: "© CartoDB · PALASED 2.0" }).addTo(mapa);
}

// ═══════════════════════════════════════
// CREAR ICONO SEGÚN TENDENCIA
// ═══════════════════════════════════════
function crearIcono(tendencia) {
    return L.divIcon({
        className: "",
        html: `<div class="marker-pin ${tendencia}"></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
    });
}

// ═══════════════════════════════════════
// CALCULAR TENDENCIA
// ═══════════════════════════════════════
function getTendencia(p) {
    if (p.pib_2020 > p.pib_2019) return "up";
    if (p.pib_2020 < p.pib_2019) return "down";
    return "neutral";
}

// ═══════════════════════════════════════
// ACTUALIZAR MARCADORES EN EL MAPA
// ═══════════════════════════════════════
function actualizarMarcadores(paises) {
    Object.values(markers).forEach(m => mapa.removeLayer(m));
    markers = {};

    paises.forEach(p => {
        const coords = COORDS[p.nombre];
        if (!coords) return;

        const tendencia = getTendencia(p);
        const diff = p.pib_2020 - p.pib_2019;
        const diffStr = diff > 0 ? `+${diff.toLocaleString("es-CL")}` : diff.toLocaleString("es-CL");
        const diffClass = diff > 0 ? "up" : diff < 0 ? "down" : "";

        const popup = `
      <div class="popup-content">
        <h4>${p.nombre}</h4>
        <div class="popup-row"><span>PIB 2019</span><span>USD ${Number(p.pib_2019).toLocaleString("es-CL")}</span></div>
        <div class="popup-row"><span>PIB 2020</span><span>USD ${Number(p.pib_2020).toLocaleString("es-CL")}</span></div>
        ${p.diferencia !== undefined
                ? `<div class="popup-row"><span>Diferencia</span><span class="popup-diff ${diffClass}">${diffStr}</span></div>`
                : `<div class="popup-row"><span>Diferencia</span><span class="popup-diff ${diffClass}">${diffStr}</span></div>`
            }
      </div>`;

        const marker = L.marker(coords, { icon: crearIcono(tendencia) }).addTo(mapa);
        marker.bindPopup(popup, { maxWidth: 220 });
        markers[p.nombre] = marker;
    });
}

// ═══════════════════════════════════════
// RENDERIZAR TABLA
// ═══════════════════════════════════════
function renderTabla(paises, contenedor, mostrarDiff = false) {
    const tbody = document.getElementById(contenedor);
    tbody.innerHTML = "";

    paises.forEach((p, i) => {
        const tendencia = getTendencia(p);
        const diff = p.diferencia !== undefined ? p.diferencia : (p.pib_2020 - p.pib_2019);
        const diffStr = diff > 0 ? `+${diff.toLocaleString("es-CL")}` : diff.toLocaleString("es-CL");
        const icono = tendencia === "up" ? "▲" : tendencia === "down" ? "▼" : "—";

        const tr = document.createElement("tr");
        tr.style.animationDelay = `${i * 40}ms`;
        tr.innerHTML = `
      <td>${p.nombre}</td>
      <td>${Number(p.pib_2019).toLocaleString("es-CL")}</td>
      <td>${Number(p.pib_2020).toLocaleString("es-CL")}</td>
      <td><span class="tendencia ${tendencia}">${icono} ${diffStr}</span></td>`;

        tr.addEventListener("click", () => {
            const m = markers[p.nombre];
            if (m) { mapa.setView(m.getLatLng(), 4, { animate: true }); m.openPopup(); }
            abrirGrafico(p);
        });

        tbody.appendChild(tr);
    });
}

// ═══════════════════════════════════════
// ACTUALIZAR STATS
// ═══════════════════════════════════════
function actualizarStats(paises) {
    if (!paises.length) return;

    const ordenados = [...paises].sort((a, b) => b.pib_2020 - a.pib_2020);
    const mayor = ordenados[0];
    const menor = ordenados[ordenados.length - 1];
    const promedio = Math.round(paises.reduce((s, p) => s + p.pib_2020, 0) / paises.length);

    document.getElementById("stat-mayor").textContent = `${mayor.nombre} (${Number(mayor.pib_2020).toLocaleString("es-CL")})`;
    document.getElementById("stat-menor").textContent = `${menor.nombre} (${Number(menor.pib_2020).toLocaleString("es-CL")})`;
    document.getElementById("stat-promedio").textContent = `USD ${promedio.toLocaleString("es-CL")}`;
}

// ═══════════════════════════════════════
// CARGAR LISTA COMPLETA
// ═══════════════════════════════════════
async function cargarPaises() {
    const loading = document.getElementById("loading");
    const tabla = document.getElementById("tabla");

    loading.style.display = "flex";
    tabla.style.display = "none";

    try {
        const res = await fetch("/paises");
        const json = await res.json();

        if (!json.ok) throw new Error(json.mensaje);

        todosLosPaises = json.data;

        renderTabla(todosLosPaises, "tabla-body");
        actualizarMarcadores(todosLosPaises);
        actualizarStats(todosLosPaises);

        loading.style.display = "none";
        tabla.style.display = "table";

        setStatus(true);

    } catch (err) {
        loading.innerHTML = `<span style="color:var(--red);font-size:12px">⚠ ${err.message}</span>`;
        setStatus(false);
    }
}

// ═══════════════════════════════════════
// FILTROS
// ═══════════════════════════════════════
async function aplicarFiltro(valor) {
    const resultadoEl = document.getElementById("filtro-resultado");
    resultadoEl.innerHTML = `<div class="loading"><div class="spinner"></div><span>Filtrando...</span></div>`;

    try {
        const res = await fetch(`/paises?pib=${valor}`);
        const json = await res.json();

        if (!json.ok) throw new Error(json.mensaje);

        const paises = json.data;

        // Actualizar mapa con los resultados
        actualizarMarcadores(paises);

        // Mostrar tabla de resultados en el panel
        resultadoEl.innerHTML = `
      <p style="font-size:11px;color:var(--text-muted);margin-bottom:8px">
        ${paises.length} país(es) encontrado(s)
      </p>
      <table class="tabla tabla-filtro">
        <thead>
          <tr><th>País</th><th>PIB 2019</th><th>PIB 2020</th><th>Diferencia</th></tr>
        </thead>
        <tbody id="tabla-filtro-body"></tbody>
      </table>`;

        renderTabla(paises, "tabla-filtro-body", true);

    } catch (err) {
        resultadoEl.innerHTML = `<div class="msg error">⚠ ${err.message}</div>`;
    }
}

// ═══════════════════════════════════════
// AGREGAR PAÍS
// ═══════════════════════════════════════
async function agregarPais() {
    const nombre = document.getElementById("add-nombre").value.trim();
    const pib2019 = document.getElementById("add-pib2019").value;
    const pib2020 = document.getElementById("add-pib2020").value;
    const msgEl = document.getElementById("msg-agregar");

    msgEl.className = "msg";
    msgEl.textContent = "";

    if (!nombre || !pib2019 || !pib2020) {
        mostrarMsg(msgEl, "error", "⚠ Todos los campos son obligatorios.");
        return;
    }

    try {
        const res = await fetch("/paises", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nombre, pib_2019: Number(pib2019), pib_2020: Number(pib2020) }),
        });
        const json = await res.json();

        if (!json.ok) throw new Error(json.mensaje);

        mostrarMsg(msgEl, "success", `✓ ${json.mensaje}`);

        ["add-nombre", "add-pib2019", "add-pib2020"].forEach(id => {
            document.getElementById(id).value = "";
        });

        cargarPaises();

    } catch (err) {
        mostrarMsg(msgEl, "error", `⚠ ${err.message}`);
    }
}

// ═══════════════════════════════════════
// ELIMINAR PAÍS
// ═══════════════════════════════════════
async function eliminarPais() {
    const nombre = document.getElementById("del-nombre").value.trim();
    const msgEl = document.getElementById("msg-eliminar");

    msgEl.className = "msg";
    msgEl.textContent = "";

    if (!nombre) {
        mostrarMsg(msgEl, "error", "⚠ Ingresa el nombre del país.");
        return;
    }

    try {
        const res = await fetch(`/paises/${encodeURIComponent(nombre)}`, { method: "DELETE" });
        const json = await res.json();

        if (!json.ok) throw new Error(json.mensaje);

        mostrarMsg(msgEl, "success", `✓ ${json.mensaje}`);

        if (markers[nombre]) { mapa.removeLayer(markers[nombre]); delete markers[nombre]; }
        document.getElementById("del-nombre").value = "";
        cargarPaises();

    } catch (err) {
        mostrarMsg(msgEl, "error", `⚠ ${err.message}`);
    }
}

// ═══════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════
function mostrarMsg(el, tipo, texto) {
    el.className = `msg ${tipo}`;
    el.textContent = texto;
}

function setStatus(online) {
    document.getElementById("statusDot").className = `status-dot ${online ? "online" : ""}`;
    document.getElementById("statusText").textContent = online ? "Conectado" : "Sin conexión";
}

// ═══════════════════════════════════════
// EVENT LISTENERS
// ═══════════════════════════════════════

// Tabs
document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
        document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
        document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));
        tab.classList.add("active");
        document.getElementById(`tab-${tab.dataset.tab}`).classList.add("active");
    });
});

// Botones de filtro
document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        document.getElementById("filtro-valor").value = "";
        aplicarFiltro(btn.dataset.filtro);
    });
});

// Filtro por valor numérico
document.getElementById("btn-filtro-valor").addEventListener("click", () => {
    const valor = document.getElementById("filtro-valor").value.trim();
    if (!valor || isNaN(valor)) {
        document.getElementById("filtro-resultado").innerHTML =
            `<div class="msg error">⚠ Ingresa un valor numérico válido.</div>`;
        return;
    }
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    aplicarFiltro(valor);
});

// Formularios
document.getElementById("btn-agregar").addEventListener("click", agregarPais);
document.getElementById("btn-eliminar").addEventListener("click", eliminarPais);

// ═══════════════════════════════════════
// MODAL CON GRÁFICO
// ═══════════════════════════════════════
let chartInstance = null;

function abrirGrafico(pais) {
    const overlay = document.getElementById("modal-overlay");
    const titulo = document.getElementById("modal-titulo");
    const diffEl = document.getElementById("modal-diff");
    const ctx = document.getElementById("grafico-pib").getContext("2d");

    titulo.textContent = pais.nombre;

    const diff = pais.pib_2020 - pais.pib_2019;
    const diffStr = diff > 0 ? `▲ +${diff.toLocaleString("es-CL")} USD` : `▼ ${diff.toLocaleString("es-CL")} USD`;
    const diffColor = diff > 0 ? "#4cdd8e" : "#f08080";

    diffEl.innerHTML = `<span style="color:${diffColor};font-weight:700">${diffStr}</span> respecto a 2019`;

    // Destruir gráfico anterior si existe
    if (chartInstance) { chartInstance.destroy(); }

    chartInstance = new Chart(ctx, {
        type: "bar",
        data: {
            labels: ["PIB 2019", "PIB 2020"],
            datasets: [{
                label: "USD per cápita",
                data: [pais.pib_2019, pais.pib_2020],
                backgroundColor: [
                    "rgba(0, 197, 255, 0.3)",
                    diff >= 0 ? "rgba(0, 166, 81, 0.4)" : "rgba(224, 60, 60, 0.4)"
                ],
                borderColor: [
                    "#00c5ff",
                    diff >= 0 ? "#00a651" : "#e03c3c"
                ],
                borderWidth: 2,
                borderRadius: 4,
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: ctx => ` USD ${ctx.raw.toLocaleString("es-CL")}`
                    }
                }
            },
            scales: {
                x: {
                    ticks: { color: "#7ba5c4", font: { family: "Barlow Condensed", size: 13 } },
                    grid: { color: "rgba(0,197,255,0.08)" }
                },
                y: {
                    ticks: {
                        color: "#7ba5c4",
                        font: { family: "Barlow Condensed", size: 11 },
                        callback: val => `${val.toLocaleString("es-CL")}`
                    },
                    grid: { color: "rgba(0,197,255,0.08)" }
                }
            }
        }
    });

    overlay.classList.add("active");
}

function cerrarGrafico() {
    document.getElementById("modal-overlay").classList.remove("active");
}

// Cerrar modal
document.getElementById("modal-close").addEventListener("click", cerrarGrafico);
document.getElementById("modal-overlay").addEventListener("click", (e) => {
    if (e.target === e.currentTarget) cerrarGrafico();
});

// ═══════════════════════════════════════
// ARRANCAR
// ═══════════════════════════════════════
initMapa();
cargarPaises();