const express = require('express');
const router =  express.Router();

/* Para archivos */
const multer = require('multer');
const path = require('path');
const fs = require('fs');

//Controllers
const controladorAuth = require('../controllers/controllerAuth');
const controladorPersona = require('../controllers/controllerPersona');
const controladorCertificados =  require('../controllers/controllerCertificado');
const controladorProducto = require('../controllers/controllerProducto');

//Middlewares
const {verificarToken,verificarVista} = require('../middleware/authMiddleware');

const carpetaCertificados = path.join(__dirname, '../../public/uploads/certificados');

if (!fs.existsSync(carpetaCertificados)) {

    fs.mkdirSync(
        carpetaCertificados,{
            recursive: true
        }
    );

}

//Configuramos multer 
const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        cb(null,carpetaCertificados);
    },


    filename: (req, file, cb) => {

        const extension = path.extname(file.originalname);
        const nombre = `certificado_${Date.now()}${extension}`;
        cb(null, nombre);
    }

});
const upload = multer({storage: storage, 
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf') {
            cb(null, true);

        } else {

            cb(new Error('Solo se permiten archivos PDF'));
        }
    },

    limits: {
        fileSize: 10 * 1024 * 1024
    }
});
/* RUTAS DE APIS Y VISTAS INDEX */
// vistas de reenderizado
router.get('/', (req, res) =>{
    res.render('index');
});
router.get('/login', (req, res) => {
    res.render('login');
});
router.get('/admin',verificarVista, (req, res) => {
    res.render('administrador');
});
router.get('/cliente', (req, res) => {
    res.render('cliente');
});
router.get('/herramientas',(req, res)=>{
    res.render('herramientas');
})
const herramientasValidas = ['comprobantes', 'consultaRUC', 'calculadoraIGV', 'tipo_cambio', 'detracciones'];

router.get('/herramientas/:nombre', (req, res, next) => {
    if (!herramientasValidas.includes(req.params.nombre)) return next();
    res.render('herramientas/' + req.params.nombre);
});

// Consulta de RUC/DNI a Decolecta (se hace desde el servidor)
router.get('/api/consulta-documento', async (req, res) => {
    const numero = req.query.numero || "";
    let url;

    if (numero.length === 11) {
        url = `https://api.decolecta.com/v1/sunat/ruc?numero=${numero}`;
    } else if (numero.length === 8) {
        url = `https://api.decolecta.com/v1/reniec/dni?numero=${numero}`;
    } else {
        return res.status(400).json({ error: "Documento inválido" });
    }

    try {
        const r = await fetch(url, {
            headers: {
                Authorization: `Bearer ${process.env.DECOLECTA_TOKEN}`,
                "Content-Type": "application/json",
            },
        });
        const d = await r.json();
        if (!r.ok) return res.status(r.status).json(d);

        if (numero.length === 8) {
            return res.json({ nombre: d.full_name, numeroDocumento: d.document_number });
        }
        return res.json({
            nombre: d.razon_social,
            numeroDocumento: d.numero_documento,
            estado: d.estado,
            condicion: d.condicion,
            zonaCodigo: d.zona_codigo,
            ubigeo: d.ubigeo,
            direccion: d.direccion,
            distrito: d.distrito,
            provincia: d.provincia,
            departamento: d.departamento,
        });
    } catch (e) {
        res.status(500).json({ error: "Error al consultar el servicio" });
    }
});

// end point backend
router.post('/api/login', controladorAuth.login);
router.post('/api/logout', controladorAuth.logout);
router.get('/api/listarPersonas',verificarToken, controladorPersona.listarPersonas);
router.get('/api/listarUsuarios',verificarToken, controladorPersona.listarUsuarios);
router.post('/api/registrarPersona', controladorPersona.registrarPersona);
router.put('/api/editarPersona/:idPersona', controladorPersona.actualizarPersona);
router.delete('/api/eliminarPersona/:idPersona', controladorPersona.eliminarPersona);

router.get('/api/consultarCertificado/:codigo', controladorCertificados.cosultarCertificadoPorCodigo);
router.get('/api/certificadosPersona/:idPersona',controladorCertificados.listarCertificadosPorPersona);
router.post('/api/registrarCertificado', upload.single('archivo'), controladorCertificados.registrarCertificado);
router.delete('/api/Eliminarcertificado/:id',controladorCertificados.eliminarCertificado);
router.get('/api/productos-sunat', controladorProducto.buscarProductos);


module.exports = router;