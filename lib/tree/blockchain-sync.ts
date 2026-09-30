export function needsBlockchainSync(beVersion: number, chainVersion: number | null): boolean {
  if (chainVersion == null) return beVersion > 0;
  return beVersion !== chainVersion;
}
