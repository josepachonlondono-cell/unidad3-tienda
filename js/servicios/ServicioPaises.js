import { Pais } from "../modelo/Pais.js";

//   consumo CountriesNou  un endpoint trae la moneda de cada país, el otro las coordenadas
export class ServicioPaises {
  static URL_MONEDAS = "https://countriesnow.space/api/v0.1/countries/currency";
  static URL_POSICIONES = "https://countriesnow.space/api/v0.1/countries/positions";

  #paises = null;

  async obtenerPaises() {
    if (this.#paises) return this.#paises;

    //  pido los dos al tiempo, no uno tras otro
    const [monedas, posiciones] = await Promise.all([
      this.#pedir(ServicioPaises.URL_MONEDAS),
      this.#pedir(ServicioPaises.URL_POSICIONES)
    ]);

    const coordenadas = new Map(posiciones.map((p) => [p.iso2, p]));
    // nombres en español  sin otra api, el navegador ya los trae


    const nombres = new Intl.DisplayNames(["es"], { type: "region" });
    const vistos = new Set();
    const paises = [];

    for (const item of monedas) {
      const posicion = coordenadas.get(item.iso2);


      //   sin coordenadas o sin moneda no puedo cotizar ni convertir,  lo salto
      if (!posicion || !item.currency || vistos.has(item.iso2)) continue;
      vistos.add(item.iso2);

      let nombre;
      try {
        nombre = nombres.of(item.iso2);
      } catch {
        nombre = item.name;
      }

      paises.push(new Pais({
        codigo: item.iso2,
        nombre,
        moneda: item.currency,
        latitud: posicion.lat,
        longitud: posicion.long
      }));
    }



    paises.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    this.#paises = paises;
    return paises;
  }

  async #pedir(url) {
    // si en 10 segun2 no responde corto,  así la tienda no se queda cargando
    const respuesta = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!respuesta.ok) throw new Error(`CountriesNow respondió ${respuesta.status}`);
    const json = await respuesta.json();
    if (json.error) throw new Error(json.msg || "CountriesNow devolvió un error");
    return json.data;
  }
}
