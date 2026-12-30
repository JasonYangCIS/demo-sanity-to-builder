/** What a page's content asks to know about the visitor. */
export function personalizationNeeds(content: unknown): { attributes: Set<string>; firstName: boolean } {
  const attributes = new Set<string>();
  let firstName = false;
  const walk = (node: unknown) => {
    if (typeof node === "string") firstName ||= node.includes("{firstName}");
    if (!node || typeof node !== "object") return;
    const component = (node as { component?: { name?: string; options?: { variants?: unknown } } }).component;
    if (component?.name === "PersonalizationContainer" && Array.isArray(component.options?.variants)) {
      for (const variant of component.options.variants as { query?: { property?: string }[] }[]) {
        for (const rule of variant?.query ?? []) if (rule.property) attributes.add(rule.property);
      }
    }
    Object.values(node).forEach(walk);
  };
  walk(content);
  return { attributes, firstName };
}
