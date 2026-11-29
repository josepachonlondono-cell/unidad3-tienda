const PESOS = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

export function formatoCOP(valor) {
  return PESOS.format(valor);
}

//    si el navegador no conoce el código de la moneda  muestro el número y el código y ya
export function formatoMoneda(valor, codigo) {
  try {
    return new Intl.NumberFormat("es-CO", { style: "currency", currency: codigo }).format(valor);
  } catch {
    return `${valor.toFixed(2)} ${codigo}`;
  }
}
