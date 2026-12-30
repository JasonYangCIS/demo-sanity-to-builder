const TOKEN = /([,\s]*)\{firstName\}/g;

/** Fills {firstName} in text fields. Without a name, the token and its comma are dropped. */
export function personalizeText<T extends object>(props: T, firstName: string | null): T {
  return Object.fromEntries(
    Object.entries(props).map(([key, value]) => [
      key,
      typeof value === "string"
        ? value.replace(TOKEN, (_, before: string) => (firstName ? `${before}${firstName}` : ""))
        : value,
    ]),
  ) as T;
}
