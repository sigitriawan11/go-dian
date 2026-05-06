import { OrderStatus, PayStatus, PaymentStatus } from "@prisma/client";

export type { OrderStatus, PayStatus, PaymentStatus };

export interface OrderWithRelations {
  id: string;
  employeeId: string;
  vendorId: string;
  items: string | null;
  price: string | null;
  status: OrderStatus;
  paymentStatus: PayStatus;
  notes: string | null;
  orderedAt: string;
  updatedAt: string;
  employee: {
    id: string;
    name: string;
    email: string;
  };
  vendor: {
    id: string;
    name: string;
    location: string;
  };
  payment?: {
    id: string;
    proofUrl: string | null;
    status: PaymentStatus;
    amount: string;
  } | null;
}

export interface EmployeeWithOrderCount {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  balance: string;
  createdAt: string;
  updatedAt: string;
  _count: {
    orders: number;
  };
}

export interface VendorWithOrderCount {
  id: string;
  name: string;
  location: string;
  phone: string | null;
  address: string | null;
  createdAt: string;
  updatedAt: string;
  _count: {
    orders: number;
  };
}

export interface PaymentWithRelations {
  id: string;
  orderId: string;
  proofUrl: string | null;
  status: PaymentStatus;
  amount: string;
  verifiedAt: string | null;
  createdAt: string;
  order: {
    id: string;
    employee: {
      id: string;
      name: string;
    };
  };
}

export interface ApiResponse<T> {
  data: T;
  error?: string;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
  };
}

export interface StatCardData {
  totalOrders: number;
  pendingOrders: number;
  unpaidAmount: number;
  unpaidCount: number;
  totalBalance: number;
  employeeCount: number;
}

export interface OrdersPerDay {
  day: string;
  count: number;
}

export interface PaymentDistribution {
  paid: number;
  unpaid: number;
  pending: number;
  verified: number;
}
