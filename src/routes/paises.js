const express = require("express");
const router = express.Router();
const pool = require("../db");

// ─────────────────────────────────────────
// GET /paises
// GET /paises?pib=creciendo
// GET /paises?pib=decreciendo
// GET /paises?pib=50000
// ─────────────────────────────────────────
router.get("/", async (req, res) => {
    const { pib } = req.query;

    try {
        let query;

        if (!pib) {
            // Sin parámetro → lista completa
            query = {
                text: "SELECT nombre, pib_2019, pib_2020 FROM paises_pib ORDER BY nombre",
                values: [],
            };

        } else if (pib === "creciendo") {
            // PIB subió: pib_2020 > pib_2019
            query = {
                text: `SELECT nombre, pib_2019, pib_2020,
               (pib_2020 - pib_2019) AS diferencia
               FROM paises_pib
               WHERE pib_2020 > pib_2019
               ORDER BY diferencia DESC`,
                values: [],
            };

        } else if (pib === "decreciendo") {
            // PIB bajó: pib_2020 < pib_2019
            query = {
                text: `SELECT nombre, pib_2019, pib_2020,
               (pib_2020 - pib_2019) AS diferencia
               FROM paises_pib
               WHERE pib_2020 < pib_2019
               ORDER BY diferencia ASC`,
                values: [],
            };

        } else if (!isNaN(pib)) {
            // pib >= valor numérico
            query = {
                text: `SELECT nombre, pib_2019, pib_2020
               FROM paises_pib
               WHERE pib_2020 >= $1
               ORDER BY pib_2020 DESC`,
                values: [Number(pib)],
            };

        } else {
            return res.status(400).json({
                ok: false,
                mensaje: "Parámetro pib inválido. Use: creciendo, decreciendo o un número.",
            });
        }

        const { rows } = await pool.query(query);

        if (rows.length === 0) {
            return res.status(404).json({
                ok: false,
                mensaje: "No se encontraron países con ese criterio.",
            });
        }

        res.status(200).json({ ok: true, data: rows });

    } catch (error) {
        console.error("Error en GET /paises:", error.message);
        res.status(500).json({ ok: false, mensaje: "Error interno del servidor" });
    }
});

// ─────────────────────────────────────────
// POST /paises
// ─────────────────────────────────────────
router.post("/", async (req, res) => {
    const { nombre, pib_2019, pib_2020 } = req.body;

    if (!nombre || !pib_2019 || !pib_2020) {
        return res.status(400).json({
            ok: false,
            mensaje: "Todos los campos son obligatorios: nombre, pib_2019, pib_2020",
        });
    }

    try {
        const { rows } = await pool.query({
            text: "INSERT INTO paises_pib (nombre, pib_2019, pib_2020) VALUES ($1, $2, $3) RETURNING *",
            values: [nombre, Number(pib_2019), Number(pib_2020)],
        });

        res.status(201).json({
            ok: true,
            data: rows[0],
            mensaje: `País ${nombre} agregado correctamente`,
        });

    } catch (error) {
        console.error("Error en POST /paises:", error.message);

        if (error.code === "23505") {
            return res.status(409).json({
                ok: false,
                mensaje: `El país ${nombre} ya existe`,
            });
        }

        res.status(500).json({ ok: false, mensaje: "Error interno del servidor" });
    }
});

// ─────────────────────────────────────────
// DELETE /paises/:nombre
// ─────────────────────────────────────────
router.delete("/:nombre", async (req, res) => {
    const { nombre } = req.params;

    try {
        const { rowCount } = await pool.query({
            text: "DELETE FROM paises_pib WHERE nombre = $1",
            values: [nombre],
        });

        if (rowCount === 0) {
            return res.status(404).json({
                ok: false,
                mensaje: `País ${nombre} no encontrado`,
            });
        }

        res.status(200).json({
            ok: true,
            rowCount,
            mensaje: `País ${nombre} eliminado correctamente`,
        });

    } catch (error) {
        console.error("Error en DELETE /paises:", error.message);
        res.status(500).json({ ok: false, mensaje: "Error interno del servidor" });
    }
});

module.exports = router;