export class Producto {
  #id;
  #nombre;
  #descripcion;
  #precio;
  #peso;
  #categoria;

  constructor({ id, nombre, descripcion, precio, peso, categoria }) {
    
    
    
    // valido datos   minimos   producto
    if (!id || !nombre) throw new Error("El producto necesita id y nombre");
    if (!Number.isFinite(precio) || precio <= 0) throw new RangeError(`Precio inválido en ${nombre}`);
    if (!Number.isFinite(peso) || peso <= 0) throw new RangeError(`Peso inválido en ${nombre}`);

    this.#id = id;
    this.#nombre = nombre;
    this.#descripcion = descripcion ?? "";
    this.#precio = precio;
    this.#peso = peso;
    this.#categoria = categoria ?? "General";
  }

  get id() { return this.#id; }
  get nombre() { return this.#nombre; }
  get descripcion() { return this.#descripcion; }
  //  precio en pesos colombianos, peso en kilos
  get precio() { return this.#precio; }
  get peso() { return this.#peso; }
  get categoria() { return this.#categoria; }
}
