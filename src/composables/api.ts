// import { toast } from "vue3-toastify";

import toast from "../helpers/notify";
import { getStoredActiveRole } from "../helpers/roleAccess";


export default function useAPI() {
  const baseURL =
    import.meta.env.VITE_API_URL || "http://localhost:8000";
  const printerURL = import.meta.env.VITE_PRINTER_URL || "http://localhost:8000";
  async function fetchAPI(
    endpoint: string,
    options: RequestInit = {},
    isAuth: boolean = false,
    isFormData: boolean = false
  ) {
    try {
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };

      if (isAuth) {
        const token = localStorage.getItem("token");
        if (token) {
          headers["Authorization"] = `Bearer ${token}`;
        }

        const activeRole = getStoredActiveRole();
        if (activeRole?.id) {
          headers["X-Active-Role-ID"] = activeRole.id.toString();
        }
      }

      if(isFormData) {
        delete headers["Content-Type"];
        const formData = new FormData();
        if (options.body && typeof options.body === "object" && !Array.isArray(options.body)) {
          for (const key in options.body) {
            const value = (options.body as Record<string, any>)[key];

            if (Array.isArray(value)) {
              value.forEach((item) => formData.append(`${key}[]`, String(item)));
            } else if (value !== null && value !== undefined) {
              formData.append(key, value);
            }
          }
        }
        options.body = formData;
      } else {
        if (options.body) {
          options.body = JSON.stringify(options.body);
        }
      }

      const response = await fetch(`${baseURL}/api${endpoint}`, {
        ...options,
        headers: {
          ...headers,
          ...options.headers,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message ? data.message : data.error || "An error occurred");
      }

      return data;
    } catch (error: any) {
      console.log("API Error:", error.message);
      document.getElementById("layer")!.style.display = "none";
      toast.error(error.message || "An error occurred while fetching data.");
    }
  }

  async function getResource(endpoint: string, isAuth: boolean = false) {
    return fetchAPI(endpoint, { method: "GET" }, isAuth);
  }

  async function postResource(endpoint: string, data: any, isAuth: boolean = false, isFormData: boolean = false) {
    document.getElementById("layer")!.style.display = "flex";
    const response = await fetchAPI(endpoint, { method: "POST", body: data }, isAuth, isFormData);
    document.getElementById("layer")!.style.display = "none";
    return response;
  }

  async function putResource(endpoint: string, data: any, isAuth: boolean = false, isFormData: boolean = false) {
    document.getElementById("layer")!.style.display = "flex";
    const response = await fetchAPI(endpoint, { method: "PUT", body: data }, isAuth, isFormData);
    document.getElementById("layer")!.style.display = "none";
    return response;
  }

  async function deleteResource(endpoint: string, isAuth: boolean = false) {
    document.getElementById("layer")!.style.display = "flex";
    const response = await fetchAPI(endpoint, { method: "DELETE" }, isAuth);
    document.getElementById("layer")!.style.display = "none";
    return response;

  }

  async function patchResource(endpoint: string, data: any, isAuth: boolean = false, isFormData: boolean = false) {
    document.getElementById("layer")!.style.display = "flex";
    const response = await fetchAPI(endpoint, { method: "PATCH", body: data }, isAuth, isFormData);
    document.getElementById("layer")!.style.display = "none";
    return response;

  }

  return {
    getResource,
    postResource,
    putResource,
    deleteResource,
    baseURL,
    patchResource,
    printerURL
  }
}
