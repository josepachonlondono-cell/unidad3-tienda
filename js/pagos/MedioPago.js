import { ErrorValidacion } from "../modelo/ErrorValidacion.js";



//    clase abstracta,   cada medio de pago hereda de aquí y define cómo se valida


export class MedioPago {
  #titular;

  constructor(titular) {
    if (new.target === MedioPago) throw new TypeError("MedioPago es abstracta, usa una de sus clases hijas");
    this.#titular = String(titular ?? "").trim();
  }

  get titular() { return this.#titular; }

  // las hijas lo sobrescriben
  get nombre() {
    throw new Error("Cada medio de pago debe definir su nombre");
  }

  get estadoInicial() {
    return "Aprobado";
  }

  //  por defecto sirve pa cualquier país
  admitePais(pais) {


    return true;
  }

  validar() {
    const errores = [];
    if (this.#titular.length < 3) errores.push("Escribe el nombre del titular del pago");
    return errores;
  }

  detalle() {
    return "";
  }


  //   el flujo es igual pa todos, lo q cambia es validar() y detalle() de cada hija


  pagar(monto, pais) {
    if (!(monto > 0)) throw new RangeError("El monto a pagar debe ser mayor que cero");
    if (!this.admitePais(pais)) {
      throw new ErrorValidacion([`${this.nombre} no está disponible para envíos a ${pais.nombre}`]);
    }

    const errores = this.validar();
    if (errores.length > 0) throw new ErrorValidacion(errores);


    
    //  simulado, no hay pasarela real
    return {
      referencia: `PAG-${Date.now().toString(36).toUpperCase()}`,
      medio: this.nombre,
      detalle: this.detalle(),
      titular: this.#titular,
      monto,
      estado: this.estadoInicial
    };
  }
}
