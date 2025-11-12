import { InertiaLinkProps } from '@inertiajs/react';
import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    href: NonNullable<InertiaLinkProps['href']>;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    sidebarOpen: boolean;
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    role: 'ADMIN' | 'CUSTOMER';
    created_at: string;
    updated_at: string;
    [key: string]: unknown; // This allows for additional properties...
}

export interface Category {
    id: number;
    name: string;
    created_at: string;
    updated_at: string;
}

export interface Product {
    id: number;
    category_id: number;
    name: string;
    description: string;
    company: string;
    price: number;
    stock: number;
    image: string;
    created_at: string;
    updated_at: string;

    // Relation
    category: Category;
}

export interface Order {
    id: number;
    user_id: number;
    address: string;
    phone: string;
    postal_code: string;
    status: "PENDING" | "PAID" | "FAILED";
    url?: string;
    total: number;
    payment_method?: string;
    payment_channel?: string;
    created_at: string;
    updated_at: string;

    // Relation
    items: OrderItem[];
}

export interface OrderItem {
    id: number;
    order_id: number;
    product_id: number;
    quantity: number;
    created_at: string;
    updated_at: string;

    // Relation
    product: Product;
}