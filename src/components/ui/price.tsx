import { formatPrice } from "@/lib/commerce/money";

/** Prix avec prix barré éventuel, lisible correctement par les lecteurs d'écran. */
export function Price({ price, compareAt, className = "" }: { price: number; compareAt?: number; className?: string }) {
  const discounted = compareAt != null && compareAt > price;
  return (
    <span className={className}>
      {discounted && <span className="sr-only">Prix réduit : </span>}
      {formatPrice(price)}
      {discounted && (
        <>
          {" "}
          <s className="text-muted text-[0.8em]">
            <span className="sr-only">au lieu de </span>
            {formatPrice(compareAt)}
          </s>
        </>
      )}
    </span>
  );
}
