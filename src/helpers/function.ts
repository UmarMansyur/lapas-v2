declare const $: any;

function dataURLtoFile(
  base64: string,
  filename = "filename.png",
  contentType = "image/png"
) {
  const base64WithoutHeader: any = base64.includes("base64,")
    ? base64.split("base64,")[1]
    : base64;
  const binaryString = atob(base64WithoutHeader);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: contentType });
  return new File([blob], filename, { type: contentType });
}

const toIDR = (value: any) => {
  if (isNaN(parseInt(value))) {
    return value.slice(0, -1);
  }
  const nominal = value.toString().replace(/,/g, "");
  if (nominal.includes(".")) {
    const numberSplitted = nominal.split(".");
    return (
      numberSplitted[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",") +
      "." +
      numberSplitted[1]
    );
  }
  if (nominal.length > 3) {
    return nominal.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  return nominal;
};

const convertToNumber = (value: string) => {
  const numberSplitted: any = value.toString().split(".");
  const beforeDot = numberSplitted[0].replace(/,/g, "");
  const afterDot = numberSplitted[1]
    ? numberSplitted[1].replace(/,/g, "")
    : "0";
  const beforeDotNumber = parseInt(beforeDot.replace(/,/g, ""));
  return Number(beforeDotNumber + "." + afterDot);
};

const validateInput = (e: Event) => {
  const input = e.target as HTMLInputElement;
  const cursorPosition = input.selectionStart || 0;

  const beforeCursor = input.value.substring(0, cursorPosition);
  const commasBeforeCursor = (beforeCursor.match(/,/g) || []).length;

  const oldValue = input.value;
  const newValue = toIDR(input.value);

  if (oldValue !== newValue) {
    input.value = newValue;
    const newCommasBeforeCursor = (
      input.value.substring(0, cursorPosition).match(/,/g) || []
    ).length;
    const cursorAdjustment = newCommasBeforeCursor - commasBeforeCursor;
    setTimeout(() => {
      input.setSelectionRange(
        cursorPosition + cursorAdjustment,
        cursorPosition + cursorAdjustment
      );
    }, 0);
  }
};

const splitNumber = (value: string) => {
  return new Intl.NumberFormat("id-ID", {
    style: "decimal",
    currency: "IDR",
  }).format(Number(value));
};

const dateConvert = (date: string) => {
  return new Date(date).toLocaleDateString("id-ID", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
};

const typeSupplier = (v: string) => {
  if (v === "pabrik") {
    return "Supplier Pabrik(Snack/Makanan/Minuman)";
  }
  if (v === "agen") {
    return "Supplier Jajanan Basah";
  }
};

const loadSelect2 = (id: string, endpoint: string, placeholder: string) => {
  const baseURL = import.meta.env.VITE_API_URL;
  $("#" + id).select2({
    placeholder: placeholder || "Pilih",
    allowClear: true,
    width: "100%",
    ajax: {
      url: baseURL + `/api/${endpoint}`,
      type: "GET",
      data: function (params: any) {
        return {
          search: params.term,
          limit: 10,
          page: params.page || 1,
        };
      },
      processResults: function (data: any) {
        return {
          results: data?.data?.data?.map((item: any) => {
            return {
              id: item.id,
              text: item.name,
            };
          }),
        };
      },
    },
  });
};

const loadSelect2Modal = (id: string, endpoint: string, placeholder: string, modal: string) => {
  const baseURL = import.meta.env.VITE_API_URL;
  $("#" + id).select2({
    dropdownParent: $(modal),
    placeholder: placeholder || "Pilih",
    allowClear: true,
    width: "100%",
    ajax: {
      url: baseURL + `/api/${endpoint}`,
      type: "GET",
      data: function (params: any) {
        return {
          search: params.term,
          limit: 10,
          page: params.page || 1,
        };
      },
      processResults: function (data: any) {
        return {
          results: data?.data?.data?.map((item: any) => {
            return {
              id: item.id,
              text: item.name,
            };
          }),
        };
      },
    },
  });
};

function convertUrlSafeToStandardBase64(urlSafeBase64: string) {
  let standardBase64 = urlSafeBase64.replace(/\//g, "_");
  standardBase64 = standardBase64.replace(/\+/g, "-");
  while (standardBase64.length % 4 !== 0) {
    standardBase64 += "=";
  }

  return standardBase64;
}

export {
  dataURLtoFile,
  toIDR,
  convertToNumber,
  typeSupplier,
  validateInput,
  dateConvert,
  splitNumber,
  loadSelect2,
  loadSelect2Modal,
  convertUrlSafeToStandardBase64
};
