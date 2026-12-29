export function SimplePage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-heading text-4xl">{title}</h1>
      <div className="mt-6 space-y-4 text-espresso/85 leading-7">{children}</div>
    </article>
  );
}
