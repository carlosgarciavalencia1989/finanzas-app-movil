export function formatoCOP(valor: number) {
  const signo = valor < 0 ? '-' : '';
  const entero = Math.round(Math.abs(valor)).toString();
  const conPuntos = entero.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${signo}$${conPuntos}`;
}

export function abreviarCOP(valor: number) {
  if (valor >= 1000000) {
    const millones = (valor / 1000000).toFixed(1).replace('.0', '').replace('.', ',');
    return `$${millones}M`;
  }
  if (valor >= 1000) {
    return `$${Math.round(valor / 1000)}k`;
  }
  return `$${Math.round(valor)}`;
}