<template>
  <Modal modal_id="modal-auth-supervisor" title="Otorisasi Supervisor" modalClass="modal-md">
    <div class="modal-body text-center" v-if="!session.fingerprint && useAlternativeAuth === false">
      <div class="my-5">
        <i class="ti ti-fingerprint display-1 text-primary"></i>
        <h4 class="mt-3">Scan Sidik Jari Supervisor</h4>
        <p class="text-muted">Tempelkan jari supervisor pada perangkat scanner.</p>
        <button class="btn btn-outline-primary mt-2" @click="startScanner" v-if="!isScanning">Aktifkan Scanner</button>
        <button class="btn btn-danger mt-2" @click="stopScanner" v-else>Hentikan Scanner</button>
      </div>
      <div>
        <button class="btn btn-link" @click="switchToPassword">Atau Gunakan NIP & Kata Sandi</button>
      </div>
    </div>

    <div class="modal-body" v-if="useAlternativeAuth">
      <h5 class="text-center mb-3">Otorisasi Supervisor</h5>
      <div class="mb-3">
        <label for="sup_nip" class="form-label text-start d-block">NIP Supervisor</label>
        <input type="text" id="sup_nip" v-model="nip" class="form-control" placeholder="Masukkan NIP" />
      </div>
      <div class="mb-3">
        <label for="sup_pass" class="form-label text-start d-block">Kata Sandi</label>
        <input type="password" id="sup_pass" v-model="password" class="form-control" @keyup.enter="verifyByPassword" placeholder="Masukkan Kata Sandi" />
      </div>
      <div class="d-flex justify-content-between mt-4">
        <button class="btn btn-link p-0" @click="switchToFingerprint">Kembali ke Scan</button>
        <button class="btn btn-primary" @click="verifyByPassword" :disabled="isLoading || !nip || !password">
          <i class="ti ti-check me-1"></i> Validasi
        </button>
      </div>
    </div>

    <div class="modal-body text-center" v-if="session.fingerprint && !useAlternativeAuth">
      <div class="my-5">
        <i class="ti ti-circle-check-filled display-1 text-success"></i>
        <h4 class="mt-3">Sidik Jari Terekam!</h4>
        <p class="text-muted">Sedang memverifikasi data supervisor...</p>
      </div>
    </div>

    <div class="modal-footer" v-if="!useAlternativeAuth">
      <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" @click="closeModal">Tutup</button>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue';
import Modal from './Modal.vue';
import FingerprintSDK from '../helpers/FingerPrintSdk';
import { sessionStore } from '../stores/session';
import useAPI from '../composables/api';
import toast from '../helpers/notify';

// Setup
const session = sessionStore();
const isScanning = ref(false);
const useAlternativeAuth = ref(false);
const nip = ref('');
const password = ref('');
const isLoading = ref(false);
const isModalOpen = ref(false);

// Satu SDK dipakai bersama; hanya modal yang aktif dan sedang scanning yang
// diperbolehkan memproses nilai fingerprint global.
const fingerprint = ref<any>(null);
let modalElement: HTMLElement | null = null;

const emit = defineEmits(['authorized']);

const { postResource } = useAPI();

onMounted(() => {
    if ((window as any).Fingerprint && fingerprint.value === null) {
        fingerprint.value = FingerprintSDK.getInstance();
    }

    modalElement = document.getElementById('modal-auth-supervisor');
    modalElement?.addEventListener('shown.bs.modal', handleModalShown);
    modalElement?.addEventListener('hidden.bs.modal', handleModalHidden);
});

onUnmounted(async () => {
    modalElement?.removeEventListener('shown.bs.modal', handleModalShown);
    modalElement?.removeEventListener('hidden.bs.modal', handleModalHidden);
    isModalOpen.value = false;
    await stopScanner();
    fingerprint.value = null;
    session.clearFingerprint();
});

const startScanner = async () => {
    if (!isModalOpen.value) {
        return;
    }
    if (!(window as any).Fingerprint) {
        toast.error('Perangkat fingerprint tidak terdeteksi');
        return;
    }
    if (fingerprint.value === null) {
        fingerprint.value = FingerprintSDK.getInstance();
    }

    try {
        await fingerprint.value.stopCapture();
        session.clearFingerprint();
        isScanning.value = true;
        await fingerprint.value.startCapture();
    } catch (error) {
        isScanning.value = false;
        console.error('Failed to start fingerprint scanner', error);
        toast.error('Scanner sidik jari gagal diaktifkan. Silakan coba lagi.');
    }
};

const stopScanner = async () => {
    isScanning.value = false;
    try {
        await fingerprint.value?.stopCapture();
    } catch (error) {
        console.error('Failed to stop fingerprint scanner', error);
    }
};

const closeModal = async () => {
    isModalOpen.value = false;
    await stopScanner();
    session.clearFingerprint();
    useAlternativeAuth.value = false;
    nip.value = '';
    password.value = '';
};

const switchToPassword = async () => {
    await stopScanner();
    session.clearFingerprint();
    useAlternativeAuth.value = true;
};

const switchToFingerprint = () => {
    session.clearFingerprint();
    useAlternativeAuth.value = false;
};

const verifyFingerprint = async (fingerprintSample: string) => {
    try {
        const response: any = await postResource('/verify-supervisor-auth', {
            type: 'fingerprint',
            fingerprint: fingerprintSample
        }, true);

        if (response?.status === true) {
            toast.success("Otorisasi sidik jari berhasil.");
            await closeModal();
            emit('authorized', response.data);
            hideModal();
        } else {
            toast.error(response?.message || "Gagal diverifikasi. Silakan coba lagi.");
            // Restart scanner agar bisa scan ulang tanpa menutup modal.
            if (isModalOpen.value) {
                await startScanner();
            }
        }
    } catch (e: any) {
        toast.error(e?.response?.data?.message || "Terjadi kesalahan!");
        if (isModalOpen.value) {
            await startScanner();
        }
    } finally {
        isLoading.value = false;
    }
};

const verifyByPassword = async () => {
    if (isLoading.value) {
        return;
    }
    isLoading.value = true;
    try {
        const response: any = await postResource('/verify-supervisor-auth', {
            type: 'password',
            nip: nip.value,
            password: password.value
        }, true);

        if (response?.status === true) {
            toast.success("Otorisasi menggunakan kata sandi berhasil.");
            await closeModal();
            emit('authorized', response.data);
            hideModal();
        } else {
            toast.error(response?.message || "Kredensial tidak valid.");
        }
    } catch (e: any) {
        toast.error(e?.response?.data?.message || "Verifikasi gagal!");
    } finally {
        isLoading.value = false;
    }
};

const hideModal = () => {
    const el = document.getElementById('modal-auth-supervisor');
    if (el) {
        const modal = (window as any).bootstrap.Modal.getInstance(el);
        if (modal) modal.hide();
    }
};

const handleModalShown = () => {
    isModalOpen.value = true;
    session.clearFingerprint();
};

const handleModalHidden = () => {
    isModalOpen.value = false;
    void stopScanner();
    session.clearFingerprint();
    useAlternativeAuth.value = false;
    nip.value = '';
    password.value = '';
};

// Hanya modal yang terlihat dan scanner yang benar-benar aktif yang boleh
// mengonsumsi hasil scan global.
watch(() => session.fingerprint, async (newVal) => {
    if (
        newVal
        && isModalOpen.value
        && isScanning.value
        && !useAlternativeAuth.value
        && !isLoading.value
    ) {
        isLoading.value = true;
        const fingerprintSample = newVal;
        await stopScanner();
        if (!isModalOpen.value || useAlternativeAuth.value) {
            isLoading.value = false;
            return;
        }
        await verifyFingerprint(fingerprintSample);
    }
});
</script>
