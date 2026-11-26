import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <h3 className="text-lg font-semibold">ShopSphere</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            A full-stack e-commerce MVP built with Next.js, Drizzle, PostgreSQL, and Better Auth.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Shop</h4>
          <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
            <li><Link href="/products" className="hover:text-foreground">All Products</Link></li>
            <li><Link href="/categories" className="hover:text-foreground">Categories</Link></li>
            <li><Link href="/cart" className="hover:text-foreground">Cart</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Account</h4>
          <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
            <li><Link href="/account" className="hover:text-foreground">My Account</Link></li>
            <li><Link href="/my-orders" className="hover:text-foreground">My Orders</Link></li>
            <li><Link href="/wishlist" className="hover:text-foreground">Wishlist</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Support</h4>
          <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
            <li><Link href="/returns" className="hover:text-foreground">Returns</Link></li>
            <li><span className="text-muted-foreground">support@shopsphere.dev</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t py-4 text-center text-xs text-muted-foreground">
        © 2026 ShopSphere. All rights reserved.
      </div>
    </footer>
  );
}
