import type { Role } from '../types/type';

export const ADMINISTRATOR_GUDANG_ROLE = 'Administrator Gudang';
export const ACTIVE_ROLE_STORAGE_KEY = 'role';

export const isAdministratorGudang = (roleName?: string | null) =>
  roleName === ADMINISTRATOR_GUDANG_ROLE;

export const isOutletRole = (roleName?: string | null) =>
  roleName === 'Kasir' || roleName === 'Kasir Kantin';

export const getStoredActiveRole = (): Role | null => {
  const storedRole = localStorage.getItem(ACTIVE_ROLE_STORAGE_KEY);

  if (!storedRole) {
    return null;
  }

  try {
    return JSON.parse(storedRole) as Role;
  } catch {
    localStorage.removeItem(ACTIVE_ROLE_STORAGE_KEY);
    return null;
  }
};

export const storeActiveRole = (role: Role) => {
  localStorage.setItem(ACTIVE_ROLE_STORAGE_KEY, JSON.stringify(role));
};
