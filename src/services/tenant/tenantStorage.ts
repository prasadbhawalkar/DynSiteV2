import { TenantRecord } from '../../types/tenant';

const LOCAL_STORAGE_TENANTS_KEY = 'dynsite_tenant_registry_v1';
const LOCAL_STORAGE_DELETED_TENANTS_KEY = 'dynsite_deleted_tenant_ids_v1';

export const tenantStorage = {
  getDeletedTenantIds(): string[] {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_DELETED_TENANTS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  },

  addDeletedTenantId(idOrUrl: string): void {
    if (!idOrUrl) return;
    try {
      const current = this.getDeletedTenantIds();
      if (!current.includes(idOrUrl)) {
        current.push(idOrUrl);
        localStorage.setItem(LOCAL_STORAGE_DELETED_TENANTS_KEY, JSON.stringify(current));
      }
    } catch (e) {
      console.warn("Error saving deleted tenant ID:", e);
    }
  },

  removeDeletedTenantId(idOrUrl: string): void {
    if (!idOrUrl) return;
    try {
      const current = this.getDeletedTenantIds().filter(i => i !== idOrUrl);
      localStorage.setItem(LOCAL_STORAGE_DELETED_TENANTS_KEY, JSON.stringify(current));
    } catch (e) {
      console.warn("Error removing deleted tenant ID:", e);
    }
  },

  loadTenantsFromLocalStorage(): TenantRecord[] {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_TENANTS_KEY);
      if (!stored) return [];
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) return parsed;
      return [];
    } catch (e) {
      console.warn("Error loading tenants from local storage:", e);
      return [];
    }
  },

  saveTenantsToLocalStorage(tenants: TenantRecord[]): void {
    try {
      localStorage.setItem(LOCAL_STORAGE_TENANTS_KEY, JSON.stringify(tenants));
    } catch (e) {
      console.warn("Error saving tenants to local storage:", e);
    }
  }
};
