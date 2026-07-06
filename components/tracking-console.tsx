"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { ArrowLeft, PackageSearch, Search } from "lucide-react";
import { trackPublicOrder, type PublicOrder } from "@/lib/supabase-demo";

const statusLabels: Record<string, string> = {
  received: "Received",
  confirmed: "Confirmed",
  packing: "Packing",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled"
};

export function TrackingConsole() {
  const searchParams = useSearchParams();
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const trackingCode = String(formData.get("trackingCode") || "");
    const phone = String(formData.get("phone") || "");

    setLoading(true);
    setMessage("");
    setOrder(null);

    try {
      const result = await trackPublicOrder(trackingCode, phone);
      if (!result) {
        setMessage("No matching order found. Check the tracking code and phone number.");
        return;
      }

      setOrder(result);
    } catch (error) {
      console.error("Track order failed", error);
      setMessage("Tracking is temporarily unavailable. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="console-page">
      <section className="console-shell">
        <Link className="back-link" href="/">
          <ArrowLeft size={17} aria-hidden="true" />
          Back to store
        </Link>

        <div className="console-heading">
          <PackageSearch size={28} aria-hidden="true" />
          <div>
            <h1>Track your order</h1>
            <p>Use your tracking reference and phone number to view the latest status.</p>
          </div>
        </div>

        <form className="lookup-form" onSubmit={submit}>
          <label>
            Tracking reference
            <input
              name="trackingCode"
              required
              placeholder="A1B2C3D4"
              defaultValue={searchParams.get("ref") || ""}
            />
          </label>
          <label>
            Phone number
            <input name="phone" required placeholder="01000000000" />
          </label>
          <button className="primary-button" type="submit" disabled={loading}>
            <Search size={17} aria-hidden="true" />
            {loading ? "Checking..." : "Track order"}
          </button>
        </form>

        {message ? <div className="notice-message">{message}</div> : null}

        {order ? (
          <article className="order-detail-card">
            <div className="order-detail-head">
              <div>
                <span>Tracking ref</span>
                <strong>{order.tracking_code}</strong>
              </div>
              <div className={`status-chip status-${order.status}`}>
                {statusLabels[order.status] || order.status}
              </div>
            </div>

            <p className="customer-message">{order.customer_message}</p>

            <div className="order-detail-grid">
              <div>
                <span>Customer</span>
                <strong>{order.customer_name}</strong>
              </div>
              <div>
                <span>Area</span>
                <strong>{order.area}</strong>
              </div>
              <div>
                <span>Total</span>
                <strong>EGP {order.total.toLocaleString("en-EG")}</strong>
              </div>
            </div>

            <div className="order-items-list">
              {order.items.map((item) => (
                <div key={`${item.productName}-${item.quantity}`}>
                  <span>
                    {item.productName} x {item.quantity}
                  </span>
                  <strong>EGP {(item.unitPrice * item.quantity).toLocaleString("en-EG")}</strong>
                </div>
              ))}
            </div>
          </article>
        ) : null}
      </section>
    </main>
  );
}
