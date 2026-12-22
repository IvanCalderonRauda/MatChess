/**
 * Valida que una URL de retorno sea una ruta interna segura.
 *
 * Evita open redirect: solo se acepta una ruta que empiece con una única "/",
 * que no empiece con "//" (protocol-relative), que no contenga "://" ni barras
 * invertidas ni caracteres de control.
 */
export function isSafeReturnUrl(
  value: string | null | undefined,
): value is string {
  if (typeof value !== 'string' || value.length === 0) {
    return false;
  }

  if (!value.startsWith('/')) {
    return false;
  }

  if (value.startsWith('//')) {
    return false;
  }

  if (value.includes('://') || value.includes('\\')) {
    return false;
  }

  // eslint-disable-next-line no-control-regex
  return !/[\u0000-\u001f\u007f]/.test(value);
}

/**
 * Solo se muestran fotos de perfil con URL https. Evita esquemas inseguros.
 */
export function isSafePictureUrl(
  value: string | null | undefined,
): value is string {
  return typeof value === 'string' && value.startsWith('https://');
}
