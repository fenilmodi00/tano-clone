type JsonLdProps = {
  data: Record<string, unknown>;
};

/**
 * Serialises JSON-LD into the document. `<` is escaped so page copy can never
 * close the script element.
 */
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
