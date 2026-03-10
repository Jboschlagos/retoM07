# 📊 PALASED 2.0 — Plataforma de Análisis Latinoamericano de Estadísticas y Datos

> Reto Módulo 7 — Fullstack JavaScript  
> Stack: **Node.js · Express · PostgreSQL · pg · HTML · CSS · JavaScript · Leaflet.js · Chart.js**

---

## 📋 Descripción

Servicio REST que administra una base de datos de países con información de PIB 2019 y 2020. Incluye filtros avanzados por tendencia económica y umbral de PIB, más un frontend interactivo con mapa mundial, indicadores visuales de tendencia, panel de estadísticas y gráficos comparativos por país.

---

## 🗂️ Estructura del proyecto

```
retom07/
├── src/
│   ├── db.js                  → Pool de conexión con pg
│   └── routes/
│       └── paises.js          → GET (con filtros), POST, DELETE
├── public/
│   ├── index.html             → Frontend principal
│   ├── style.css              → Estilos paleta CEPAL
│   └── app.js                 → Lógica fetch, mapa Leaflet y gráficos Chart.js
├── server.js                  → Punto de entrada del servidor
├── .env                       → Variables de entorno (no incluido en Git)
├── .env.example               → Plantilla de variables de entorno
├── .gitignore
└── package.json
```

---

## ⚙️ Instalación y configuración

### 1. Clonar e instalar dependencias

```bash
git clone <url-del-repo>
cd retom07
npm install
```

### 2. Crear la base de datos en PostgreSQL

```sql
CREATE DATABASE retom07;
```

### 3. Ejecutar el archivo SQL

```sql
\c retom07
\i 'ruta/al/archivo/reto.sql'
```

### 4. Configurar variables de entorno

```bash
cp .env.example .env
```

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=retom07
DB_USER=postgres
DB_PASSWORD=tu_contraseña
PORT=3000
```

### 5. Iniciar el servidor

```bash
npm run dev
```

Abrir en el navegador: `http://localhost:3000`

---

## 🗄️ Tabla

```
paises_pib
──────────────────────
nombre   VARCHAR(200) PK
pib_2019 INTEGER
pib_2020 INTEGER
```

---

## 🔌 Endpoints del API

### GET /paises

Lista completa de países sin filtro.

```
GET http://localhost:3000/paises
```

**Respuesta:**

```json
{
  "ok": true,
  "data": [{ "nombre": "Chile", "pib_2019": 16280, "pib_2020": 15850 }]
}
```

---

### GET /paises?pib=creciendo

Países donde el PIB subió en 2020. Incluye campo `diferencia`.

```
GET http://localhost:3000/paises?pib=creciendo
```

**Respuesta:**

```json
{
  "ok": true,
  "data": [
    {
      "nombre": "Luxemburgo",
      "pib_2019": 115200,
      "pib_2020": 116730,
      "diferencia": 1530
    }
  ]
}
```

---

### GET /paises?pib=decreciendo

Países donde el PIB bajó en 2020. Incluye campo `diferencia`.

```
GET http://localhost:3000/paises?pib=decreciendo
```

---

### GET /paises?pib=50000

Países con PIB 2020 mayor o igual al valor indicado.

```
GET http://localhost:3000/paises?pib=50000
```

---

### POST /paises

Agrega un nuevo país.

```
POST http://localhost:3000/paises
```

**Body JSON:**

```json
{
  "nombre": "Canada",
  "pib_2019": 46280,
  "pib_2020": 43260
}
```

**Respuesta:**

```json
{
  "ok": true,
  "mensaje": "País Canada agregado correctamente"
}
```

---

### DELETE /paises/:nombre

Elimina un país por nombre.

```
DELETE http://localhost:3000/paises/Canada
```

**Respuesta:**

```json
{
  "ok": true,
  "rowCount": 1,
  "mensaje": "País Canada eliminado correctamente"
}
```

---

## 📦 Códigos HTTP utilizados

| Código | Significado                                         |
| ------ | --------------------------------------------------- |
| `200`  | OK                                                  |
| `201`  | Created (POST exitoso)                              |
| `400`  | Bad Request (parámetro inválido o campos faltantes) |
| `404`  | Not Found (país no existe o sin resultados)         |
| `409`  | Conflict (país duplicado)                           |
| `500`  | Internal Server Error                               |

---

## 🖥️ Frontend — PALASED 2.0

### Funcionalidades

**Mapa mundial interactivo**

- Marcadores de colores según tendencia: 🟢 verde si el PIB subió, 🔴 rojo si bajó
- Popup con detalle de PIB al hacer clic en cada marcador
- Zoom animado al país al seleccionar una fila de la tabla

**Panel de estadísticas**

- País con mayor PIB 2020
- País con menor PIB 2020
- Promedio de PIB 2020 de todos los países

**Pestaña Lista**

- Tabla completa con indicadores visuales ▲ / ▼ y diferencia calculada por fila

**Pestaña Filtros**

- Botón `PIB Creciendo` → países donde el PIB subió
- Botón `PIB Decreciendo` → países donde el PIB bajó
- Búsqueda por umbral numérico → países con PIB 2020 ≥ valor ingresado

**Pestaña Agregar**

- Formulario para registrar un nuevo país con PIB 2019 y 2020

**Pestaña Eliminar**

- Formulario para eliminar un país por nombre

**Gráfico comparativo**

- Al hacer clic en cualquier fila → modal con gráfico de barras PIB 2019 vs 2020
- Barra verde si el PIB subió, roja si bajó
- Indicador de diferencia en USD

---

## 🧰 Tecnologías

| Tecnología      | Uso                                   |
| --------------- | ------------------------------------- |
| Node.js         | Entorno de ejecución del servidor     |
| Express         | Framework web y rutas REST            |
| PostgreSQL      | Base de datos relacional              |
| pg              | Cliente PostgreSQL para Node.js       |
| dotenv          | Variables de entorno                  |
| nodemon         | Reinicio automático en desarrollo     |
| Leaflet.js      | Mapa mundial interactivo (CDN)        |
| Chart.js        | Gráficos de barras comparativos (CDN) |
| HTML / CSS / JS | Interfaz de usuario                   |

---

## 👤 Autor

**Jorge Bosch** — Aprendiz Fullstack JavaScript  
Módulo 7 — Reto Final · PALASED 2.0
