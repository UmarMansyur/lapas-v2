import { sessionStore } from "../stores/session";

declare const bootstrap: any;

const toast = {
  success: (message: string) => {
    setToast("#successToast", message);
  },
  error: (message: string) => {
    setToast("#dangerToast", message);
  },
};

function setToast(id: string, message?: string) {
  const session = sessionStore();
  const el = document.querySelector(id);
  if (!el) return console.warn(`Toast element ${id} not found.`);

  session.setToast(message || "Success");
  const toastInstance = new bootstrap.Toast(el);
  toastInstance.show();
}

export default toast;
