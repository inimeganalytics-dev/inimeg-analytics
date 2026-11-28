import type { Metadata } from "next";
import { CartPageView } from "@/components/store/cart-page";

export const metadata: Metadata = { title: "Carrito", robots: { index: false } };

export default function CartPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="label-mono">Paso 1 de 3</p>
      <h1 className="mb-8 mt-2 text-4xl font-semibold tracking-tight">Tu carrito</h1>
      <CartPageView />
    </div>
  );
}
