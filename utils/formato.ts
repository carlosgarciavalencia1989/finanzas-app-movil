export function formatoCOP(valor: number) {
  const signo = valor < 0 ? '-' : '';
  const entero = Math.round(Math.abs(valor)).toString();
  const conPuntos = entero.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${signo}$${conPuntos}`;
}