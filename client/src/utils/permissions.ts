// Role-based permissions utility

export type UserRole = 'warehouse_staff' | 'inventory_manager' | 'admin';

export interface Permissions {
    // Navigation
    canAccessSettings: boolean;
    canAccessProducts: boolean;
    canAccessOperations: boolean;
    canAccessMoveHistory: boolean;

    // Operations
    canCreateOperations: boolean;
    canValidateOperations: boolean;
    canCancelOperations: boolean;
    canDeleteOperations: boolean;

    // Products
    canEditProducts: boolean;
    canDeleteProducts: boolean;
    canAdjustStock: boolean;

    // Settings
    canManageWarehouses: boolean;
    canManageLocations: boolean;
    canManageUsers: boolean;
}

const rolePermissions: Record<UserRole, Permissions> = {
    warehouse_staff: {
        // Navigation
        canAccessSettings: false,
        canAccessProducts: true,
        canAccessOperations: true,
        canAccessMoveHistory: true,

        // Operations
        canCreateOperations: true,
        canValidateOperations: false,
        canCancelOperations: false,
        canDeleteOperations: false,

        // Products
        canEditProducts: false,
        canDeleteProducts: false,
        canAdjustStock: false,

        // Settings
        canManageWarehouses: false,
        canManageLocations: false,
        canManageUsers: false,
    },
    inventory_manager: {
        // Navigation
        canAccessSettings: true,
        canAccessProducts: true,
        canAccessOperations: true,
        canAccessMoveHistory: true,

        // Operations
        canCreateOperations: true,
        canValidateOperations: true,
        canCancelOperations: true,
        canDeleteOperations: true,

        // Products
        canEditProducts: true,
        canDeleteProducts: true,
        canAdjustStock: true,

        // Settings
        canManageWarehouses: true,
        canManageLocations: true,
        canManageUsers: false,
    },
    admin: {
        // Navigation
        canAccessSettings: true,
        canAccessProducts: true,
        canAccessOperations: true,
        canAccessMoveHistory: true,

        // Operations
        canCreateOperations: true,
        canValidateOperations: true,
        canCancelOperations: true,
        canDeleteOperations: true,

        // Products
        canEditProducts: true,
        canDeleteProducts: true,
        canAdjustStock: true,

        // Settings
        canManageWarehouses: true,
        canManageLocations: true,
        canManageUsers: true,
    },
};

export const getPermissions = (role: UserRole | string | undefined): Permissions => {
    if (!role) {
        return rolePermissions.warehouse_staff;
    }
    return rolePermissions[role as UserRole] || rolePermissions.warehouse_staff;
};

export const hasPermission = (
    role: UserRole | string | undefined,
    permission: keyof Permissions
): boolean => {
    const permissions = getPermissions(role);
    return permissions[permission];
};

export const isManager = (role: UserRole | string | undefined): boolean => {
    return role === 'inventory_manager' || role === 'admin';
};

export const isAdmin = (role: UserRole | string | undefined): boolean => {
    return role === 'admin';
};

export const formatRoleName = (role: string | undefined): string => {
    if (!role) return 'User';
    return role
        .split('_')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
};
