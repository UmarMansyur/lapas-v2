import router from "../router";
import useAPI from "./api";
import { sessionStore } from "../stores/session";
import type { Outlet, Role, UserType } from "../types/type";
import toast from "../helpers/notify";
import { getStoredActiveRole } from "../helpers/roleAccess";
export default function useToken() {
  const { getResource } = useAPI();
  const session = sessionStore();

  async function setToken(token: string) {
    localStorage.setItem("token", token);
  }

  async function clearToken() {
    localStorage.clear();
  }

  async function getToken() {
    localStorage.getItem("token");
  }

  async function decodeToken() {
    try {
      const token = localStorage.getItem("token");
      if (!token) return null;

      const response = await getResource("/auth/whoami", true);
      if (!response) {
        throw new Error("Token is invalid or expired");
      }

      const data = await response.data;

      const user: UserType = {
        id: data.id,
        username: data.username,
        email: data.email,
        phone: data.phone,
        gender: data.gender,
        birth_date: data.birth_date,
        address: data.address,
        thumbnail: data.thumbnail,
      };

      const storedRole = getStoredActiveRole();
      const resolvedActiveRole = data?.active_role
        ?? data?.roles?.find((role: Role) => role.id === storedRole?.id)
        ?? data?.roles?.[0];

      const role: Array<Role> = data?.roles?.map((role: Role) => {
        return {
          id: role.id,
          name: role.name,
          status: resolvedActiveRole?.id === role.id,
        };
      }) ?? [];

      if(role.length > 0) {
        const activeRole = role.find((v: any) => {
          return v.status == true;
        });

        if (!activeRole) {
          throw new Error("No active role found");
        }

        session.setRole(role);
        session.setActiveRole(activeRole);
      } else {
        session.clearRole();
      }

      const outlet_session = localStorage.getItem('outlet') || "";
      const outlet: Array<Outlet> = data?.user_outlets?.map((v: any, index: number) => {
        let status = index === 0 ? true : false;
        if(outlet_session !== "") {
          const outletActive = JSON.parse(outlet_session);
          status = outletActive.id === v.outlet.id;
        }
        
        return {
          id: v.outlet_id,
          name: v.outlet.name,
          status: status,
        };
      });


      if(outlet.length > 0) {
        const activeOutlet = outlet.find((v: any) => {
          return v.status == true;
        });

        if (!activeOutlet) {
          throw new Error("No active outlet found");
        }

        session.setActiveOutlet(activeOutlet);
      }


      session.setUser(user);
      session.setOutlet(outlet);

      return response;
    } catch (error: any) {
      clearToken();
      session.clearUser();
      router.push("/");
      console.error("Token decoding failed:", error);
      toast.error(error.message);
    }
  }

  return {
    setToken,
    clearToken,
    getToken,
    decodeToken,
  };
}
