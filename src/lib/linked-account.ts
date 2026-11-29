export interface LinkedAccountRef {
  id: string;
  accountId: string;
  providerId: string;
}

/**
 * Better Auth `POST /unlink-account` matches `account.id` (row primary key).
 * `account.accountId` is the provider subject, for example a Google user id.
 */
export function linkedSocialProviderIds(
  accounts: ReadonlyArray<{ providerId?: string | null }>,
): Set<string> {
  const ids = new Set<string>();
  for (const account of accounts) {
    if (!account.providerId || account.providerId === "credential") continue;
    ids.add(account.providerId);
  }
  return ids;
}

export function resolveUnlinkAccountId(
  accounts: ReadonlyArray<Partial<LinkedAccountRef>>,
  provider: string,
): string | null {
  const matched = accounts.find((account) => account.providerId === provider);
  if (!matched?.id) return null;
  return matched.id;
}
