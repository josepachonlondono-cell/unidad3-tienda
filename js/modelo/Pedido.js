import { Carrito } from "./Carrito.js";
import { Cliente } from "./Cliente.js";

export class Pedido {
  #numero;
  #fecha;
  #cliente;
  #lineas;
  #subtotal;
  #envio;
  #conversion;
  #pago = null ;

  constructor({ cliente, carrito, envio, conversion }) {
    if (!(cliente instanceof Cliente)) throw new TypeError("El pedido necesita un cliente");
    if (!(carrito instanceof Carrito) || carrito.estaVacio) throw new Error("El carrito está vacío");

    this.#fecha = new Date();
    this.#numero = `CA-${this.#fecha.getTime().toString(36).toUpperCase()}`;
    this.#cliente = cliente;
    //   guardo una foto de las líneas, si después vacío el carrito el pedido no cambia
    this.#lineas = carrito.items.map((item) => ({
      nombre: item.producto.nombre,
      cantidad: item.cantidad,
      precio: item.producto.precio,
      subtotal: item.subtotal
    }));

    this.#subtotal = carrito.subtotal;
    this.#envio = envio;
    this.#conversion = conversion ?? null;

  }

  get numero() { return this.#numero; }
  get fecha() { return this.#fecha; }
  get cliente() { return this.#cliente; }
  get lineas() { return this.#lineas.map((l) => ({ ...l })); }
  get subtotal() { return this.#subtotal; }
  get envio() { return this.#envio; }
  get total() { return this.#subtotal + this.#envio.valor; }
  get conversion() { return this.#conversion; }
  get pago() { return this.#pago; }



  
  //  un pedido se paga  una sola vez
  registrarPago(comprobante) {
    if (this.#pago) throw new Error(`El pedido ${this.#numero} ya tiene un pago registrado`);
    this.#pago = comprobante;
  }
}
