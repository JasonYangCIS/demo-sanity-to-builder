"use client";

export type Attributes = Record<string, string | boolean>;

/**
 * Builder picks a variant with a script in the server HTML that reads this cookie,
 * so it is written by a script that runs first. That way a first visit sees the
 * right variant without a flash of the default.
 */
export default function VisitorAttributes({ attributes }: { attributes: Attributes }) {
  // The cookie holds raw JSON, so characters that would end it are removed.
  const safe = Object.fromEntries(
    Object.entries(attributes).map(([key, value]) => [
      key,
      typeof value === "string" ? value.replace(/[;<>\r\n]/g, "") : value,
    ]),
  );
  const script = `(function(){var n="builder.userAttributes",m=document.cookie.match(/(?:^|; )builder\\.userAttributes=([^;]*)/),o={};try{o=JSON.parse(m[1])}catch(e){}document.cookie=n+"="+JSON.stringify(Object.assign(o,${JSON.stringify(safe)}))+"; path=/; SameSite=Lax"})()`;
  // Set as HTML so React doesn't try to run it again on the client.
  return <div hidden suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `<script>${script}</script>` }} />;
}
