export type Role = "admin" | "manager" | "customer";

export type ProductStatus = "active" | "inactive" | "archived";
export type OrderStatus = "pending" | "paid" | "shipped" | "cancelled";

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryEvent {
  id: string;
  productId: string;
  delta: number;
  reason: string;
  actorId: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  resource: string;
  resourceId?: string;
  actorId?: string;
  ip?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface PlatformStore {
  users: User[];
  products: Product[];
  orders: Order[];
  inventoryEvents: InventoryEvent[];
  auditLogs: AuditLog[];
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface AuthTokenPayload {
  sub: string;
  email: string;
  name: string;
  role: Role;
  type: "access" | "refresh";
}
