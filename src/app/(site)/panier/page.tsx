import type { Metadata } from "next";
import { CartLines } from "@/components/cart/cart-lines";

export const metadata: Metadata = { title: "Panier", robots: { index: false } };

export default function CartPage() {
  return (
    <div className="container-site max-w-2xl py-10 md:py-14">
      <h1 className="mb-6 text-4xl sm:text-5xl">Mon panier</h1>
      <CartLines />
    </div>
  );
}
