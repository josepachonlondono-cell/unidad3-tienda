import { CATALOGO } from "./catalogo.js";
import { Carrito } from "./modelo/Carrito.js";
import { Cliente } from "./modelo/Cliente.js";
import { Pais } from "./modelo/Pais.js";
import { Pedido } from "./modelo/Pedido.js";
import { CotizadorEnvio } from "./modelo/CotizadorEnvio.js";
import { ErrorValidacion } from "./modelo/ErrorValidacion.js";
import { PagoTarjeta } from "./pagos/PagoTarjeta.js";
import { PagoPSE } from "./pagos/PagoPSE.js";
import { PagoContraEntrega } from "./pagos/PagoContraEntrega.js";
import { ServicioPaises } from "./servicios/ServicioPaises.js";
import { ServicioMoneda } from "./servicios/ServicioMoneda.js";
import { formatoCOP, formatoMoneda } from "./formato.js";





const CLAVE_CARRITO = "coquito-carrito";

//   si la API de países falla igual dejo vender dentro de Colombia
const COLOMBIA = new Pais({ codigo: "CO", nombre: "Colombia", moneda: "COP", latitud: 4, longitud: -72 });

// cada valor del radio con su clase,  aquí entra el polimorfismo


const MEDIOS = {
  tarjeta: (d) => new PagoTarjeta(d),
  pse: (d) => new PagoPSE(d),
  contraentrega: (d) => new PagoContraEntrega(d)
};

const servicioPaises = new ServicioPaises();
const servicioMoneda = new ServicioMoneda();
const cotizador = new CotizadorEnvio();
const carrito = cargarCarrito();
let paises = [];
let consultaMoneda = 0;

const $ = (id) => document.getElementById(id);
const form = $("form-pedido");

iniciar();

function iniciar() {
  pintarCatalogo();
  llenarBancos();
  pintarCarrito();
  cargarPaises();

  form.pais.addEventListener("change", actualizarResumen);
  form.addEventListener("change", (e) => {
    if (e.target.name === "medio") mostrarCamposPago();
  });
  form.addEventListener("submit", pagar);
  $("btn-seguir").addEventListener("click", () => {
    $("comprobante").hidden = true;
    $("pedido").hidden = false;
    $("titulo-catalogo").scrollIntoView({ behavior: "smooth" });
  });
}




function cargarCarrito() {
  try {
    return Carrito.desdeJSON(JSON.parse(localStorage.getItem(CLAVE_CARRITO)), CATALOGO);
  } catch {
    return new Carrito();
  }
}

function guardarCarrito() {
  try {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito.aJSON()));
  } catch {
    //  modo privado o sin espacio,  se pierde   al recargar pero la compra sigue


  }
}

function avisar(texto) {
  $("aviso").textContent = texto;
}

function pintarCatalogo() {
  const lista = $("lista-productos");
  for (const producto of CATALOGO) {
    const tarjeta = document.createElement("article");
    tarjeta.className = "producto";

    const categoria = crear("span", "producto__categoria", producto.categoria);
    const nombre = crear("h2", "", producto.nombre);
    const descripcion = crear("p", "producto__descripcion", producto.descripcion);
    const precio = crear("p", "producto__precio", formatoCOP(producto.precio));

    const compra = document.createElement("div");
    compra.className = "producto__compra";
    const cantidad = document.createElement("input");
    cantidad.type = "number";
    cantidad.min = "1";
    cantidad.max = "20";
    cantidad.value = "1";
    cantidad.setAttribute("aria-label", `Cantidad de ${producto.nombre}`);
    const boton = crear("button", "boton", "Agregar");
    boton.type = "button";
    boton.addEventListener("click", () => {
      try {
        carrito.agregar(producto, Number(cantidad.value));
        avisar(`Agregaste ${cantidad.value} × ${producto.nombre}`);
        cantidad.value = "1";
        alCambiarCarrito();
      } catch (error) {
        avisar(error.message);
      }
    });

    compra.append(cantidad, boton);
    tarjeta.append(categoria, nombre, descripcion, precio, compra);
    lista.append(tarjeta);
  }
}

function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  el.textContent = texto;
  return el;
}

function llenarBancos() {
  for (const banco of PagoPSE.BANCOS) form.banco.append(new Option(banco, banco));
}

function pintarCarrito() {
  const lista = $("lineas-carrito");
  lista.replaceChildren();

  for (const item of carrito.items) {
    const li = document.createElement("li");
    li.className = "carrito__linea";

    const controles = document.createElement("div");
    controles.className = "carrito__controles";
    const cantidad = document.createElement("input");
    cantidad.type = "number";
    cantidad.min = "1";
    cantidad.max = "20";
    cantidad.value = String(item.cantidad);
    cantidad.setAttribute("aria-label", `Cantidad de ${item.producto.nombre}`);
    cantidad.addEventListener("change", () => {
      try {
        carrito.cambiarCantidad(item.producto.id, Number(cantidad.value));
      } catch (error) {
        avisar(error.message);
      }
      alCambiarCarrito();
    });
    const quitar = crear("button", "boton boton--secundario", "Quitar");
    quitar.type = "button";
    quitar.addEventListener("click", () => {
      carrito.quitar(item.producto.id);
      avisar(`Quitaste ${item.producto.nombre}`);
      alCambiarCarrito();
    });
    controles.append(cantidad, quitar);

    li.append(
      crear("p", "carrito__nombre", item.producto.nombre),
      crear("p", "carrito__subtotal", formatoCOP(item.subtotal)),
      controles
    );
    lista.append(li);
  }

  $("carrito-vacio").hidden = !carrito.estaVacio;
  $("contador-carrito").textContent = String(carrito.unidades);
  actualizarResumen();
}



function alCambiarCarrito() {
  guardarCarrito();
  pintarCarrito();
}

async function cargarPaises() {
  const select = form.pais;
  try {
    paises = await servicioPaises.obtenerPaises();
    $("estado-paises").textContent = "";
  } catch (error) {
    console.error("No se pudieron cargar los países:", error);
    paises = [COLOMBIA];
    $("estado-paises").textContent = "No pude cargar la lista de países. Por ahora solo hay envíos dentro de Colombia.";
  }

  select.replaceChildren(new Option("Selecciona un país", ""));
  for (const pais of paises) select.append(new Option(`${pais.nombre} (${pais.moneda})`, pais.codigo));
  select.disabled = false;
  //  la mayoría de clientes son de acá, lo dejo marcado
  select.value = "CO";
  actualizarResumen();
}

function paisSeleccionado() {
  return paises.find((p) => p.codigo === form.pais.value) ?? null;
}

async function actualizarResumen() {
  const pais = paisSeleccionado();
  const consulta = ++consultaMoneda;
  actualizarMedios(pais);

  $("r-subtotal").textContent = carrito.estaVacio ? "—" : formatoCOP(carrito.subtotal);
  $("r-moneda").textContent = "—";
  $("r-detalle-envio").textContent = "";
  $("btn-pagar").disabled = carrito.estaVacio || !pais;

  if (carrito.estaVacio || !pais) {
    $("r-envio").textContent = pais ? "—" : "Selecciona el país";
    $("r-total").textContent = "—";
    return;
  }

  const envio = cotizador.cotizar(pais, carrito.peso, carrito.subtotal);
  const total = carrito.subtotal + envio.valor;
  $("r-envio").textContent = envio.gratis ? "Gratis" : formatoCOP(envio.valor);
  $("r-total").textContent = formatoCOP(total);
  $("r-detalle-envio").textContent = describirEnvio(envio);

  if (pais.moneda === "COP") {
    $("r-moneda").textContent = "Pagas en pesos colombianos";
    return;
  }

  $("r-moneda").textContent = "Consultando tasa…";
  try {
    const conversion = await servicioMoneda.convertir(total, pais.moneda);
    //    si mientras tanto cambiaron el país o el carrito esta respuesta ya no sirve
    if (consulta !== consultaMoneda) return;
    $("r-moneda").textContent = `≈ ${formatoMoneda(conversion.total, conversion.moneda)}`;
  } catch (error) {
    if (consulta !== consultaMoneda) return;
    console.error(error);
    $("r-moneda").textContent = `Sin tasa para ${pais.moneda}; se cobra en COP`;
  }
}

function describirEnvio(envio) {
  const peso = `${envio.kilos} kg facturable${envio.kilos === 1 ? "" : "s"}`;
  if (envio.zona === "Nacional") {
    return envio.gratis
      ? `Envío nacional gratis por compras desde ${formatoCOP(CotizadorEnvio.NACIONAL.gratisDesde)}.`
      : `Envío nacional, ${peso}. Gratis desde ${formatoCOP(CotizadorEnvio.NACIONAL.gratisDesde)}.`;
  }
  return `${envio.zona}: ${envio.distanciaKm.toLocaleString("es-CO")} km desde Medellín, ${peso}.`;
}

//  le pregunto a cada medio si sirve pal país, no lo decido aquí con ifs
function actualizarMedios(pais) {
  const bloqueados = [];
  for (const radio of form.querySelectorAll('input[name="medio"]')) {
    const medio = MEDIOS[radio.value]({});
    radio.disabled = pais ? !medio.admitePais(pais) : false;
    if (radio.disabled) bloqueados.push(medio.nombre);
  }

  if (form.querySelector('input[name="medio"]:checked')?.disabled) {
    form.querySelector('input[name="medio"][value="tarjeta"]').checked = true;
  }
  $("nota-medios").textContent = bloqueados.length ? `${bloqueados.join(" y ")} solo para envíos dentro de Colombia.` : "";
  mostrarCamposPago();
}

function mostrarCamposPago() {
  const elegido = form.medio.value;
  for (const grupo of form.querySelectorAll(".campos-pago")) {
    const activo = grupo.dataset.medio === elegido;
    grupo.hidden = !activo;
    //   deshabilitado = el navegador no valida esos required escondidos
    grupo.disabled = !activo;
  }
}

function mostrarErrores(mensajes) {
  const caja = $("errores");
  const ul = document.createElement("ul");
  for (const mensaje of mensajes) ul.append(crear("li", "", mensaje));
  caja.replaceChildren(ul);
  caja.hidden = false;
  caja.scrollIntoView({ behavior: "smooth", block: "center" });
}

async function pagar(evento) {
  evento.preventDefault();
  $("errores").hidden = true;
  const boton = $("btn-pagar");
  boton.disabled = true;

  const datos = Object.fromEntries(new FormData(form));
  const pais = paisSeleccionado();

  try {
    const cliente = new Cliente({ ...datos, pais });
    const envio = cotizador.cotizar(pais, carrito.peso, carrito.subtotal);
    const total = carrito.subtotal + envio.valor;

    //  conversión  informativa, si falla el pedido sigue en COP
    let conversion = null;
    if (pais.moneda !== "COP") {
      try {
        conversion = await servicioMoneda.convertir(total, pais.moneda);
      } catch (error) {
        console.error(error);
      }
    }

    const pedido = new Pedido({ cliente, carrito, envio, conversion });
    const medio = MEDIOS[datos.medio](datos);
    pedido.registrarPago(medio.pagar(pedido.total, pais));

    mostrarComprobante(pedido);
    carrito.vaciar();
    alCambiarCarrito();
    form.reset();
    form.pais.value = pais.codigo;
    actualizarResumen();
    avisar("");
  } catch (error) {
    if (error instanceof ErrorValidacion) {
      mostrarErrores(error.errores);
    } else {
      console.error(error);
      mostrarErrores([error.message]);
    }
  } finally {
    boton.disabled = carrito.estaVacio || !paisSeleccionado();
  }
}

function mostrarComprobante(pedido) {
  const { cliente, pago, conversion, envio } = pedido;
  const contenido = $("comprobante-contenido");

  const datos = document.createElement("dl");
  datos.className = "comprobante__datos";
  const filas = [
    ["Pedido", pedido.numero],
    ["Fecha", pedido.fecha.toLocaleString("es-CO")],
    ["Cliente", `${cliente.nombre} (${cliente.correo})`],
    ["Entrega", `${cliente.direccion}, ${cliente.ciudad}, ${cliente.pais.nombre}`],
    ["Medio de pago", `${pago.medio}. ${pago.detalle}`],
    ["Referencia", pago.referencia],
    ["Estado", pago.estado]
  ];
  for (const [titulo, valor] of filas) datos.append(crear("dt", "", titulo), crear("dd", "", valor));

  const tabla = document.createElement("table");
  const cabecera = tabla.createTHead().insertRow();
  for (const titulo of ["Producto", "Cant.", "Precio", "Subtotal"]) cabecera.append(crear("th", "", titulo));
  const cuerpo = tabla.createTBody();
  for (const linea of pedido.lineas) {
    const fila = cuerpo.insertRow();
    fila.insertCell().textContent = linea.nombre;
    fila.insertCell().textContent = String(linea.cantidad);
    fila.insertCell().textContent = formatoCOP(linea.precio);
    fila.insertCell().textContent = formatoCOP(linea.subtotal);
  }
  const pie = tabla.createTFoot();
  const totales = [
    ["Subtotal", formatoCOP(pedido.subtotal)],
    [`Envío (${envio.zona})`, envio.gratis ? "Gratis" : formatoCOP(envio.valor)],
    ["Total pagado", formatoCOP(pedido.total)]
  ];
  if (conversion) {
    const tasa = conversion.tasa.toLocaleString("es-CO", { maximumSignificantDigits: 4 });
    totales.push([`Equivale a (1 COP = ${tasa} ${conversion.moneda})`, formatoMoneda(conversion.total, conversion.moneda)]);
  }
  for (const [titulo, valor] of totales) {
    const fila = pie.insertRow();
    const celda = fila.insertCell();
    celda.colSpan = 3;
    celda.textContent = titulo;
    fila.insertCell().textContent = valor;
  }

  contenido.replaceChildren(datos, tabla);
  $("pedido").hidden = true;
  $("comprobante").hidden = false;
  $("comprobante").scrollIntoView({ behavior: "smooth" });
}
