// Types alignés sur l'API REST réelle de kossipo-server (src/server/services/*.js) — aucune
// logique métier n'est dupliquée ici, uniquement la forme des données échangées.

export type RoleCode = "super_admin" | "admin" | "gerant" | "caissier" | "serveur" | "cuisine" | "bar";

export interface Permissions {
  caisse: boolean;
  tables: boolean;
  prep: boolean;
  stock: boolean;
  stats: boolean;
  users: boolean;
  settings: boolean;
  logs: boolean;
  forceStockOverride: boolean;
  [key: string]: boolean | string | undefined;
}

export interface AuthUser {
  id: number;
  uuid?: string;
  name: string;
  roleCode: RoleCode;
  roleLabel: string;
  permissions: Permissions;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export interface User {
  id: number;
  uuid: string;
  name: string;
  active: boolean;
  must_change_password: number;
  created_at: string;
  role_code: RoleCode;
  role_label: string;
}

export interface Category {
  id: number;
  code: string;
  label: string;
  sort_order: number;
  active: number;
}

export interface ProductVariant {
  id: number;
  product_id: number;
  name: string;
  price_delta: number;
}

export interface Product {
  id: number;
  source_id: string | null;
  category_id: number;
  name: string;
  barcode: string | null;
  price_mode: "fixed" | "manual";
  base_price: number | null;
  vip_fixed_price: number | null;
  cost_price: number | null;
  tax_rate: number | null;
  photo: string | null;
  track_stock: number;
  active: number;
  variants: ProductVariant[];
}

export interface Zone {
  id: number;
  code: "dehors" | "vip_bas" | "vip_haut";
  label: string;
  is_vip: number;
}

export interface Seat {
  id: number;
  table_id: number;
  seat_number: number;
  status: "libre" | "en_cours" | "attente_paiement";
  opened_by: number | null;
}

export interface RestaurantTable {
  id: number;
  zone_id: number;
  code: string;
  seat_count: number;
  zone_code: Zone["code"];
  zone_label: string;
  is_vip: number;
  seats: Seat[];
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  variant_id: number | null;
  quantity: number;
  unit_price: number;
  note: string | null;
  prep_zone: "cuisine" | "bar" | null;
  prep_status: "nouveau" | "en_preparation" | "pret" | "servi";
}

export interface Order {
  id: number;
  table_id: number | null;
  seat_id: number | null;
  zone_id: number | null;
  order_type: "sur_place" | "emporter" | "livraison";
  status: "ouverte" | "envoyee" | "servie" | "encaissee" | "annulee";
  opened_by: number | null;
  created_at: string;
  items: OrderItem[];
}

export interface Payment {
  id: number;
  sale_id: number;
  method: "especes" | "wave" | "orange_money" | "mtn_money" | "carte";
  amount: number;
  cash_received: number | null;
  change_given: number | null;
}

export interface SaleItem {
  id: number;
  sale_id: number;
  product_id: number;
  name: string;
  quantity: number;
  unit_price: number;
}

export interface Sale {
  id: number;
  ticket_number: number;
  cashier_id: number;
  server_id: number | null;
  zone_id: number | null;
  table_id: number | null;
  order_type: string;
  subtotal: number;
  discount: number;
  total: number;
  status: "validee" | "annulee";
  created_at: string;
  items: SaleItem[];
  payments: Payment[];
}

export interface StockRow {
  id: number;
  product_id: number | null;
  ingredient_id: number | null;
  quantity: number;
  threshold: number;
  updated_at: string;
  product_name: string | null;
  ingredient_name: string | null;
}

export interface StockMovement {
  id: number;
  product_id: number | null;
  ingredient_id: number | null;
  kind:
    | "vente" | "ajustement" | "reception" | "inventaire" | "consommation_cuisine" | "consommation_bar"
    | "casse" | "perte" | "vol" | "retour_fournisseur" | "retour_client";
  delta: number | null;
  quantity_after: number;
  reason: string | null;
  reference: string | null;
  device: string | null;
  sale_id: number | null;
  created_at: string;
}

export interface TodayStats {
  revenue: { total: number; count: number };
  byHour: { hour: string; total: number }[];
  byServer: { server_id: number; total: number }[];
  byCashier: { cashier_id: number; total: number }[];
  topProducts: { name: string; qty: number }[];
}

export interface BackupEntry {
  name: string;
  size: number;
  date: string;
}

// Événements Socket.IO — mêmes noms que src/server/realtime/socket.js côté serveur
export type RealtimeEvent =
  | "order:created"
  | "order:updated"
  | "table:opened"
  | "table:closed"
  | "sale:created"
  | "payment:received"
  | "stock:updated"
  | "kitchen:ticket"
  | "bar:ticket"
  | "status:changed"
  | "user:created"
  | "user:updated"
  | "user:deleted"
  | "product:created"
  | "product:updated"
  | "product:deleted";
