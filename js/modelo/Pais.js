export class Pais {
  #codigo;
  #nombre;
  #moneda;
  #latitud;
  #longitud;

  constructor({ codigo, nombre, moneda, latitud, longitud }) {
    this.#codigo = codigo;
    this.#nombre = nombre;
    this.#moneda = moneda;
    this.#latitud = Number(latitud);
    this.#longitud = Number(longitud);

  }

  get codigo() { return this.#codigo; }
  get nombre() { return this.#nombre; }
  get moneda() { return this.#moneda; }
  get latitud() { return this.#latitud; }
  get longitud() { return this.#longitud; }


  
  // envíos nacionales   y PSE dependen esto

  get esColombia() {
    return this.#codigo === "CO";
  }
}
