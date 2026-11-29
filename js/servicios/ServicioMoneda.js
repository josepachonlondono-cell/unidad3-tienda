// ExchangeRate-API, tasas con base COP
export class ServicioMoneda {
  static URL = "https://open.er-api.com/v6/latest/COP";

  #tasas = null;
  #actualizado = null;

  async convertir(montoCOP, codigoMoneda) {
    if (codigoMoneda === "COP") return { moneda: "COP", tasa: 1, total: montoCOP, actualizado: null };

    await this.#cargarTasas();
    const tasa = this.#tasas[codigoMoneda];
    if (tasa === undefined) throw new Error(`No hay tasa de cambio para ${codigoMoneda}`);

    return { moneda: codigoMoneda, tasa, total: montoCOP * tasa, actualizado: this.#actualizado };
       }

  //   las tasas cambian una vez al día, con pedirlas una vez por visita alcanza.

  async #cargarTasas() {
    if (this.#tasas) return;
    const respuesta = await fetch(ServicioMoneda.URL, { signal: AbortSignal.timeout(10000) });
    if (!respuesta.ok) throw new Error(`ExchangeRate-API respondió ${respuesta.status}`);
    const json = await respuesta.json();
    if (json.result !== "success") throw new Error("ExchangeRate-API no devolvió las tasas");
    this.#tasas = json.rates;
    this.#actualizado = new Date(json.time_last_update_unix * 1000);
  }
}
