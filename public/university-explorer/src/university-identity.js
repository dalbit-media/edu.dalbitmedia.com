export function renderInstitutionSymbol(logo, escape) {
  if (!logo?.symbolPath) return '';
  if (!logo.symbolPath.startsWith('/src/logos/') || !logo.symbolPath.endsWith('.symbol.png')) {
    throw new Error(`Invalid institution symbol asset: ${logo.symbolPath}`);
  }
  const symbolPath = `/university-explorer${logo.symbolPath}`;
  return `<img class="school-symbol" data-official-logo src="${escape(symbolPath)}" alt="" width="64" height="64" loading="lazy" decoding="async" />`;
}
