export class CotizadorEnvio {
 
  //  bodega en Medellín
  static ORIGEN = { latitud: 6.25, longitud: -75.56 };

  static NACIONAL = { base: 9000, porKiloAdicional: 3000, gratisDesde: 150000 };

  //   las bandas las inventé yo mirando más o menos lo q cobran las transportadoras, ojo
  static BANDAS_INTERNACIONALES = [
    { hastaKm: 3000, zona: "Internacional cercana", base: 60000, porKilo: 20000 },
    { hastaKm: 7000, zona: "Internacional media", base: 90000, porKilo: 30000 },
    { hastaKm: 11000, zona: "Internacional lejana", base: 120000, porKilo: 38000 },
    { hastaKm: Infinity, zona: "Internacional muy lejana", base: 150000, porKilo: 45000 }
  ];

  cotizar(pais, pesoKg, subtotal) {
    if (!(pesoKg > 0)) throw new RangeError("No hay productos para cotizar el envío");

    //  cobro por kilo completo,   1,2 kg se cobra como 2
    const kilos = Math.ceil(pesoKg);

    if (pais.esColombia) {
      const { base, porKiloAdicional, gratisDesde } = CotizadorEnvio.NACIONAL;
      if (subtotal >= gratisDesde) {
        return { zona: "Nacional", distanciaKm: 0, kilos, valor: 0, gratis: true };
      }
      return { zona: "Nacional", distanciaKm: 0, kilos, valor: base + (kilos - 1) * porKiloAdicional, gratis: false };
    }

    const distanciaKm = Math.round(this.#distanciaKm(CotizadorEnvio.ORIGEN, pais));
    const banda = CotizadorEnvio.BANDAS_INTERNACIONALES.find((b) => distanciaKm <= b.hastaKm);
    return { zona: banda.zona, distanciaKm, kilos, valor: banda.base + kilos * banda.porKilo, gratis: false };
  }

  // distancia en línea recta  entre dos coordenadas :)
  #distanciaKm(a, b) {
    const radio = 6371;
    const rad = (grados) => (grados * Math.PI) / 180;
    const dLat = rad(b.latitud - a.latitud);
    const dLon = rad(b.longitud - a.longitud);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitud)) * Math.cos(rad(b.latitud)) * Math.sin(dLon / 2) ** 2;
    return 2 * radio * Math.asin(Math.sqrt(h));
  }
}
