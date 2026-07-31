<template>
  <Modal modal_id="modal-category" title="Tarik Stok" modalClass="modal-lg">
    <div class="modal-body">
      <div class="row">
        <div class="col-md-12">
          <div class="mb-3">
            <label for="name" class="form-label">Pilih Outlet: <span class="text-danger">*</span></label>
            <select class="form-select" id="outlet"></select>
          </div>
        </div>
        <div class="col-md-6">
          <label for="product" class="form-label">Pilih Produk: <span class="text-danger">*</span></label>
          <select id="product" class="form-select"></select>
        </div>
        <div class="col-md-6">
          <label for="quantity" class="form-label">Jumlah: <span class="text-danger">*</span></label>
          <input type="text" id="quantity" class="form-control" v-model="inputQuantity" placeholder="Jumlah" />
        </div>
      </div>
    </div>
    <div class="modal-footer d-flex justify-content-between">
      <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close" id="modal-close-tarik">
        <i class="ti ti-x"></i> <span>Tutup</span>
      </button>
      <button type="button" class="btn btn-primary" @click="trySave" :disabled="!meta.valid || isSaving">
        <span v-if="isSaving" class="spinner-border spinner-border-sm me-2"></span>
        <i v-else class="ti ti-send"></i> Simpan
      </button>
    </div>
  </Modal>

  <!-- Modal Verifikasi Karyawan -->
  <Modal modal_id="modal-verify-karyawan-tarik" title="Verifikasi Karyawan — Tarik Stok" modalClass="modal-md" :static="true">
    <div class="modal-body">
      <div class="text-center mb-4">
        <div class="bg-light rounded-circle d-inline-flex justify-content-center align-items-center mb-3"
             style="width: 80px; height: 80px;">
          <i class="fas fa-fingerprint fa-3x"
             :class="isKaryawanAuthenticated ? 'text-success' : isKaryawanAuthenticating ? 'text-primary fingerprint-animation' : 'text-muted'"></i>
        </div>
        <h6 class="mb-1">Verifikasi Identitas Penanggung Jawab</h6>
        <p v-if="draftTarik" class="badge bg-warning text-dark mb-1">Draft ID: {{ draftTarik.id }}</p>
        <p class="text-muted small mb-0">
          Scan sidik jari karyawan untuk memproses tarik stok. Stok dan akuntansi akan diupdate setelah verifikasi.
        </p>
      </div>

      <!-- Belum scan -->
      <div v-if="!isKaryawanAuthenticated && !isKaryawanAuthenticating" class="text-center">
        <button class="btn btn-primary px-4" @click="initiateKaryawanFingerprint">
          <i class="ti ti-fingerprint me-2"></i>
          Mulai Scan Sidik Jari
        </button>
      </div>

      <!-- Sedang scanning -->
      <div v-if="isKaryawanAuthenticating && !isKaryawanAuthenticated" class="text-center">
        <div class="alert alert-primary py-3">
          <div class="mb-2">
            <span class="spinner-border spinner-border-sm me-2"></span>
            Menunggu sidik jari...
          </div>
          <p class="mb-0 small">Letakkan jari Anda pada sensor sidik jari</p>
        </div>
        <button class="btn btn-outline-secondary btn-sm" @click="cancelScan">
          <i class="ti ti-x me-1"></i>Batalkan
        </button>
      </div>

      <!-- Terverifikasi -->
      <div v-if="isKaryawanAuthenticated && karyawanData" class="text-center">
        <div class="alert alert-success py-3 mb-3">
          <i class="fas fa-check-circle me-2"></i>
          <strong>Karyawan Terverifikasi</strong>
        </div>
        <div class="bg-light rounded p-3 text-start">
          <div class="d-flex justify-content-between mb-2">
            <span class="text-muted">Nama</span>
            <span class="fw-semibold">{{ karyawanData?.nama || '-' }}</span>
          </div>
          <div class="d-flex justify-content-between">
            <span class="text-muted">NIP</span>
            <span class="fw-semibold">{{ karyawanData?.nip || '-' }}</span>
          </div>
        </div>
        <button class="btn btn-outline-secondary btn-sm mt-3" @click="resetKaryawan">
          <i class="ti ti-refresh me-1"></i>Ulangi Verifikasi
        </button>
      </div>

      <!-- Ringkasan -->
      <div class="mt-4 p-3 bg-light rounded" v-if="draftTarik">
        <h6 class="mb-3">Ringkasan Tarik Stok</h6>
        <div class="d-flex justify-content-between mb-2">
          <span class="text-muted">Produk</span>
          <span class="fw-semibold">{{ draftProductName }}</span>
        </div>
        <div class="d-flex justify-content-between mb-2">
          <span class="text-muted">Outlet Asal</span>
          <span class="fw-semibold">{{ draftOutletName }}</span>
        </div>
        <div class="d-flex justify-content-between mb-2">
          <span class="text-muted">Jumlah</span>
          <span class="fw-semibold">{{ new Intl.NumberFormat('id-ID').format(draftTarik.quantity) }}</span>
        </div>
        <div class="mt-2 alert alert-warning py-2 mb-0 small">
          <i class="ti ti-alert-triangle me-1"></i>
          Stok dan akuntansi <strong>belum berubah</strong>. Akan diproses setelah karyawan scan sidik jari.
        </div>
      </div>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" @click="closeVerificationModal">
        <i class="ti ti-x me-1"></i>Simpan sebagai Draft
      </button>
      <button type="button" class="btn btn-primary" @click="verifyTarik"
              :disabled="!isKaryawanAuthenticated || isVerifying">
        <span v-if="isVerifying" class="spinner-border spinner-border-sm me-2"></span>
        <i v-else class="ti ti-send me-1"></i>
        Verifikasi & Proses
      </button>
    </div>
  </Modal>
</template>

<script setup lang="ts">
declare const $: any;
declare const document: any;
import { useField, useForm } from 'vee-validate';
import Modal from '../../../components/Modal.vue';
import * as yup from 'yup';
import useAPI from '../../../composables/api';
import { useMutation, useQueryClient } from '@tanstack/vue-query';
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { convertToNumber, loadSelect2, loadSelect2Modal, toIDR } from '../../../helpers/function';
import toast from '../../../helpers/notify';
import FingerprintSDK from '../../../helpers/FingerPrintSdk';
import { sessionStore } from '../../../stores/session';

const session = sessionStore();

const schema = yup.object().shape({
  'outlet_id': yup.string().required(),
  'product_id': yup.string().required(),
  'quantity': yup.string().required(),
});

const { meta } = useForm({
  initialValues: {
    outlet_id: '',
    product_id: '',
    quantity: '',
  },
  validationSchema: schema
});

const { value: outlet_id } = useField<string>('outlet_id');
const { value: product_id } = useField<string>('product_id');
const { value: quantity } = useField<string>('quantity');

const inputQuantity = computed({
  get: () => quantity.value,
  set: (value: any) => {
    quantity.value = toIDR(value);
  },
});

const { postResource, patchResource } = useAPI();

const queryClient = useQueryClient();

const mutation = useMutation({
  mutationFn: apiResource,
  mutationKey: ['tarik-stock'],
});
const isSaving = mutation.isPending;

// ============================
// Draft & Verify State
// ============================
const draftTarik = ref<any>(null);
const draftProductName = ref('');
const draftOutletName = ref('');

async function apiResource() {
  const response = await postResource('/tarik-stock', {
    outlet_id: outlet_id.value,
    product_id: product_id.value,
    quantity: convertToNumber(quantity.value),
  }, true);
  return response;
}

const trySave = async () => {
  if (isSaving.value) {
    return;
  }

  const response = await mutation.mutateAsync();

  if (!response?.status) {
    toast.error(response?.message || 'Gagal membuat draft tarik stok');
    return;
  }

  // Store draft and cosmetic info
  draftTarik.value = response.data;
  draftProductName.value = $('#product option:selected').text() || '-';
  draftOutletName.value = $('#outlet option:selected').text() || '-';

  toast.success('Draft tarik stok berhasil dibuat');

  // Close form modal
  document.getElementById('modal-close-tarik')?.click();

  // Reset form
  outlet_id.value = '';
  product_id.value = '';
  quantity.value = '';
  $('#product').val('').trigger('change');
  $('#outlet').val('').trigger('change');

  // Open verification modal
  await resetKaryawan();
  setTimeout(() => {
    const modalEl = document.getElementById('modal-verify-karyawan-tarik');
    if (modalEl) {
      const modal = (window as any).bootstrap.Modal.getOrCreateInstance(modalEl);
      modal.show();
    }
  }, 500);
}

// ============================
// Karyawan Verification Logic
// ============================
const fingerprint = ref<any>(null);
const isKaryawanAuthenticating = ref(false);
const isKaryawanAuthenticated = ref(false);
const isScanning = ref(false);
const karyawanData = ref<any>(null);
const isVerifying = ref(false);
const isVerificationModalOpen = ref(false);
let verificationModalElement: HTMLElement | null = null;

onMounted(() => {
  if ((window as any).Fingerprint && fingerprint.value === null) {
    fingerprint.value = FingerprintSDK.getInstance();
  }

  verificationModalElement = document.getElementById('modal-verify-karyawan-tarik');
  verificationModalElement?.addEventListener('shown.bs.modal', handleVerificationModalShown);
  verificationModalElement?.addEventListener('hidden.bs.modal', handleVerificationModalHidden);
});

onUnmounted(async () => {
  verificationModalElement?.removeEventListener('shown.bs.modal', handleVerificationModalShown);
  verificationModalElement?.removeEventListener('hidden.bs.modal', handleVerificationModalHidden);
  isVerificationModalOpen.value = false;
  if (fingerprint.value) {
    try {
      await fingerprint.value.stopCapture();
    } catch (error) {
      console.error('Failed to stop fingerprint scanner', error);
    }
  }
  session.clearFingerprint();
});

watch(
  () => session.fingerprint,
  (value) => {
    if (
      value
      && isVerificationModalOpen.value
      && isKaryawanAuthenticating.value
      && !isScanning.value
    ) {
      void handleKaryawanAuthentication(value);
    }
  }
);

const initiateKaryawanFingerprint = async () => {
  if (!isVerificationModalOpen.value) {
    return;
  }

  isKaryawanAuthenticating.value = true;
  isScanning.value = false;
  isKaryawanAuthenticated.value = false;
  karyawanData.value = null;

  if ((window as any).Fingerprint) {
    if (!fingerprint.value) {
      fingerprint.value = FingerprintSDK.getInstance();
    }
    try {
      await fingerprint.value.stopCapture();
      session.clearFingerprint();
      await fingerprint.value.startCapture();
    } catch (error) {
      isKaryawanAuthenticating.value = false;
      console.error('Failed to start fingerprint scanner', error);
      toast.error('Scanner sidik jari gagal diaktifkan. Silakan coba lagi.');
    }
  } else {
    isKaryawanAuthenticating.value = false;
    toast.error('Perangkat fingerprint tidak terdeteksi');
  }
};

const handleKaryawanAuthentication = async (fingerprintSample: string) => {
  if (isScanning.value) {
    return;
  }

  isScanning.value = true;
  try {
    await fingerprint.value?.stopCapture();
    if (!isVerificationModalOpen.value || !isKaryawanAuthenticating.value) {
      return;
    }

    const response = await postResource('/verify-supervisor-auth', {
      type: 'fingerprint',
      fingerprint: fingerprintSample,
    }, true);

    if (response?.status === true) {
      isKaryawanAuthenticated.value = true;
      isKaryawanAuthenticating.value = false;
      karyawanData.value = response.data;
      toast.success('Karyawan terverifikasi: ' + (karyawanData.value?.nama || '-'));
    } else {
      isKaryawanAuthenticated.value = false;
      isKaryawanAuthenticating.value = false;
      karyawanData.value = null;
      toast.error(response?.message || 'Sidik jari karyawan tidak dikenali!');
    }
  } catch (error) {
    isKaryawanAuthenticated.value = false;
    isKaryawanAuthenticating.value = false;
    karyawanData.value = null;
    console.error('Fingerprint verification failed', error);
    toast.error('Verifikasi sidik jari gagal. Silakan scan ulang.');
  } finally {
    session.clearFingerprint();
    isScanning.value = false;
  }
};

const cancelScan = async () => {
  isKaryawanAuthenticating.value = false;
  isScanning.value = false;
  session.clearFingerprint();

  if (fingerprint.value) {
    try {
      await fingerprint.value.stopCapture();
    } catch (error) {
      console.error('Failed to stop fingerprint scanner', error);
    }
  }
};

const resetKaryawan = async () => {
  isKaryawanAuthenticated.value = false;
  isKaryawanAuthenticating.value = false;
  isScanning.value = false;
  karyawanData.value = null;
  session.clearFingerprint();

  if (fingerprint.value) {
    try {
      await fingerprint.value.stopCapture();
    } catch (error) {
      console.error('Failed to stop fingerprint scanner', error);
    }
  }
};

const closeVerificationModal = async () => {
  isVerificationModalOpen.value = false;
  await resetKaryawan();
};

const handleVerificationModalShown = () => {
  isVerificationModalOpen.value = true;
  session.clearFingerprint();
};

const handleVerificationModalHidden = () => {
  isVerificationModalOpen.value = false;
  void resetKaryawan();

  // Jika pengguna memilih menyimpan sebagai draft, tabel baru perlu
  // disegarkan setelah alur verifikasi ditutup.
  if (draftTarik.value?.id) {
    void queryClient.invalidateQueries({ queryKey: ['tarik-stock'] });
    draftTarik.value = null;
  }
};

// ============================
// Verify Tarik
// ============================
const verifyTarik = async () => {
  if (isVerifying.value) {
    return;
  }
  if (!isKaryawanAuthenticated.value || !karyawanData.value) {
    toast.error('Verifikasi karyawan terlebih dahulu!');
    return;
  }
  if (!draftTarik.value?.id) {
    toast.error('Draft tarik stok tidak ditemukan');
    return;
  }

  isVerifying.value = true;
  try {
    const response = await patchResource(`/tarik-stock/${draftTarik.value.id}/verify`, {
      karyawan_id: karyawanData.value.id,
    }, true);

    if (response?.status) {
      toast.success('Tarik stok berhasil diverifikasi!');
      draftTarik.value = null;
      await resetKaryawan();
      await queryClient.invalidateQueries({ queryKey: ['tarik-stock'] });

      const modalEl = document.getElementById('modal-verify-karyawan-tarik');
      if (modalEl) {
        const modal = (window as any).bootstrap.Modal.getInstance(modalEl);
        modal?.hide();
      }
    } else {
      toast.error(response?.message || 'Verifikasi gagal');
    }
  } finally {
    isVerifying.value = false;
  }
};

onMounted(() => {
  loadSelect2Modal('product', 'product', 'Pilih Produk', '#modal-category');
  loadSelect2('outlet', 'outlet?type=all', 'Pilih Outlet');
  $('#product').on('change', function (this: any) {
    const selectedOption = $(this).find('option:selected');
    product_id.value = selectedOption.val();
  });
  $('#outlet').on('change', function (this: any) {
    const selectedOption = $(this).find('option:selected');
    outlet_id.value = selectedOption.val();
  });
});

</script>

<style scoped>
@keyframes pulse-fingerprint {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(1.1); }
}
.fingerprint-animation {
  animation: pulse-fingerprint 1.5s ease-in-out infinite;
}
</style>
