import { ItemCarrito } from "./ItemCarrito.js";

export class Carrito {
  //  uso un Map con el id del producto como llave, así no se repiten ítems
  #items = new Map();

  agregar(producto, cantidad = 1) {
    const item = this.#items.get(producto.id);
    if (item) {
      item.cantidad = item.cantidad + cantidad;
    } else {
      this.#items.set(producto.id, new ItemCarrito(producto, cantidad));
    }
  }

  cambiarCantidad(idProducto, cantidad) {
    const item = this.#items.get(idProducto);
    if (item) item.cantidad = cantidad;
  }

  quitar(idProducto) {
    this.#items.delete(idProducto);
  }

  vaciar() {
    this.#items.clear();
  }

  // copia,  nadie modifica el Map desde afuera
  get items() {
    return [...this.#items.values()];
  }

  get subtotal() {
    let total = 0;
    for (const item of this.#items.values()) total += item.subtotal;
    return total;
  }

  get peso() {
    let total = 0;
    for (const item of this.#items.values()) total += item.peso;
    return total;
  }

  get unidades() {
    let total = 0;
    for (const item of this.#items.values()) total += item.cantidad;
    return total;
  }

  get estaVacio() {
    return this.#items.size === 0;
  }

  //   solo guardo id y cantidad,   el resto lo saco del catálogo al volver
  aJSON() {
    return this.items.map((item) => ({ id: item.producto.id, cantidad: item.cantidad }));
  }

  static desdeJSON(datos, catalogo) {
    const carrito = new Carrito();
    if (!Array.isArray(datos)) return carrito;

    for (const { id, cantidad } of datos) {
      const producto = catalogo.find((p) => p.id === id);
      if (!producto) continue;
      try {
        carrito.agregar(producto, cantidad);
      } catch {
        //  si alguien tocó el localStorage a mano y la cantidad no sirve, ignoro esa línea no más
      }
    }

    
    return carrito;
  }
}
