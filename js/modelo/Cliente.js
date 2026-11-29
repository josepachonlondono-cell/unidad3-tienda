import { Pais } from "./Pais.js";
import { ErrorValidacion } from "./ErrorValidacion.js";

export class Cliente {
  #nombre;
  #correo;
  #pais;
  #ciudad;
  #direccion;


  constructor({ nombre, correo, pais, ciudad, direccion }) {
    this.#nombre = String(nombre ?? "").trim();
    this.#correo = String(correo ?? "").trim().toLowerCase();
    this.#pais = pais;
    this.#ciudad = String(ciudad ?? "").trim();
    this.#direccion = String(direccion ?? "").trim();

    //   prefiero fallar acá   y no tener un cliente a medias dando vueltas
    const errores = this.#validar();
    if (errores.length > 0) throw new ErrorValidacion(errores);
  }



  #validar() {
    const errores = [];
    if (this.#nombre.length < 3) errores.push("Escribe tu nombre completo");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(this.#correo)) errores.push("El correo no tiene un formato válido");
    if (!(this.#pais instanceof Pais)) errores.push("Selecciona el país de destino");
    if (this.#ciudad.length < 2) errores.push("Escribe la ciudad de entrega");
    if (this.#direccion.length < 5) errores.push("Escribe la dirección de entrega");
    return errores;

    
  }

  get nombre() { return this.#nombre; }
  get correo() { return this.#correo; }
  get pais() { return this.#pais; }
  get ciudad() { return this.#ciudad; }
  get direccion() { return this.#direccion; }
}
