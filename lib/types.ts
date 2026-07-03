export type Product = {
  id: string;
  created_at: string;

  product_name: string;
  style_no: string | null;
  brand: string | null;

  price: number;
  moq: number;

  colors: string[] | null;
  sizes: string[] | null;
  fabric: string | null;
  fit: string | null;

  description: string | null;

  dispatch_time: string | null;
  shipping_info: string | null;

  pieces_per_box: number | null;
  mixed_sizes_available: boolean;
  gst_bill_available: boolean;

  seller_name: string | null;
  seller_location: string | null;
  seller_phone: string | null;
  seller_whatsapp: string | null;

  image_urls: string[] | null;
};

export const FIT_OPTIONS = ["Regular", "Slim", "Loose", "Oversized"] as const;
export const SIZE_OPTIONS = ["S", "M", "L", "XL", "XXL"] as const;
