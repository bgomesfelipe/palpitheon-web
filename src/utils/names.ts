/**
 * Nome de outro jogador no meio do texto, entre aspas simples: "Palpites de ‘fulano’".
 * No ranking e no card do jogador, o nome aparece sozinho, sem aspas.
 */
export function quoted(userName: string): string {
  return `‘${userName}’`
}
