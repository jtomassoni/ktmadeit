export function ShopSearchForm({
  defaultQuery = "",
  id = "shop-search",
  showLabel = false,
}: {
  defaultQuery?: string;
  id?: string;
  showLabel?: boolean;
}) {
  return (
    <form action="/shop" method="get" role="search" className="space-y-3">
      <label
        htmlFor={id}
        className={showLabel ? "block text-sm text-espresso/70" : "sr-only"}
      >
        Search the shop
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id={id}
          name="q"
          type="search"
          defaultValue={defaultQuery}
          placeholder="Cookies, spatulas, journal notes"
          className="h-11 min-w-0 flex-1 border border-forest/20 bg-white px-3 text-espresso outline-none focus-visible:border-forest"
        />
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center bg-forest px-5 text-cream"
        >
          Search
        </button>
      </div>
    </form>
  );
}
