// User Types
export interface User {
    id: string;
    login_id: string;
    name: string;
    email: string;
    mobile?: string;
    role: 'inventory_manager' | 'warehouse_staff' | 'admin';
    avatar?: string;
    createdAt: string;
}

export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}

// Product Types
export interface Product {
    id: string;
    name: string;
    sku: string;
    category: Category;
    unitOfMeasure: string;
    stock: number;
    stockByLocation: StockLocation[];
    reorderingRules?: ReorderingRule;
    imageUrl?: string;
    createdAt: string;
    updatedAt: string;
}

export interface Category {
    id: string;
    name: string;
    description?: string;
}

export interface StockLocation {
    warehouseId: string;
    warehouseName: string;
    quantity: number;
}

export interface ReorderingRule {
    minQuantity: number;
    maxQuantity: number;
    reorderQuantity: number;
}

// Warehouse Types
export interface Warehouse {
    id: string;
    name: string;
    code: string;
    address: string;
    contactPerson?: string;
    phone?: string;
    isActive: boolean;
}

// Document Status
export type DocumentStatus = 'draft' | 'waiting' | 'ready' | 'done' | 'canceled';

export type DocumentType = 'receipt' | 'delivery' | 'internal' | 'adjustment';

// Receipt Types
export interface Receipt {
    id: string;
    referenceNumber: string;
    supplier: string;
    warehouseId: string;
    warehouseName: string;
    status: DocumentStatus;
    expectedDate: string;
    receivedDate?: string;
    items: ReceiptItem[];
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

export interface ReceiptItem {
    id: string;
    productId: string;
    productName: string;
    sku: string;
    quantityOrdered: number;
    quantityReceived: number;
    unitOfMeasure: string;
}

// Delivery Types
export interface Delivery {
    id: string;
    referenceNumber: string;
    customer: string;
    warehouseId: string;
    warehouseName: string;
    status: DocumentStatus;
    scheduledDate: string;
    deliveredDate?: string;
    items: DeliveryItem[];
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

export interface DeliveryItem {
    id: string;
    productId: string;
    productName: string;
    sku: string;
    quantityOrdered: number;
    quantityPicked: number;
    quantityPacked: number;
    unitOfMeasure: string;
}

// Internal Transfer Types
export interface InternalTransfer {
    id: string;
    referenceNumber: string;
    sourceWarehouseId: string;
    sourceWarehouseName: string;
    destinationWarehouseId: string;
    destinationWarehouseName: string;
    status: DocumentStatus;
    scheduledDate: string;
    completedDate?: string;
    items: TransferItem[];
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

export interface TransferItem {
    id: string;
    productId: string;
    productName: string;
    sku: string;
    quantity: number;
    unitOfMeasure: string;
}

// Adjustment Types
export interface Adjustment {
    id: string;
    referenceNumber: string;
    warehouseId: string;
    warehouseName: string;
    status: DocumentStatus;
    adjustmentDate: string;
    reason: AdjustmentReason;
    items: AdjustmentItem[];
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

export type AdjustmentReason = 'damage' | 'loss' | 'found' | 'recount' | 'other';

export interface AdjustmentItem {
    id: string;
    productId: string;
    productName: string;
    sku: string;
    currentStock: number;
    countedStock: number;
    difference: number;
    unitOfMeasure: string;
}

// Stock Move History
export interface StockMove {
    id: string;
    date: string;
    productId: string;
    productName: string;
    sku: string;
    fromLocation: string;
    toLocation: string;
    quantity: number;
    unitOfMeasure: string;
    type: DocumentType;
    referenceNumber: string;
    userId: string;
    userName: string;
}

// Dashboard KPIs
export interface DashboardKPIs {
    totalProducts: number;
    lowStockItems: number;
    outOfStockItems: number;
    pendingReceipts: number;
    pendingDeliveries: number;
    scheduledTransfers: number;
}

// Filters
export interface InventoryFilters {
    documentType?: DocumentType[];
    status?: DocumentStatus[];
    warehouseId?: string[];
    categoryId?: string[];
    dateFrom?: string;
    dateTo?: string;
    searchQuery?: string;
}

// Pagination
export interface PaginationParams {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
}

// API Response
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

// Form State
export interface FormErrors {
    [key: string]: string;
}
