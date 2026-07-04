export type Product = {
  id: string;
  created_at: string;

  product_name: string;

  price: number;
  moq: number;

  colors: string[] | null;
  sizes: string[] | null;
  fabric: string | null;
  fit: string | null;

  dispatch_time: string | null;
  shipping_info: string | null;

  seller_name: string | null; // Company Name
  seller_location: string | null; // City & State
  seller_phone: string | null; // Number
  seller_whatsapp: string | null;
  business_type: string | null; // Manufacturer | Wholesaler | Importer

  image_urls: string[] | null;

  // Legacy columns kept in the DB but no longer collected in the form.
  style_no?: string | null;
  brand?: string | null;
  description?: string | null;
  pieces_per_box?: number | null;
  mixed_sizes_available?: boolean;
  gst_bill_available?: boolean;
};

export const PRODUCT_BUCKET = "product-images";

export const FIT_OPTIONS = ["Regular", "Slim", "Loose", "Oversized"] as const;
export const SIZE_OPTIONS = ["S", "M", "L", "XL", "XXL"] as const;
export const BUSINESS_TYPE_OPTIONS = [
  "Manufacturer",
  "Wholesaler",
  "Importer",
] as const;
