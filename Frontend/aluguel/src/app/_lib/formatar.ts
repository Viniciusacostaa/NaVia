const moedaBRL = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

/** Formata um valor numérico como moeda brasileira, ex.: 220 → "R$ 220,00". */
export function formatarPreco(valor: number | string | null | undefined): string {
  const numero = Number(valor)
  return moedaBRL.format(Number.isFinite(numero) ? numero : 0)
}
