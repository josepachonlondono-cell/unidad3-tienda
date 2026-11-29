import { Producto } from "./Producto.js";

export class ItemCarrito {
  static MAXIMO = 20;

  #producto;
  #cantidad;

  constructor(producto, cantidad = 1) {
    if (!(producto instanceof Producto)) throw new TypeError("El ítem necesita un Producto");
    this.#producto = producto;
    this.cantidad = cantidad;
  }

  get producto() { return this.#producto; }
  get cantidad() { return this.#cantidad; }


  //   aquí controlo   q la cantid ad sea entera y no pase del tope por pedido
  set cantidad(valor) {
    const n = Number(valor);
    if (!Number.isInteger(n) || n < 1 || n > ItemCarrito.MAXIMO) {
      throw new RangeError(`La cantidad de ${this.#producto.nombre} debe estar entre 1 y ${ItemCarrito.MAXIMO}`);
    }
    this.#cantidad = n;
  }


  
  get subtotal() {
    return this.#producto.precio * this.#cantidad;
  }

  get peso() {
    return this.#producto.peso * this.#cantidad;
  }
}
