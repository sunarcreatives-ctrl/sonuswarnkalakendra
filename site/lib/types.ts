export type Category = {
  id: string;
  name: string;
  thumbnail_url: string | null;
  sort_order: number;
};

export type Product = {
  id: string;
  name: string;
  description: string | null;
  category_id: string | null;
  price: number | null;
  show_price: boolean;
  image_url: string | null;
  is_published: boolean;
  sort_order: number;
  created_at: string;
};

export type Settings = {
  id: number;
  shop_name: string | null;
  logo_url: string | null;
  phone_number: string | null;
  whatsapp_number: string | null;
  address: string | null;
  maps_url: string | null;
  instagram_url: string | null;
  opening_hours: string | null;
  homepage_tagline: string | null;
  homepage_description: string | null;
  footer_text: string | null;
};
