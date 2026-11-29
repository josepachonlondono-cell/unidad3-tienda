import { MedioPago } from "./MedioPago.js";

export class PagoPSE extends MedioPago {
  static BANCOS = ["Bancolombia", "Banco de Bogotá", "Davivienda", "BBVA Colombia", "Banco de Occidente", "Nequi"];

  #banco;
  #documento;

  constructor({ titular, banco, documento }) {
    super(titular);
    this.#banco = String(banco ?? "");
    this.#documento = String(documento ?? "").trim();
  }

  get nombre() {
    return "PSE";
  }

  //  PSE solo funciona pa colombia

  admitePais(pais) {
    return pais.esColombia;
  }

  validar() {
    const errores = super.validar();
    if (!PagoPSE.BANCOS.includes(this.#banco)) errores.push("Selecciona tu banco");
    if (!/^\d{6,10}$/.test(this.#documento)) errores.push("El documento debe tener entre 6 y 10 dígitos");
    return errores;
  }

  detalle() {
    return `Débito desde ${this.#banco}`;
  }
}
