//  creé este error pa  juntar varios mensajes de validación en uno solo y mostrarlos todos d una vez
export class ErrorValidacion extends Error {
  #errores;

  // .
  constructor(errores) {
    super(errores.join(". "));
    this.name = "ErrorValidacion";
    this.#errores = [...errores];
  }

  get errores() {
    return [...this.#errores];
  }
}
