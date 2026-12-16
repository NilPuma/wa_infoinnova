/**********************/
/* CALCULAR DETRACCIONES */
/**********************/
function borrarDatosD() {
  let _txtdetraccion = document.querySelector("#txt_monto_detraccion"); //obtener id de campo monto de detraccion
  let _txtimporte = document.querySelector("#txt_monto"); //obtener id de campo importe

  _txtdetraccion.value = ""; //pasamos el valor de vacio al campo detraccion
  _txtimporte.value = ""; //pasamos el valor de vacio al campo importe
}
function calcularDetraccion(opcion) {
  let _porcentaje = parseInt(document.querySelector("#slt_porcentaje").value); //obtener valor porcentaje convertido a entero
  let _importe = document.querySelector("#txt_monto").value; //obtener valor de monto
  let _txtdetraccion = document.querySelector("#txt_monto_detraccion"); //obtener id de campo monto de detraccion
  let _detraccion = document.querySelector("#txt_monto_detraccion").value; //obtener valor de campo detraccion
  let _txtimporte = document.querySelector("#txt_monto"); //obtener id de campo importe

  if (opcion == 1) {
    let _detraccion = _importe * (_porcentaje / 100); // calcular monto detraido en base a formula: monto detraido = monto * porcentaje de servicio o bien
    _txtdetraccion.value = _detraccion.toFixed(2); //enviar monto calculado al campo detraccion
  } else {
    let _importe = (_detraccion * 100) / _porcentaje; // calcular importe total en base a formula: (detraccion * 100)/(porcentaje *100)
    _txtimporte.value = _importe.toFixed(2); //enviar monto calculado al campo importe
  }
}

/***************************/
/* CALCULAR TIPO DE CAMBIO */
/***************************/
// URL de la API (reemplaza YOUR-API-KEY con tu clave real)
const url = "https://v6.exchangerate-api.com/v6/b9ead039d02288cfdd651985/latest/USD";

// Elementos del DOM
const resumen = document.getElementById("resumen");
const resultDiv = document.getElementById("result");
const form = document.getElementById("conversion-form");

// Variables para las tasas de cambio
let ratePenToUsd = 0;
let rateUsdToPen = 0;

// Realizar la solicitud a la API
fetch(url)
  .then(response => {
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    return response.json();
  })
  .then(data => {
    // Guardar las tasas de cambio
    ratePenToUsd = 1 / data.conversion_rates["PEN"]; // PEN a USD
    rateUsdToPen = data.conversion_rates["PEN"];     // USD a PEN

    // Mostrar las tasas en el HTML
    resumen.innerHTML = `
      <p>Tasa de cambio SOLES a DOLAR:&nbsp<strong>${ratePenToUsd.toFixed(2)}</strong>&nbsp &nbsp</p>
      <p>Tasa de cambio DOLAR a SOLES:&nbsp<strong>${rateUsdToPen.toFixed(2)}</strong></p>
    `;
  })
  .catch(error => {
    console.error("Error:", error);
    resumen.innerHTML = `<p>Error al obtener los datos: ${error.message}</p>`;
  });

// Manejar el formulario para la conversión
form.addEventListener("submit", event => {
  event.preventDefault();

  // Obtener los valores del formulario
  const amount = parseFloat(document.getElementById("amount").value);
  const direction = document.getElementById("direction").value;

  // Realizar la conversión
  let result = 0;
  if (direction === "pen-to-usd") {
    result = amount * ratePenToUsd;
    resultDiv.innerHTML = `<p class="form-control"><strong>${result.toFixed(2)}</strong>&nbsp DOLARES</p>`;
  } else if (direction === "usd-to-pen") {
    result = amount * rateUsdToPen;
    resultDiv.innerHTML = `<p class="form-control"><strong>${result.toFixed(2)}</strong>&nbsp SOLES</p>`;
  }
});

/*************************/
/* CONSULTAR COMPROBANTE */
/*************************/
var firebaseConfig = {
    apiKey: "AIzaSyC1abf96DPu-ItYWVBosyYrPkd9FZ_CvBU",
    authDomain: "wa-comprobantes.firebaseapp.com",
    projectId: "wa-comprobantes",
    storageBucket: "wa-comprobantes.firebasestorage.app",
    messagingSenderId: "257073581413",
    appId: "1:257073581413:web:9e21d8b1e90bd595b8258c"
};
// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

const fecha = new Date();
const hoy = fecha.getDate();
const mesActual = fecha.getMonth() + 1;
const anioActual = fecha.getFullYear();

let fecha_actual = hoy +"/"+ mesActual +"/"+ anioActual;


const emisor_number = document.querySelector("#txt_ruc_emisor");
const document_type_id = document.querySelector("#slc_tipo_cpe");
const series = document.querySelector("#txt_serie");
const number = document.querySelector("#txt_numero");
const customer_number = document.querySelector("#txt_doc_cliente");
const date_of_issue = document.querySelector("#date_emision");
const total = document.querySelector("#txt_importe");
const nombres = document.querySelector("#txt_nombres");
const correo = document.querySelector("#txt_correo");
const celular = document.querySelector("#txt_celular");

const btn_consultar = document.querySelector("#btn_consultar");
const doc_container = document.querySelector("#doc_container");
const sms_sunat_container = document.querySelector("#sms_sunat_container");
let estado = false;

function registrarConsulta() {
    
    if (!emisor_number.value || !document_type_id.value || !series.value || !number.value || !customer_number.value || !date_of_issue.value || !total.value || !nombres || !correo.value || !celular.value) {
        alert("Todos los campos son obligatorios.");
        return;
    };

    if (celular.value.length !== 9) {
        alert("Ingrese un número de celular válido.");
        return;
    };

    if (emisor_number.value.length !== 11) {
        alert("Ingrese un número de RUC válido.");
        return;
    };

    if (customer_number.value.length !== 8 && celular.value.length !== 11) {
        alert("Ingrese un número de DNI O RUC válido.");
        return;
    };

    /*validar el correo */
    let expresiones = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$/i;
    let valido = expresiones.test(correo.value);

    if (!valido) {
        alert("Ingrese un correo válido.");
        return;
    }

    let documento = db.collection("comprobantes").doc();

    documento.set({
        id : documento.id,
        rucEmisor: emisor_number.value,
        tipoDocumento: document_type_id.value,
        serie: series.value,
        numero: number.value,
        rucCliente: customer_number.value,
        fechaEmision: date_of_issue.value,
        total : total.value,
        nombres : nombres.value,
        correo : correo.value,
        celular : celular.value,
        fecha_actual,
        estado
    }).then((msj) =>{
        alert("Solicitud enviada correctamente");
        location.reload();
    }).catch((msg) =>{
        alert("Error al guardar solicitud");
    });
}

/* Funciones para consultar y a los servidores de Innova */
var obj_comprobante = null;

async function consultarApiComprobantes() {
    btn_consultar.disabled = true;

    let fechaBase = date_of_issue.value;
    const [anio, mes, dia] = fechaBase.split("-");

    let fechaObjetivo = new Date(2025, 1, 11);
    let fechaActual = new Date(parseInt(anio), parseInt(mes) - 1, parseInt(dia));

    console.log(fechaActual);
    
    try {
        if (emisor_number.value !== '' && document_type_id.value !== '' && series.value !== '' && number.value !== '' && customer_number.value !== '' && date_of_issue.value !== '' && total.value !== '' && nombres.value != '' && correo.value != '' && celular.value != '') {
            let obj_comprobante_innova = {
                emisor_number: emisor_number.value,
                document_type_id: document_type_id.value,
                series: series.value,
                number: number.value,
                customer_number: customer_number.value,
                date_of_issue: date_of_issue.value,
                total: total.value
            };

            /* Guardamos los datos en BD */
            let documento = db.collection("comprobantes").doc();

            documento.set({
                id : documento.id,
                rucEmisor: emisor_number.value,
                tipoDocumento: document_type_id.value,
                serie: series.value,
                numero: number.value,
                rucCliente: customer_number.value,
                fechaEmision: date_of_issue.value,
                total : total.value,
                nombres : nombres.value,
                correo : correo.value,
                celular : celular.value,
                fecha_actual,
                estado
            })
            
            const responseInnova = await fetch("https://utils.innovasistemas.pe/bridge_files.php", {
                method: "POST",
                body: JSON.stringify(obj_comprobante_innova), 
                headers: { "Content-Type": "application/json" }
            });
            
            if (!responseInnova.ok) {
                throw new Error(`Error en la respuesta de Innova: ${responseInnova.statusText}`);
            }
            
            const dataInnova = await responseInnova.json();
            
            if (dataInnova.success) {
                let obj_comprobante_sunat = {
                    ruc_emisor: obj_comprobante_innova.emisor_number,
                    tipo_cpe: obj_comprobante_innova.document_type_id,
                    serie_cpe: obj_comprobante_innova.series,
                    nro_cpe: obj_comprobante_innova.number,
                    tipo_doc_receptor:customer_number.value.length == 8? "1": customer_number.value.length == 11? "6": null,
                    nro_doc_receptor: obj_comprobante_innova.customer_number,
                    fecha_emision: obj_comprobante_innova.date_of_issue.split("-").reverse().join("/"),
                    importe_total: obj_comprobante_innova.total
                };
                
                const responseSunat = await fetch("https://utils.innovasistemas.pe/bridge_consultar.php", {
                    method: "POST",
                    body: JSON.stringify(obj_comprobante_sunat),
                    headers: { "Content-Type": "application/json" }
                });
                
                if (!responseSunat.ok) {
                    throw new Error(`Error en la respuesta de SUNAT: ${responseSunat.statusText}`);
                }
    
                const dataSunat = await responseSunat.json();

                /* Lanzar los templates fechas diferentes*/
                
                if (fechaActual < fechaObjetivo) {
                    console.log("Antes de 01");
                    
                    doc_container.innerHTML = templateComprobantes1(dataInnova, dataSunat);
                }else{
                    console.log("Despues de 01");
                    doc_container.innerHTML = templateComprobantes2(dataInnova, dataSunat);
                }

                /* doc_container.innerHTML = templateComprobantes1(dataInnova, dataSunat); */
                
                
                btn_consultar.style.display = "none";
            } else {
                const responseCobrador = await fetch("https://utils.innovasistemas.pe/bridge_rutas.php", {
                    method: "POST",
                    body: JSON.stringify({ruc : obj_comprobante_innova.emisor_number}), 
                    headers: { "Content-Type": "application/json" }
                });

                if (!responseCobrador.ok) {
                    throw new Error(`Error en la respuesta de ruta a consultar: ${responseCobrador.statusText}`);
                }

                const dataCobrador = await responseCobrador.json();

                if (dataCobrador.success) {
                    let obj_comprobante_negocios = {
                        tipo: obj_comprobante_innova.document_type_id,
                        serie: obj_comprobante_innova.series,
                        numero: obj_comprobante_innova.number,
                        monto: obj_comprobante_innova.total,
                        ruta: dataCobrador.ruta
                    };

                    const responseNegocios = await fetch("https://utils.innovasistemas.pe/bridge_respaldos.php", {
                        method: "POST",
                        body: JSON.stringify(obj_comprobante_negocios), 
                        headers: { "Content-Type": "application/json" }
                    });

                    if (!responseNegocios.ok) {
                        throw new Error(`Error en la respuesta de Innova Negocios: ${responseNegocios.statusText}`);
                    }
    
                    const dataNegocios = await responseNegocios.json();

                    if (dataNegocios.success) {
                        let obj_comprobante_innova2 = {
                            emisor_number: emisor_number.value,
                            document_type_id: document_type_id.value,
                            series: series.value,
                            number: number.value,
                            customer_number: customer_number.value,
                            date_of_issue: date_of_issue.value,
                            total: total.value
                        };
                        
                        const responseInnova2 = await fetch("https://utils.innovasistemas.pe/bridge_files.php", {
                            method: "POST",
                            body: JSON.stringify(obj_comprobante_innova2), 
                            headers: { "Content-Type": "application/json" }
                        });
                        
                        if (!responseInnova2.ok) {
                            throw new Error(`Error en la respuesta de Innova: ${responseInnova2.statusText}`);
                        }
                        
                        const dataInnova2 = await responseInnova2.json();
                        
                        if (dataInnova2.success) {
                            let obj_comprobante_sunat2 = {
                                ruc_emisor: obj_comprobante_innova.emisor_number,
                                tipo_cpe: obj_comprobante_innova.document_type_id,
                                serie_cpe: obj_comprobante_innova.series,
                                nro_cpe: obj_comprobante_innova.number,
                                tipo_doc_receptor:customer_number.value.length == 8? "1": customer_number.value.length == 11? "6": null, //valor adicional
                                nro_doc_receptor: obj_comprobante_innova.customer_number,
                                fecha_emision: obj_comprobante_innova.date_of_issue.split("-").reverse().join("/"),
                                importe_total: obj_comprobante_innova.total
                            };
                            
                            const responseSunat2 = await fetch("https://utils.innovasistemas.pe/bridge_consultar.php", {
                                method: "POST",
                                body: JSON.stringify(obj_comprobante_sunat2),
                                headers: { "Content-Type": "application/json" }
                            });
                            
                            if (!responseSunat2.ok) {
                                throw new Error(`Error en la respuesta de SUNAT: ${responseSunat2.statusText}`);
                            }
                
                            const dataSunat2 = await responseSunat2.json();

                            if (fechaActual < fechaObjetivo) {
                                console.log("Antes de 02");
                                doc_container.innerHTML = templateComprobantes1(dataInnova2, dataSunat2);
                            }else{
                                console.log("Despues de 02");
                                doc_container.innerHTML = templateComprobantes2(dataInnova2, dataSunat2);
                            }
                            /* doc_container.innerHTML = templateComprobantes(dataInnova2, dataSunat2); */
                            btn_consultar.style.display = "none";
                        } else {
                            doc_container.innerHTML = templateError(dataInnova2);
                        }   
                    } else {
                        doc_container.innerHTML = templateError(dataInnova);
                    }
                } else {
                    doc_container.innerHTML = templateError(dataInnova);
                }
            }
        } else {
            alertMensaje("No se permiten campos vacíos")
        }
    } catch (error) {
        alertMensaje(error.message || 'Error desconocido en la consulta');
    } finally {
        btn_consultar.disabled = false;
    }
}

function templateComprobantes1(dataInnova, dataSunat) {
    let template = `
    <div  class=" mb-3 d-lg-flex d-md-flex justify-content-center text-center">
      <div class="mb-2 me-4">
        <img src="/img/pdf.png" alt="" height="50" width="50">
        <a type="button" class="btn btn-primary btn-sm" target="_blank" href="${dataInnova.data.download_pdf}">Visualizar</a>
      </div>
      <div class="mb-2 me-4">
        <img src="/img/xml01.png" alt="" height="50" width="50">
        <a type="button" class="btn btn-primary btn-sm" target="_blank" href="${dataInnova.data.download_xml}">Descargar</a>
      </div>
    </div>`;
    
    let msj = dataSunat.mensaje.toLowerCase();
    
    if (msj.includes('aceptada') || msj.includes('aceptado') || (msj.includes('ha sido informada') && !msj.includes('no')) || msj.includes('válido')) {
        icono = 'bi-check-circle-fill';
        alertClass = 'alert-success';
    } else if (msj.includes('rechazada') || msj.includes('rechazado') || msj.includes('baja') || msj.includes('error')) {
        icono = 'bi-x-circle-fill';
        alertClass = 'alert-danger';
    } else if (msj.includes('no')) {
        icono = 'bi-exclamation-triangle-fill';
        alertClass = 'alert-warning';
    } else {
        icono = 'bi-info-circle-fill';
        alertClass = 'alert-info';
    }

   template += `
    <div class="text-center col-sm-6 form-control mb-2 alert ${alertClass}"> <i class="bi ${icono} fs-4 me-2"></i> <span>${dataSunat.mensaje}</span> </div>

    <div class="text-center">
      <input
      id="nuevaConsulta"
      type="submit"
      value="Nueva Consulta"
      class="btn btn-warning"
      onclick="location.reload()"
      />
    </div>
    `;
  return template;
}
function templateComprobantes2(dataInnova, dataSunat) {
    let template = `
    <div  class=" mb-3 d-lg-flex d-md-flex justify-content-center text-center">
      <div class="mb-2 me-4">
        <img src="/img/pdf.png" alt="" height="50" width="50">
        <a type="button" class="btn btn-primary btn-sm" target="_blank" href="${dataInnova.data.download_pdf}">Visualizar</a>
      </div>
      <div class="mb-2 me-4">
        <img src="/img/xml01.png" alt="" height="50" width="50">
        <a type="button" class="btn btn-primary btn-sm" target="_blank" href="${dataInnova.data.download_xml}">Descargar</a>
      </div>
      <div class="mb-2 me-4">
        <img src="../img/crd.png" alt="" height="50" width="50">
        <a type="button" class="btn btn-primary btn-sm" target="_blank" href="${dataInnova.data.download_cdr}">Descargar</a>
      </div>
    </div>`;
    
    let msj = dataSunat.mensaje.toLowerCase();
    
    if (msj.includes('aceptada') || msj.includes('aceptado') || (msj.includes('ha sido informada') && !msj.includes('no')) || msj.includes('válido')) {
        icono = 'bi-check-circle-fill';
        alertClass = 'alert-success';
    } else if (msj.includes('rechazada') || msj.includes('rechazado') || msj.includes('baja') || msj.includes('error')) {
        icono = 'bi-x-circle-fill';
        alertClass = 'alert-danger';
    } else if (msj.includes('no')) {
        icono = 'bi-exclamation-triangle-fill';
        alertClass = 'alert-warning';
    } else {
        icono = 'bi-info-circle-fill';
        alertClass = 'alert-info';
    }

   template += `
    <div class="text-center col-sm-6 form-control mb-2 alert ${alertClass}"> <i class="bi ${icono} fs-4 me-2"></i> <span>${dataSunat.mensaje}</span> </div>

    <div class="text-center">
      <input
      id="nuevaConsulta"
      type="submit"
      value="Nueva Consulta"
      class="btn btn-warning"
      onclick="location.reload()"
      />
    </div>
    `;
  return template;
}

function templateError(dataInnova)
{
  let template = `
    <input type="text" class="text-center col-sm-6 form-control " value="${dataInnova.message}" disabled>
    `
    return template;
}

function alertMensaje(message) {
    Swal.fire({
        position: "center",
        icon: "warning",
        text: message,
        showConfirmButton: true,
    });
}

btn_consultar.addEventListener("click", consultarApiComprobantes);


/**********************/
/* OPERACION IGV      */
/**********************/
/*CALCULADORA DE IGV*/

//FUNCIÓN PARA CALCULAR IGV Y TOTAL
function subTotal()
{  
    //SE OBTIENE TODOS LOS VALORES DEL SUBTOTAL Y EL % DEL IGV 
    let subTotal = parseFloat(document.querySelector("#txt_subTotal").value);
    let igv = document.querySelector("#txt_igv");
    let total = document.querySelector("#txt_total");
    let porcentaje_igv = parseFloat(document.querySelector("#lbx_porcentaje").value);
    
    if(subTotal > 0)//SE EVALÚA QUE EL VALOR INGRESADO SEA MAYOR QUE CERO PARA CALCULAR.
    {
        igv.value = (subTotal * porcentaje_igv).toFixed(2); //CALCULA EL IGV.
        total.value = (subTotal + parseFloat(igv.value)).toFixed(2); //CALCULA EL TOTAL.
    }
    
}

//FUNCIÓN PARA CALCULAR IGV Y SUBTOTAL
function totalIgv()
{
    //SE OBTIENE TODOS LOS VALORES DEL TOTAL Y EL % DEL IGV 
    let igv = document.querySelector("#txt_igv");
    let subTotal = document.querySelector("#txt_subTotal");
    let total = parseFloat(document.querySelector("#txt_total").value);
    let porcentaje_igv = parseFloat(document.querySelector("#lbx_porcentaje").value);
    
    if(total > 0)//SE EVALÚA QUE EL VALOR INGRESADO SEA MAYOR QUE CERO PARA CALCULAR.
    {
        subTotal.value = (total / (1 + porcentaje_igv)).toFixed(2); //CALCULA EL TOTAL.
        igv.value = (total - parseFloat(subTotal.value)).toFixed(2); //CALCULA EL IGV.
    }

}

//FUNCIÓN PARA CALCULAR IGV Y SUBTOTAL
function igv()
{
    //SE OBTIENE TODOS LOS VALORES DEL TOTAL Y EL % DEL IGV 
    let subTotal = document.querySelector("#txt_subTotal");
    let igv = parseFloat(document.querySelector("#txt_igv").value);
    let total = document.querySelector("#txt_total");
    let porcentaje_igv = parseFloat(document.querySelector("#lbx_porcentaje").value);


    if(igv > 0)//SE EVALÚA QUE EL VALOR INGRESADO SEA MAYOR QUE CERO PARA CALCULAR.
    {
        subTotal.value = (igv / porcentaje_igv).toFixed(2);//CALCULA SUBTOTAL
        total.value = (parseFloat(subTotal.value) + igv).toFixed(2);// CALCULA TOTAL
    }
}

//FUNCIÓN PARA LIMPIAR FORMULARIO
function limpiarFormularioIgv()
{
    //DELARACION DE VARIABLES 
    let subTotal = document.querySelector("#txt_subTotal");
    let igv = document.querySelector("#txt_igv");
    let total = document.querySelector("#txt_total");

    //SE ENVIAN LOS VALORES EN VACÍO
    subTotal.value = "";
    igv.value = "";
    total.value = "";
}


/**********************/
/* OPERACION RUC      */
/**********************/
/* CONSULTA DE RUC */
//ALERTA DE VALIDACION DE DATOS
function alertWarning(message) {
  Swal.fire({
    position: "center",
    icon: "warning",
    text: message,
    showConfirmButton: true
  });
}

//IMPLEMENTACIÓN DE LA FUNCIÓN QUE HACE LA PETICIÓN A LA API
function getConsultaRuc() {
  let txt_buscar = document.querySelector("#txt_buscar").value;
  let nombre = document.querySelector("#card_consulta_ruc");

  if (txt_buscar == "")
  {
    alertWarning("Ingrese un RUC");
    document.querySelector("#txt_buscar").focus();
   
  } else if (txt_buscar.length !== 8 && txt_buscar.length !== 11)
  {
    alertWarning("Ingrese un DNI(8 dígitos) o RUC(11 dígitos)");
    document.querySelector("#txt_buscar").focus();
    
  } else 
  {
      let tipo = txt_buscar.length === 8 ? "dni" : "ruc"; 
      /*var obj_ruc = {
        documento: txt_buscar,
      };*/
      fetch("/api/consulta-documento?numero=" + txt_buscar, {
        method: "GET", //METODO DE CONSULTA TIPO POST
        //ESPECIFICACION DE TIPO DE CONTENIDO - JSON
        headers: { 
          "Content-Type": "application/json",
        }
      })
      .then(response => response.json())
      .then(data =>{
        let success = data.nombre

        if (success === undefined) {
          nombre.innerHTML =templateRucNoEncontrado();
        }
        else{
          let formulario = document.querySelector("#card_consulta_ruc");
          formulario.innerHTML = tipo === "dni" ? templateConsultaDni(data) : templateConsultaRuc(data);
        }
      })

      .catch(() => alertWarning("No se pudo realizar la consulta, intente nuevamente"))
        /* .then(response => response.json())
        .then(data =>{
          console.log(data);
          if (data.success == false) {
            nombre.innerHTML = templateRucNoEncontrado();
                    
          } else {
            let formulario = document.querySelector("#card_consulta_ruc");
          formulario.innerHTML = templateConsultaRuc(data);
          }
        }); */
  }
}
//FUNCIÓN QUE MUESTRA LA VISTA EN CASO NO SER ENCONTRADO EL RUC
function templateRucNoEncontrado() {
  let template = `
    <div class="form-control card shadow-lg border border-3 bg-light">
      <h6 id="lbl_nombre" class="text-center mt-4" >RUC no encontrado</h6>
      <hr>
    </div>
`;
  return template;
}

//FUNCIÓN QUE ALOJA LOS CAMPOS PARA MOSTRAR EN LA VISTA
function templateConsultaRuc(objeto) {
  let template = `
    <div class="form-control card shadow-lg border border-3 bg-light">
      <h6 id="lbl_nombre" class="text-center mt-2" >${objeto.nombre}</h6>
      <hr>
      <div class="row justify-content-center">
        <div class="d-flex flex-column  col-lg-6 col-md-6">
          <label class=""><small><Strong>RUC</Strong></small></label>
          <span id="txt_ruc" type="text" class=" mb-2 rounded p-1 ">${objeto.numeroDocumento}</span>
        </div>
        <div class="d-flex flex-column col-lg-6 col-md-6">
          <label class=""><small><Strong>Razón Social</Strong></small></label>
          <span id="txt_razon_social" type="text" class=" rounded p-1">${objeto.nombre}</span>
        </div>
      </div>
      <hr>
      <div class="row justify-content-center">
        <div class="d-flex flex-column col-lg-6 col-md-6">
          <label class=""><small><Strong>Estado</Strong></small></label>
          <span id="txt_estado" type="text" class="mb-2 rounded p-1">${objeto.estado}</span>
        </div>
        <div class="d-flex flex-column col-lg-6 col-md-6">
          <label class=""><small><Strong>Condición</Strong></small></label>
          <span id="txt_condicion" type="text" class="mb-2 rounded p-1">${objeto.condicion}</span>
        </div>
      </div>
      <div class="row justify-content-center">
        <div class="d-flex flex-column col-lg-6 col-md-6">
          <label class=""><small><Strong>Código Zona</Strong></small></label>
          <span id="txt_tipo_documento" type="text" class="mb-2 rounded p-1">${objeto.zonaCodigo}</span>
        </div>
        <div class="d-flex flex-column col-lg-6 col-md-6">
          <label class=""><small><Strong>Ubigeo</Strong></small></label>
          <span id="txt_ubigeo" type="text" class="rounded p-1">${objeto.ubigeo}</span>
        </div>
      </div>
      <hr>
      <div class="row justify-content-center ">
        <div class="d-flex flex-column col-lg-6 col-md-6">
          <label class=""><small><Strong>Dirección</Strong></small></label>
          <span id="txt_direccion" type="text" class="mb-2 rounded p-1">${objeto.direccion}</span>
        </div>
        <div class="d-flex flex-column col-lg-6 col-md-6">
          <label class=""><small><Strong>Distrito</Strong></small></label>
          <span id="txt_distrito" type="text" class="mb-2 rounded p-1">${objeto.distrito}</span>
        </div>
      </div>
      <div class="row justify-content-center">
        <div class="d-flex flex-column col-lg-6 col-md-6">
          <label class=""><small><Strong>Provincia</Strong></small></label>
          <span id="txt_provincia" type="text" class="mb-2 rounded p-1">${objeto.provincia}</span>
        </div>
        <div class="d-flex flex-column col-lg-6 col-md-6">
          <label class=""><small><Strong>Departamento</Strong></small></label>
          <span id="txt_departamento" type="text" class="mb-2 rounded p-1">${objeto.departamento}</span>
        </div>
      </div>
    </div>
    `;
  return template;
}
function templateConsultaDni(objeto) {
  return `
    <div class="form-control card shadow-lg border border-3 bg-light">
      <h6 class="text-center mt-2">${objeto.nombre}</h6>
      <hr>
      <div class="d-flex flex-column">
        <label><small><strong>DNI</strong></small></label>
        <span class="mb-2 rounded p-1">${objeto.numeroDocumento}</span>
      </div>
    </div>`;
}

/*******************************/
/* CÓDIGOS DE PRODUCTOS SUNAT  */
/*******************************/
const URL_BUSQUEDA = '/api/productos-sunat';
const txtProducto = document.getElementById('txt_producto');
const estadoProducto = document.getElementById('estado_producto');
const listaProductos = document.getElementById('lista_productos');
let esperaProducto;

const crear = (etiqueta, clase, texto = '') => {
    const el = document.createElement(etiqueta);
    el.className = clase;
    el.textContent = texto;
    return el;
};

const botonMas = crear('button', 'btn btn-sm border border-primary text-primary bg-transparent rounded-pill w-100 mt-2', 'Ver más resultados');
botonMas.type = 'button';
botonMas.hidden = true;
listaProductos.after(botonMas);

const crearTarjeta = (p) => {
    const tarjeta = crear('div', 'producto-tarjeta d-flex align-items-center gap-3 border shadow-sm bg-white p-3 mb-2');

    const datos = crear('details', 'producto-detalle flex-grow-1');
    datos.append(
        crear('summary', 'producto-nombre', p.producto),
        crear('small', 'producto-descripcion d-block text-secondary mt-2', `${p.clase}. ${p.familia}. ${p.segmento}.`)
    );

    const boton = crear('button', 'producto-copiar btn btn-sm rounded-pill px-3', 'Copiar');
    boton.type = 'button';
    boton.addEventListener('click', async () => {
        await navigator.clipboard.writeText(String(p.codigo));
        boton.textContent = '✓ Copiado';
        boton.classList.add('copiado');
        setTimeout(() => {
            boton.textContent = 'Copiar';
            boton.classList.remove('copiado');
        }, 1500);
    });

    const codigo = crear('span', 'producto-codigo flex-shrink-0', p.codigo);

    tarjeta.append(codigo, datos, boton);
    return tarjeta;
};

const buscar = async (desde = 0) => {
    const q = txtProducto.value.trim();
    botonMas.hidden = true;
    if (desde === 0) listaProductos.replaceChildren();
    if (q.length < 2) return estadoProducto.textContent = 'Ejemplo: caramelo, arroz, impresora láser';

    estadoProducto.textContent = 'Buscando...';
    try {
        const respuesta = await fetch(`${URL_BUSQUEDA}?q=${encodeURIComponent(q)}&desde=${desde}`);
        if (!respuesta.ok) throw new Error();
        const productos = await respuesta.json();
        if (q !== txtProducto.value.trim()) return;

        listaProductos.append(...productos.slice(0, 20).map(crearTarjeta));
        botonMas.hidden = productos.length <= 20;

        const total = listaProductos.children.length;
        estadoProducto.textContent = total ? `Mostrando ${total} resultado(s)` : 'No se encontraron productos';
    } catch {
        estadoProducto.textContent = 'No se pudo realizar la búsqueda';
        botonMas.hidden = desde === 0;
    }
};

botonMas.addEventListener('click', () => buscar(listaProductos.children.length));

txtProducto.addEventListener('input', () => {
    clearTimeout(esperaProducto);
    esperaProducto = setTimeout(buscar, 350);
});