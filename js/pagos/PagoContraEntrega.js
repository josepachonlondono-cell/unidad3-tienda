import { MedioPago } from "./MedioPago.js";
import { ErrorValidacion } from "../modelo/ErrorValidacion.js";

export class PagoContraEntrega extends MedioPago {

  // tope q puso gerencia  pa no mandar mucho efectivo con el mensajero
  static TOPE = 600000;

  #telefono;

  constructor({ titular, telefono }) {
    super(titular);
    this.#telefono = String(telefono ?? "").replace(/\s/g, "");
  }

  get nombre() {
    return "Pago contra entrega";
  }

  get estadoInicial() {
    return "Pendiente: se paga al recibir";
  }

  admitePais(pais) {
    return pais.esColombia;
  }

  validar() {
    const errores = super.validar();
    //   celular colombiano,   10 dígitos y empieza por 3
    if (!/^3\d{9}$/.test(this.#telefono)) errores.push("Escribe un celular colombiano de 10 dígitos");
    return errores;
  }

  detalle() {
    return `Se cobra en efectivo al entregar. Contacto: ${this.#telefono}`;
  }

  
  //  aquí sí cambio pagar(), revisa el tope y después deja q el padre haga lo demás

  pagar(monto, pais) {
    if (monto > PagoContraEntrega.TOPE) {
      throw new ErrorValidacion([`El pago contra entrega admite pedidos de hasta ${PagoContraEntrega.TOPE.toLocaleString("es-CO")} COP`]);
    }
    return super.pagar(monto, pais);
  }
}
