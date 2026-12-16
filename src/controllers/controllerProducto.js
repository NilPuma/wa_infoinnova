const model = require('../models/modelProducto');

const buscarProductos = async (req, res) => {
    try {
        const texto = String(req.query.q || '').trim().slice(0, 80);
        const desde = Math.max(parseInt(req.query.desde) || 0, 0);

        if (/^\d{8}$/.test(texto)) {
            return res.json(await model.buscarPorCodigo(texto));
        }

        const palabras = texto.split(/\s+/).filter(Boolean)
            .map(p => p.length > 3 ? p.replace(/s$/i, '') : p);

        if (palabras.length === 0) return res.json([]);

        res.json(await model.buscarPorNombre(palabras, desde));
    } catch (error) {
        console.error('Error buscando productos:', error);
        res.status(500).json({ error: 'No se pudo realizar la búsqueda' });
    }
};

module.exports = { buscarProductos };