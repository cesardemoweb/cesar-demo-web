"use client";

import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronRight,
  Minus,
  PackageCheck,
  Plus,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Truck
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { categories, products as fallbackProducts } from "@/lib/demo-data";
import {
  createDemoOrder,
  fetchDemoProducts,
  isSupabaseConfigured
} from "@/lib/supabase-demo";
import type { Product } from "@/lib/types";

type SortMode = "featured" | "price-low" | "price-high" | "rating";

const formatEgp = (value: number) =>
  new Intl.NumberFormat("en-EG", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 0
  }).format(value);

export function Storefront() {
  const [products, setProducts] = useState<Product[]>(fallbackProducts);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState<SortMode>("featured");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [activeProduct, setActiveProduct] = useState<Product>(fallbackProducts[0]);
  const [orderMessage, setOrderMessage] = useState("");
  const [lastTrackingCode, setLastTrackingCode] = useState("");
  const [dataMessage, setDataMessage] = useState(
    isSupabaseConfigured ? "Loading live products..." : "Using local product data."
  );

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      if (!isSupabaseConfigured) return;

      try {
        const remoteProducts = await fetchDemoProducts();
        if (!isMounted || !remoteProducts?.length) return;
        setProducts(remoteProducts);
        setActiveProduct(remoteProducts[0]);
        setDataMessage("Live product catalog loaded.");
      } catch (error) {
        console.error("Supabase product load failed", error);
        if (isMounted) {
          setDataMessage("Live catalog unavailable. Showing local products.");
        }
      }
    }

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = products.filter((product) => {
      const matchesCategory = category === "All" || product.category === category;
      const matchesQuery =
        !normalizedQuery ||
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.summary.toLowerCase().includes(normalizedQuery) ||
        product.category.toLowerCase().includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });

    return [...filtered].sort((a, b) => {
      if (sort === "price-low") return a.price - b.price;
      if (sort === "price-high") return b.price - a.price;
      if (sort === "rating") return b.rating - a.rating;
      return Number(Boolean(b.badge)) - Number(Boolean(a.badge));
    });
  }, [category, products, query, sort]);

  const cartLines = useMemo(
    () =>
      Object.entries(cart)
        .map(([productId, quantity]) => {
          const product = products.find((item) => item.id === productId);
          return product ? { product, quantity } : null;
        })
        .filter(Boolean) as Array<{ product: Product; quantity: number }>,
    [cart, products]
  );

  const subtotal = cartLines.reduce(
    (totalValue, line) => totalValue + line.product.price * line.quantity,
    0
  );
  const deliveryFee = subtotal >= 1500 || subtotal === 0 ? 0 : 85;
  const total = subtotal + deliveryFee;
  const cartCount = cartLines.reduce((totalItems, line) => totalItems + line.quantity, 0);

  const addToCart = (product: Product) => {
    setCart((current) => ({
      ...current,
      [product.id]: Math.min((current[product.id] || 0) + 1, product.stock)
    }));
    setOrderMessage("");
  };

  const updateQuantity = (productId: string, nextQuantity: number) => {
    setCart((current) => {
      if (nextQuantity <= 0) {
        const { [productId]: _removed, ...rest } = current;
        return rest;
      }

      return {
        ...current,
        [productId]: nextQuantity
      };
    });
  };

  const submitOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!cartLines.length) return;

    const formData = new FormData(event.currentTarget);

    try {
      const result = await createDemoOrder({
        customerName: String(formData.get("name") || ""),
        phone: String(formData.get("phone") || ""),
        area: String(formData.get("area") || ""),
        subtotal,
        deliveryFee,
        total,
        items: cartLines.map(({ product, quantity }) => ({
          productId: product.id,
          productName: product.name,
          unitPrice: product.price,
          quantity
        }))
      });

      setCart({});
      setLastTrackingCode(
        result.mode === "supabase" ? result.trackingCode : result.orderId.slice(0, 8).toUpperCase()
      );
      setOrderMessage(
        result.mode === "supabase"
          ? `Order received. Tracking ref: ${result.trackingCode}`
          : `Order received locally. Tracking ref: ${result.orderId.slice(0, 8).toUpperCase()}`
      );
    } catch (error) {
      console.error("Order failed", error);
      setOrderMessage("Order could not be saved. Please try again.");
    }
  };

  return (
    <main className="storefront">
      <header className="topbar">
        <a className="brand" href="#catalog" aria-label="AutoCare home">
          <span className="brand-mark">A</span>
          <span>
            <strong>AutoCare</strong>
            <small>Automotive accessories store</small>
          </span>
        </a>

        <label className="search-box">
          <Search size={18} aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products, kits, lighting..."
          />
        </label>

        <nav className="top-actions" aria-label="Store sections">
          <a href="#catalog">Catalog</a>
          <a href="#cart">Cart</a>
          <Link href="/track">Track</Link>
          <Link href="/operations">Ops</Link>
          <a href="#checkout">Checkout</a>
          <span className="cart-pill" aria-label={`${cartCount} items in cart`}>
            <ShoppingCart size={17} aria-hidden="true" />
            {cartCount}
          </span>
        </nav>
      </header>

      <section className="spotlight" aria-label="Featured product">
        <div className="spotlight-copy">
          <h1>Car-care essentials, ready for fast everyday orders.</h1>
          <p>
            Browse automotive accessories, add items to cart, and place an order with
            live catalog data.
          </p>
          <div className="spotlight-actions">
            <button className="primary-button" onClick={() => addToCart(activeProduct)}>
              <ShoppingCart size={18} aria-hidden="true" />
              Add spotlight item
            </button>
            <a className="secondary-link" href="#catalog">
              View catalog
              <ChevronRight size={17} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="spotlight-product">
          <div className="spotlight-image">
            <Image
              src={activeProduct.image}
              alt={activeProduct.name}
              width={320}
              height={240}
              priority
            />
          </div>
          <div className="spotlight-details">
            <span>{activeProduct.category}</span>
            <h2>{activeProduct.name}</h2>
            <p>{activeProduct.summary}</p>
            <strong>{formatEgp(activeProduct.price)}</strong>
          </div>
        </div>
      </section>

      <section className="workflow-strip" aria-label="Fulfillment summary">
        <div>
          <Truck size={19} aria-hidden="true" />
          <span>Same-day delivery workflow</span>
        </div>
        <div>
          <PackageCheck size={19} aria-hidden="true" />
          <span>Stock-aware product cards</span>
        </div>
        <div>
          <Sparkles size={19} aria-hidden="true" />
          <span>Supabase-ready data model</span>
        </div>
      </section>

      <div className="workspace">
        <aside className="filters" aria-label="Catalog filters">
          <div className="section-title">
            <SlidersHorizontal size={18} aria-hidden="true" />
            <h2>Filters</h2>
          </div>

          <div className="field-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option>All</option>
              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="sort">Sort</label>
            <select
              id="sort"
              value={sort}
              onChange={(event) => setSort(event.target.value as SortMode)}
            >
              <option value="featured">Featured first</option>
              <option value="price-low">Lowest price</option>
              <option value="price-high">Highest price</option>
              <option value="rating">Best rated</option>
            </select>
          </div>

          <div className="demo-note">
            <CheckCircle2 size={18} aria-hidden="true" />
            <p>{dataMessage} No private Cesar Store data is used.</p>
          </div>
        </aside>

        <section className="catalog" id="catalog" aria-label="Product catalog">
          <div className="catalog-heading">
            <div>
              <h2>Product catalog</h2>
              <p>{filteredProducts.length} products available for test orders</p>
            </div>
          </div>

          <div className="product-grid">
            {filteredProducts.map((product) => (
              <article
                className="product-card"
                key={product.id}
                onMouseEnter={() => setActiveProduct(product)}
              >
                <button
                  className="product-media"
                  onClick={() => setActiveProduct(product)}
                  aria-label={`Preview ${product.name}`}
                >
                  {product.badge ? <span className="badge">{product.badge}</span> : null}
                  <Image src={product.image} alt="" width={240} height={180} />
                </button>

                <div className="product-body">
                  <div>
                    <span className="category-label">{product.category}</span>
                    <h3>{product.name}</h3>
                    <p>{product.summary}</p>
                  </div>

                  <ul>
                    {product.features.slice(0, 2).map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>

                  <div className="product-footer">
                    <div className="price-block">
                      <strong>{formatEgp(product.price)}</strong>
                      {product.compareAt ? <span>{formatEgp(product.compareAt)}</span> : null}
                    </div>
                    <button className="icon-button" onClick={() => addToCart(product)}>
                      <Plus size={18} aria-hidden="true" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <aside className="cart-panel" id="cart" aria-label="Cart summary">
          <div className="section-title">
            <ShoppingCart size={18} aria-hidden="true" />
            <h2>Cart</h2>
          </div>

          {cartLines.length ? (
            <div className="cart-lines">
              {cartLines.map(({ product, quantity }) => (
                <div className="cart-line" key={product.id}>
                  <Image src={product.image} alt="" width={58} height={48} />
                  <div>
                    <strong>{product.name}</strong>
                    <span>{formatEgp(product.price)}</span>
                  </div>
                  <div className="qty-controls">
                    <button
                      aria-label={`Decrease ${product.name}`}
                      onClick={() => updateQuantity(product.id, quantity - 1)}
                    >
                      <Minus size={14} aria-hidden="true" />
                    </button>
                    <span>{quantity}</span>
                    <button
                      aria-label={`Increase ${product.name}`}
                      onClick={() => updateQuantity(product.id, quantity + 1)}
                    >
                      <Plus size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <button
                    className="remove-button"
                    aria-label={`Remove ${product.name}`}
                    onClick={() => updateQuantity(product.id, 0)}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-cart">
              <ShoppingCart size={28} aria-hidden="true" />
              <p>Your cart is empty.</p>
            </div>
          )}

          <div className="totals">
            <div>
              <span>Subtotal</span>
              <strong>{formatEgp(subtotal)}</strong>
            </div>
            <div>
              <span>Delivery</span>
              <strong>{deliveryFee ? formatEgp(deliveryFee) : "Free"}</strong>
            </div>
            <div className="grand-total">
              <span>Total</span>
              <strong>{formatEgp(total)}</strong>
            </div>
          </div>

          <form className="checkout" id="checkout" onSubmit={submitOrder}>
            <label>
              Name
              <input name="name" required placeholder="Customer name" />
            </label>
            <label>
              Phone
              <input name="phone" required placeholder="01000000000" />
            </label>
            <label>
              Area
              <input name="area" required placeholder="Nasr City" />
            </label>
            <button className="primary-button" type="submit" disabled={!cartLines.length}>
              Place order
            </button>
          </form>

          {orderMessage ? (
            <div className="success-message" role="status">
              <CheckCircle2 size={18} aria-hidden="true" />
              <span>{orderMessage}</span>
              {lastTrackingCode ? (
                <Link href={`/track?ref=${encodeURIComponent(lastTrackingCode)}`}>
                  Track order
                </Link>
              ) : null}
            </div>
          ) : null}
        </aside>
      </div>
    </main>
  );
}
