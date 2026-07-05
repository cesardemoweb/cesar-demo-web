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
  if (!supabase) return { mode: "local" as const };

  const { data: createdOrder, error: orderError } = await supabase
    .from("demo_orders")
    .insert({
      customer_name: order.customerName,
      phone: order.phone,
      area: order.area,
      subtotal: order.subtotal,
      delivery_fee: order.deliveryFee,
      total: order.total
    })
    .select("id")
    .single();

  if (orderError) throw orderError;

  const { error: itemsError } = await supabase.from("demo_order_items").insert(
    order.items.map((item) => ({
      order_id: createdOrder.id,
      product_id: item.productId,
      product_name: item.productName,
      unit_price: item.unitPrice,
      quantity: item.quantity
    }))
  );

  if (itemsError) throw itemsError;

  return { mode: "supabase" as const, orderId: createdOrder.id as string };
}
