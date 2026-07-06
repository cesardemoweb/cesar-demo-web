"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft, RefreshCcw, ShieldCheck } from "lucide-react";
import {
  listPublicOrders,
  updatePublicOrderStatus,
  type PublicOrder
} from "@/lib/supabase-demo";

const statuses = [
  "received",
  "confirmed",
  "packing",
  "out_for_delivery",
  "delivered",
  "cancelled"
];

const defaultMessages: Record<string, string> = {
  received: "Order received. We are reviewing your items.",
  confirmed: "Order confirmed. Our team is preparing your items.",
  packing: "Your order is being packed.",
  out_for_delivery: "Your order is out for delivery.",
  delivered: "Order delivered. Thank you for shopping with AutoCare.",
  cancelled: "Order cancelled. Please contact support for more information."
};

export function OperationsConsole() {
  const [operationsCode, setOperationsCode] = useState("");
  const [orders, setOrders] = useState<PublicOrder[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const loadOrders = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const result = await listPublicOrders(operationsCode);
      setOrders(result);
      setMessage(result.length ? "" : "No orders yet.");
    } catch (error) {
      console.error("List orders failed", error);
      setMessage("Could not load orders. Check the operations code.");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (order: PublicOrder, status: string) => {
    const customerMessage = defaultMessages[status] || order.customer_message;

    try {
      await updatePublicOrderStatus({
        operationsCode,
        orderId: order.id!,
        status,
        customerMessage
      });
      await loadOrders();
    } catch (error) {
      console.error("Update order failed", error);
      setMessage("Could not update order status.");
    }
  };

  return (
    <main className="console-page">
      <section className="console-shell console-shell-wide">
        <Link className="back-link" href="/">
          <ArrowLeft size={17} aria-hidden="true" />
          Back to store
        </Link>

        <div className="console-heading">
          <ShieldCheck size={28} aria-hidden="true" />
          <div>
            <h1>Operations console</h1>
            <p>Review incoming orders, move statuses, and publish customer messages.</p>
          </div>
        </div>

        <form className="lookup-form operations-form" onSubmit={loadOrders}>
          <label>
            Operations code
            <input
              value={operationsCode}
              onChange={(event) => setOperationsCode(event.target.value)}
              required
              placeholder="Enter operations code"
              type="password"
            />
          </label>
          <button className="primary-button" type="submit" disabled={loading}>
            <RefreshCcw size={17} aria-hidden="true" />
            {loading ? "Loading..." : "Load orders"}
          </button>
        </form>

        {message ? <div className="notice-message">{message}</div> : null}

        <div className="operations-list">
          {orders.map((order) => (
            <article className="operation-order-card" key={order.id}>
              <div className="operation-order-head">
                <div>
                  <span>{order.tracking_code}</span>
                  <h2>{order.customer_name}</h2>
                  <p>
                    {order.phone} · {order.area}
                  </p>
                </div>
                <strong>EGP {order.total.toLocaleString("en-EG")}</strong>
              </div>

              <div className="order-items-list">
                {order.items.map((item) => (
                  <div key={`${order.id}-${item.productName}`}>
                    <span>
                      {item.productName} x {item.quantity}
                    </span>
                    <strong>EGP {(item.unitPrice * item.quantity).toLocaleString("en-EG")}</strong>
                  </div>
                ))}
              </div>

              <div className="status-row">
                <select
                  value={order.status}
                  onChange={(event) => updateStatus(order, event.target.value)}
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
                <p>{order.customer_message}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
