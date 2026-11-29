const jsonStart = /^(?:\s|["[{\d-]|fa|nu|tr)/;

function stringifyLeaf(value: unknown): string {
  if (typeof value === "string") {
    if (jsonStart.test(value)) {
      try {
        return JSON.stringify(JSON.parse(value));
      } catch {
        return value;
      }
    }
    return value;
  }
  if (value === null) return "null";
  return String(value);
}

/**
 * Serialisasi search router.
 * Array ditulis sebagai key berulang (`ba_param=a&ba_param=b`), bukan JSON.
 * Signature OAuth Better Auth memverifikasi tiap nilai `ba_param` terpisah.
 */
export function stringifyRouterSearch(search: Record<string, unknown>): string {
  const params = new URLSearchParams();
  for (const key of Object.keys(search)) {
    const value = search[key];
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      if (value.length === 0) {
        params.set(key, "[]");
        continue;
      }
      for (const item of value) {
        if (item === undefined) continue;
        params.append(key, stringifyLeaf(item));
      }
      continue;
    }
    if (value !== null && typeof value === "object") {
      try {
        params.set(key, JSON.stringify(value));
      } catch {
        params.set(key, String(value));
      }
      continue;
    }
    params.set(key, stringifyLeaf(value));
  }
  const encoded = params.toString();
  return encoded ? `?${encoded}` : "";
}
