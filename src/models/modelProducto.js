const poolDB = require('../config_db/config_mysql');

const base = `
    FROM sunat_producto p
    JOIN sunat_clase c    ON c.id_clase = p.id_clase
    JOIN sunat_familia f  ON f.id_familia = c.id_familia
    JOIN sunat_segmento s ON s.id_segmento = f.id_segmento`;

const columnas = `p.id_producto AS codigo, p.producto, c.clase, f.familia, s.segmento`;

const buscarPorCodigo = async (codigo) => {
    const [rows] = await poolDB.query(
        `SELECT ${columnas} ${base} WHERE p.id_producto = ?`, [codigo]);
    return rows;
};

const buscarPorNombre = async (palabras, desde) => {
    const valores = palabras.map(p => `%${p}%`);
    const enDescripcion = palabras.map(() => `CONCAT_WS(' ', p.producto, c.clase, f.familia, s.segmento) LIKE ?`).join(' AND ');
    const enNombre = palabras.map(() => `p.producto LIKE ?`).join(' AND ');

    const [rows] = await poolDB.query(
        `SELECT ${columnas} ${base}
         WHERE ${enDescripcion}
         ORDER BY (${enNombre}) DESC, p.producto, p.id_producto
         LIMIT 21 OFFSET ?`,
        [...valores, ...valores, desde]);
    return rows;
};

module.exports = { buscarPorCodigo, buscarPorNombre };