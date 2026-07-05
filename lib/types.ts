export type ProductCategory =
  | "Care"
  | "Lighting"
  | "Interior"
  | "Tools"
  | "Emergency";

export type Product = {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  compareAt?: number;
  rating: number;
  stock: number;
  image: string;
  summary: string;
  features: string[];
  badge?: string;
};

export type CartLine = {
  product: Product;
  quantity: number;
};
