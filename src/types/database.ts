export type Role = "seller" | "admin";
export type ListingStatus = "pending" | "approved" | "rejected" | "draft";
export type Car = {
  id: string; seller_id: string; title: string; brand: string; model: string;
  year: number; price: number; mileage: number; fuel: string; transmission: string;
  body_type: string; condition: string; location: string; description: string;
  images: string[]; status: ListingStatus; created_at: string;
};
export type Profile = { id: string; email: string; full_name: string | null; role: Role };
