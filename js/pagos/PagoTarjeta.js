import { MedioPago } from "./MedioPago.js";

export class PagoTarjeta extends MedioPago {
  #numero;
  #vencimiento;
  #cvv;




  constructor({ titular, numero, vencimiento, cvv }) {
    super(titular);
    //  quito espacios y guiones q la gente escribe
    this.#numero = String(numero ?? "").replace(/[\s-]/g, "");
    this.#vencimiento = String(vencimiento ?? "").trim();
    this.#cvv = String(cvv ?? "").trim();
  }

  get nombre() {
    return "Tarjeta de crédito o débito";
  }



  get franquicia() {
    switch (this.#numero[0]) {
      case "4": return "Visa";
      case "5": return "Mastercard";
      case "3": return "American Express";
      default: return "Tarjeta";
    }
  }



  validar() {
    const errores = super.validar();

    if (!/^\d{13,19}$/.test(this.#numero) || !PagoTarjeta.#pasaLuhn(this.#numero)) {
      errores.push("El número de tarjeta no es válido");
    }
    if (!this.#vigente()) errores.push("La fecha de vencimiento no es válida o la tarjeta está vencida");

    // amex usa 4 dígitos  en el cvv
    const largoCvv = this.franquicia === "American Express" ? 4 : 3;
    if (!new RegExp(`^\\d{${largoCvv}}$`).test(this.#cvv)) errores.push(`El código de seguridad debe tener ${largoCvv} dígitos`);

    return errores;
  }

  detalle() {
    return `${this.franquicia} terminada en ${this.#numero.slice(-4)}`;
  }

  //  MM/AA, vale hasta el último día de ese mes
  #vigente() {
    const partes = /^(\d{2})\/(\d{2})$/.exec(this.#vencimiento);
    if (!partes) return false;
    const mes = Number(partes[1]);
    const anio = 2000 + Number(partes[2]);
    if (mes < 1 || mes > 12) return false;
    const finDeMes = new Date(anio, mes, 0, 23, 59, 59);
    return finDeMes >= new Date();
  }

  
  //   algoritmo de Luhn,  el mismo q usan los bancos pa detectar números mal digitados


  static #pasaLuhn(numero) {
    let suma = 0;
    let duplicar = false;
    for (let i = numero.length - 1; i >= 0; i--) {
      let digito = Number(numero[i]);
      if (duplicar) {
        digito *= 2;
        if (digito > 9) digito -= 9;
      }
      suma += digito;
      duplicar = !duplicar;
    }
    return suma % 10 === 0;
  }
}
