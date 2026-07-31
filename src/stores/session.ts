import { defineStore } from "pinia";
import type { Outlet, Role, UserType } from "../types/type";
import { ACTIVE_ROLE_STORAGE_KEY, storeActiveRole } from "../helpers/roleAccess";

export const sessionStore = defineStore("session", {
  state: () => {
    return {
      user: null as UserType | null,
      role: null as Array<Role> | null,
      active_role: null as Role | null,
      outlet: null as Array<Outlet> | null,
      active_outlet: null as Outlet | null,
      toast: null as string | null,
      fingerprint: null as string | null,
    };
  },
  actions: {
    setUser(user: UserType) {
      this.user = user;
    },
    clearUser() {
      this.user = null;
    },
    setRole(role: Array<Role>) {
      this.role = role;
    },
    clearRole() {
      this.role = null;
      this.active_role = null;
      localStorage.removeItem(ACTIVE_ROLE_STORAGE_KEY);
    },
    setOutlet(outlet: Array<Outlet>) {
      this.outlet = outlet;
    },
    clearOutlet() {
      this.outlet = null;
    },
    isNull() {
      return (this.user === null || this.role === null) && this.outlet === null;
    },
    setToast(toast: string) {
      this.toast = toast;
    },
    setFingerprint(v: string) {
      this.fingerprint = v;
    },
    clearFingerprint() {
      this.fingerprint = null;
    },
    setActiveOutlet(outlet: Outlet) {
      this.active_outlet = outlet;
    },
    setActiveRole(role: Role) {
      this.active_role = {
        id: role.id,
        name: role.name,
        status: true,
      };
      this.role = this.role?.map((item) => ({
        ...item,
        status: item.id === role.id,
      })) ?? null;
      storeActiveRole(this.active_role);
    }
  },
  getters: {
    getFingerprint: (state) => state.fingerprint,
  },
});
