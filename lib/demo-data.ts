import type { Product, ProductCategory } from "@/lib/types";

export const categories: ProductCategory[] = [
  "Care",
  "Lighting",
  "Interior",
  "Tools",
  "Emergency"
];

export const products: Product[] = [
  {
    id: "ceramic-wax-kit",
    name: "Ceramic Wax Starter Kit",
    category: "Care",
    price: 849,
    compareAt: 990,
    rating: 4.8,
    stock: 18,
    image: "/products/ceramic-wax.svg",
    summary: "Gloss protection kit for paint, chrome, and plastic trim.",
    features: ["Hydrophobic finish", "Two microfiber towels", "Weekend detail ready"],
    badge: "Best seller"
  },
  {
    id: "portable-tire-inflator",
    name: "Portable Tire Inflator",
    category: "Emergency",
    price: 1299,
    compareAt: 1540,
    rating: 4.7,
    stock: 11,
    image: "/products/tire-inflator.svg",
    summary: "Compact 12V inflator with preset pressure and night light.",
    features: ["Auto-stop PSI", "LED work light", "Fits sedan and SUV tires"],
    badge: "Road ready"
  },
  {
    id: "microfiber-detail-pack",
    name: "Microfiber Detail Pack",
    category: "Care",
    price: 420,
    rating: 4.9,
    stock: 36,
    image: "/products/microfiber.svg",
    summary: "Soft multi-surface cloth set for dashboard, glass, and paint.",
    features: ["Six-piece pack", "Lint-free weave", "Reusable wash cycle"]
  },
  {
    id: "led-headlight-pair",
    name: "LED Headlight Pair",
    category: "Lighting",
    price: 1775,
    compareAt: 2050,
    rating: 4.6,
    stock: 9,
    image: "/products/led-headlight.svg",
    summary: "Bright white headlight upgrade with clean beam pattern.",
    features: ["6000K output", "Aluminum heat sink", "Plug-and-play install"],
    badge: "Limited"
  },
  {
    id: "magnetic-phone-mount",
    name: "Magnetic Phone Mount",
    category: "Interior",
    price: 365,
    rating: 4.5,
    stock: 28,
    image: "/products/phone-mount.svg",
    summary: "Low-profile vent mount with a stable magnetic hold.",
    features: ["One-hand use", "360 degree angle", "Includes two metal plates"]
  },
  {
    id: "dashboard-cleaner",
    name: "Dashboard Cleaner",
    category: "Interior",
    price: 295,
    rating: 4.7,
    stock: 24,
    image: "/products/dashboard-cleaner.svg",
    summary: "Matte interior cleaner that leaves no greasy shine.",
    features: ["UV-safe finish", "Fresh citrus scent", "No residue formula"]
  },
  {
    id: "emergency-tool-set",
    name: "Emergency Tool Set",
    category: "Tools",
    price: 680,
    rating: 4.4,
    stock: 15,
    image: "/products/tool-set.svg",
    summary: "Compact glovebox kit for quick roadside fixes.",
    features: ["Cable ties", "Mini socket driver", "Reflective pouch"]
  },
  {
    id: "trunk-organizer",
    name: "Foldable Trunk Organizer",
    category: "Interior",
    price: 735,
    compareAt: 820,
    rating: 4.6,
    stock: 14,
    image: "/products/trunk-organizer.svg",
    summary: "Collapsible storage for cleaners, tools, and daily carry gear.",
    features: ["Non-slip base", "Three compartments", "Quick-fold design"]
  }
];
