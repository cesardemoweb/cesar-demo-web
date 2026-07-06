import { createClient } from "@supabase/supabase-js";
import type { Product } from "@/lib/types";

type ProductRow = {
  id: string;
  name: string;
  category: Product["category"];
  price: number;
  compare_at: number | null;
  rating: number;
  stock: number;
  image: string;
  summary: string;
  features: string[];
  badge: string | null;
};

export type DemoOrderInput = {
  customerName: string;
  phone: string;
  area: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  items: Array<{
    productId: string;
    productName: string;
    unitPrice: number;
    quantity: number;
  }>;
};

export type OrderItemSummary = {
  productName: string;
  unitPrice: number;
  quantity: number;
};

export type PublicOrder = {
  id?: string;
  tracking_code: string;
  customer_name: string;
  phone: string;
  area: string;
  subtotal: number;
  delivery_fee: number;
  total: number;
  status: string;
  customer_message: string;
  created_at: string;
  updated_at: string;
  items: OrderItemSummary[];
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    })
  : null;

const mapProduct = (row: ProductRow): Product => ({
  id: row.id,
  name: row.name,
  category: row.category,
  price: row.price,
  compareAt: row.compare_at ?? undefined,
  rating: row.rating,
  stock: row.stock,
  image: row.image,
  summary: row.summary,
  features: row.features,
  badge: row.badge ?? undefined
});

export async function fetchDemoProducts() {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("products")
    .select("id,name,category,price,compare_at,rating,stock,image,summary,features,badge")
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data as ProductRow[]).map(mapProduct);
}

export async function createDemoOrder(order: DemoOrderInput) {
  const orderId = crypto.randomUUID();

  if (!supabase) return { mode: "local" as const, orderId };

  const { data, error } = await supabase.rpc("create_public_order", {
    p_customer_name: order.customerName,
    p_phone: order.phone,
    p_area: order.area,
    p_items: order.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity
    }))
  });

  if (error) throw error;

  const createdOrder = Array.isArray(data) ? data[0] : data;

  return {
    mode: "supabase" as const,
    orderId: createdOrder.order_id as string,
    trackingCode: createdOrder.tracking_code as string
  };
}

export async function trackPublicOrder(trackingCode: string, phone: string) {
  if (!supabase) return null;

  const { data, error } = await supabase.rpc("track_public_order", {
    p_tracking_code: trackingCode,
    p_phone: phone
  });

  if (error) throw error;
  return ((Array.isArray(data) ? data[0] : data) ?? null) as PublicOrder | null;
}

export async function listPublicOrders(operationsCode: string) {
  if (!supabase) return [];

  const { data, error } = await supabase.rpc("list_public_orders", {
    p_operations_code: operationsCode
  });

  if (error) throw error;
  return (data ?? []) as PublicOrder[];
}

export async function updatePublicOrderStatus(input: {
  operationsCode: string;
  orderId: string;
  status: string;
  customerMessage: string;
}) {
  if (!supabase) throw new Error("Supabase is not configured");

  const { data, error } = await supabase.rpc("update_public_order_status", {
    p_operations_code: input.operationsCode,
    p_order_id: input.orderId,
    p_status: input.status,
    p_customer_message: input.customerMessage
  });

  if (error) throw error;
  return Array.isArray(data) ? data[0] : data;
}
