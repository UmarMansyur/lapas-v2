<template>
  <Modal modal_id="modal-transaction" title="Tambah  Transaksi Khusus"
    modalClass="modal-md">
    <div class="modal-body">
      <div class="row">
        <div class="col-md-12">
          <div class="mb-3">
            <label for="outlet_id" class="form-label">Pilih Outlet: <span class="text-danger">*</span></label>
            <select class="form-select" id="outlet_id" v-model="outlet_id">
              <option value="" disabled selected>Pilih Outlet</option>
              <option v-for="(item, index) in outlets" :key="index" :value="item.id">
                {{ item.name }}
              </option>
            </select>
          </div>
        </div>
        <div class="col-md-6">
          <div class="mb-3">
            <label for="account_id" class="form-label">Pilih Akun: <span class="text-danger">*</span></label>
            <select class="form-select" id="account_id" v-model="account_id">
              <option value="" disabled selected>Pilih Akun Saldo</option>
              <option value="1">1100 - Kas & Bank</option>
              <option value="2">1200 - Piutang Usaha</option>
              <option value="3">2101 - Hutang Usaha</option>
            </select>
          </div>
        </div>
        <div class="col-md-6">
          <div class="mb-3">
            <label for="type" class="form-label">Tipe: <span class="text-danger">*</span></label>
            <select class="form-select" id="type" v-model="type">
              <option value="" disabled selected>Pilih Tipe Transaksi</option>
              <option value="debit">Debit</option>
              <option value="credit">Kredit</option>
            </select>
          </div>
        </div>
        <div class="col-md-12">
          <div class="mb-3">
            <label for="nominal" class="form-label">Nominal: <span class="text-danger">*</span></label>
            <input type="text" class="form-control" id="nominal" v-model="inputNominal" placeholder="Masukkan Nominal"
              required @input="validateInput" />
          </div>
        </div>
        <div class="col-md-12">
          <div class="mb-3">
            <label for="notes" class="form-label">Catatan:</label>
            <textarea class="form-control" id="notes" v-model="notes" rows="5"
              placeholder="Masukkan Catatan"></textarea>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-footer d-flex justify-content-between">
      <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close" id="modal-close-transaction">
        <i class="ti ti-x"></i> <span>Tutup</span>
      </button>
      <button type="button" class="btn btn-primary" @click="openVerification" :disabled="!meta.valid">
        <i class="ti ti-send"></i> Simpan
      </button>
    </div>
  </Modal>

  <!-- Modal Verifikasi Karyawan -->
  <Modal modal_id="modal-verify-karyawan-transaction" title="Verifikasi Karyawan" modalClass="modal-md" :static="true">
    <div class="modal-body">
      <ul class="nav nav-pills mb-3 d-flex justify-content-center" id="pills-tab" role="tablist">
        <li class="nav-item" role="presentation">
          <button class="nav-link active" id="pills-fingerprint-tab" data-bs-toggle="pill" data-bs-target="#pills-fingerprint" type="button" role="tab" @click="verificationType = 'fingerprint'; initiateKaryawanFingerprint();">Sidik Jari</button>
        </li>
        <li class="nav-item" role="presentation">
          <button class="nav-link" id="pills-password-tab" data-bs-toggle="pill" data-bs-target="#pills-password" type="button" role="tab" @click="verificationType = 'password'; cancelScan();">Kata Sandi</button>
        </li>
      </ul>
      <div class="tab-content" id="pills-tabContent">
        <!-- Fingerprint Tab -->
        <div class="tab-pane fade show active" id="pills-fingerprint" role="tabpanel">
            <div class="text-center mb-4">
                <div class="bg-light rounded-circle d-inline-flex justify-content-center align-items-center mb-3" style="width: 80px; height: 80px;">
                <i class="fas fa-fingerprint fa-3x" :class="isKaryawanAuthenticated ? 'text-success' : isKaryawanAuthenticating ? 'text-primary fingerprint-animation' : 'text-muted'"></i>
                </div>
                <h6 class="mb-1">Verifikasi Identitas</h6>
                <p class="text-muted small mb-0">Scan sidik jari karyawan untuk memproses transaksi khusus.</p>
            </div>
            <div v-if="!isKaryawanAuthenticated && !isKaryawanAuthenticating" class="text-center">
                <button class="btn btn-primary px-4" @click="initiateKaryawanFingerprint">
                <i class="ti ti-fingerprint me-2"></i> Mulai Scan Sidik Jari
                </button>
            </div>
            <div v-if="isKaryawanAuthenticating && !isKaryawanAuthenticated" class="text-center">
                <div class="alert alert-primary py-3">
                <div class="mb-2"><span class="spinner-border spinner-border-sm me-2"></span> Menunggu sidik jari...</div>
                </div>
                <button class="btn btn-outline-secondary btn-sm" @click="cancelScan"><i class="ti ti-x me-1"></i>Batalkan</button>
            </div>
        </div>
        <!-- Password Tab -->
        <div class="tab-pane fade" id="pills-password" role="tabpanel">
            <div class="mb-3">
                <label class="form-label">NIP Karyawan</label>
                <input type="text" class="form-control" v-model="verifyNip" placeholder="Masukkan NIP" />
            </div>
            <div class="mb-3">
                <label class="form-label">Kata Sandi</label>
                <input type="password" class="form-control" v-model="verifyPassword" placeholder="Masukkan Kata Sandi" />
            </div>
            <div class="text-center">
                <button class="btn btn-primary px-4" @click="handlePasswordAuthentication" :disabled="!verifyNip || !verifyPassword || isVerifyingPassword">
                    <span v-if="isVerifyingPassword" class="spinner-border spinner-border-sm me-2"></span>
                    <i v-else class="ti ti-check me-2"></i> Verifikasi
                </button>
            </div>
        </div>
      </div>

      <!-- Terverifikasi -->
      <div v-if="isKaryawanAuthenticated && karyawanData" class="text-center mt-3">
        <div class="alert alert-success py-2 mb-2">
          <i class="fas fa-check-circle me-2"></i><strong>Karyawan Terverifikasi</strong>
        </div>
        <div class="bg-light rounded p-2 text-start small">
          <div class="d-flex justify-content-between mb-1"><span class="text-muted">Nama</span><span class="fw-semibold">{{ karyawanData?.nama || '-' }}</span></div>
          <div class="d-flex justify-content-between"><span class="text-muted">NIP</span><span class="fw-semibold">{{ karyawanData?.nip || '-' }}</span></div>
        </div>
        <button class="btn btn-outline-secondary btn-sm mt-2" @click="resetKaryawan"><i class="ti ti-refresh me-1"></i>Ulangi</button>
      </div>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" @click="resetKaryawan"><i class="ti ti-x me-1"></i>Tutup</button>
      <button type="button" class="btn btn-primary" @click="processTransaction" :disabled="!isKaryawanAuthenticated || isSaving">
        <span v-if="isSaving" class="spinner-border spinner-border-sm me-2"></span>
        <i v-else class="ti ti-send me-1"></i> Proses Transaksi
      </button>
    </div>
  </Modal>
</template>

<script setup lang="ts">
declare const document: any;
import { useField, useForm } from 'vee-validate';
import Modal from '../../../components/Modal.vue';
import { computed, ref, onMounted, onUnmounted, watch } from 'vue';
import * as yup from 'yup';
import useAPI from '../../../composables/api';
import { useMutation, useQueryClient } from '@tanstack/vue-query';
import toast from '../../../helpers/notify';
import { sessionStore } from '../../../stores/session';
import { convertToNumber, toIDR, validateInput } from '../../../helpers/function';
import FingerprintSDK from '../../../helpers/FingerPrintSdk';

const { outlets } = defineProps({
  outlets: {
    type: Array<{
      id: number;
      name: string;
    }>,
    required: true,
    default: () => []
  }
});


const schema = yup.object().shape({
  outlet_id: yup.string().required(),
  account_id: yup.string().required(),
  type: yup.string().required(),
  notes: yup.string().max(255),
  nominal: yup.string().required()
});

const { meta } = useForm({
  initialValues: {
    outlet_id: '',
    account_id: '',
    type: '',
    notes: '',
    nominal: 0
  },
  validationSchema: schema
});

const { value: outlet_id } = useField<string>('outlet_id');
const { value: account_id } = useField<any>('account_id');
const { value: type } = useField<string>('type');
const { value: notes } = useField<string>('notes');
const { value: nominal } = useField<number>('nominal');

const inputNominal = computed({
  get: () => nominal.value,
  set: (value: any) => {
    nominal.value = toIDR(value);
  },
});

const { postResource } = useAPI();

const queryClient = useQueryClient();
const session = sessionStore();

const mutation = useMutation({
  mutationFn: apiResource,
  onSuccess: async (data) => {
    if (data?.status) {
      toast.success('Transaksi Khusus Berhasil Disimpan!');
      await queryClient.invalidateQueries({ queryKey: ['transaction-outlet'] });
      
      
      if (typeof outlet_id !== 'undefined') outlet_id.value = '';
      emit('refresh-value');
      
      const modalEl = document.getElementById('modal-verify-karyawan-transaction');
      if (modalEl) {
        const modal = (window as any).bootstrap.Modal.getInstance(modalEl);
        modal?.hide();
      }
    }
  }
});


async function apiResource() {
  const payload = {
    outlet_id: Number(outlet_id.value),
    account_id: Number(account_id.value),
    type: type.value,
    notes: notes.value,
    nominal: convertToNumber(nominal.value.toString()),
    karyawan_id: karyawanData.value?.id
  }

  const response: any = await postResource('/special-transaction-outlet', payload, true);
  
  return response;
}

const emit = defineEmits(['refresh-value']);

// ============================
// Verifikasi Karyawan Logic
// ============================
const verificationType = ref('fingerprint');
const fingerprint = ref<any>(null);
const isKaryawanAuthenticating = ref(false);
const isKaryawanAuthenticated = ref(false);
const isScanning = ref(false);
const karyawanData = ref<any>(null);

const verifyNip = ref('');
const verifyPassword = ref('');
const isVerifyingPassword = ref(false);
const isSaving = ref(false);

onMounted(() => {
  if ((window as any).Fingerprint && fingerprint.value === null) {
    fingerprint.value = FingerprintSDK.getInstance();
  }
});

onUnmounted(async () => {
  if (fingerprint.value) {
    await fingerprint.value.stopCapture();
  }
});

watch(
  () => session.fingerprint,
  (value) => {
    if (value && !isScanning.value && verificationType.value === 'fingerprint') {
      handleFingerprintAuthentication();
    }
  }
);

const openVerification = () => {
  document.getElementById('modal-close-transaction')?.click();
  resetKaryawan();
  setTimeout(() => {
    const modalEl = document.getElementById('modal-verify-karyawan-transaction');
    if (modalEl) {
      const modal = new (window as any).bootstrap.Modal(modalEl);
      modal.show();
      initiateKaryawanFingerprint();
    }
  }, 500);
}

const initiateKaryawanFingerprint = async () => {
  if (verificationType.value !== 'fingerprint') return;
  isKaryawanAuthenticating.value = true;
  isScanning.value = false;
  isKaryawanAuthenticated.value = false;
  karyawanData.value = null;
  if ((window as any).Fingerprint) {
    if (!fingerprint.value) {
      fingerprint.value = FingerprintSDK.getInstance();
    }
    await fingerprint.value.startCapture();
  } else {
    toast.error('Perangkat fingerprint tidak terdeteksi');
  }
};

const handleFingerprintAuthentication = async () => {
  isScanning.value = true;
  const response = await postResource('/verify-supervisor-auth', {
    type: 'fingerprint',
    fingerprint: session.getFingerprint,
  }, true);

  if (response?.status === true) {
    isKaryawanAuthenticated.value = true;
    isKaryawanAuthenticating.value = false;
    karyawanData.value = response.data;
    toast.success('Karyawan terverifikasi: ' + (karyawanData.value?.nama || '-'));
  } else {
    toast.error('Sidik jari karyawan tidak dikenali!');
    resetKaryawan();
  }

  session.clearFingerprint();
  if (fingerprint.value) {
    await fingerprint.value.stopCapture();
  }
  isScanning.value = false;
};

const handlePasswordAuthentication = async () => {
  isVerifyingPassword.value = true;
  const response = await postResource('/verify-supervisor-auth', {
    type: 'password',
    nip: verifyNip.value,
    password: verifyPassword.value
  }, true);
  isVerifyingPassword.value = false;

  if (response?.status) {
    isKaryawanAuthenticated.value = true;
    karyawanData.value = response.data;
    verifyPassword.value = '';
    toast.success('Karyawan terverifikasi: ' + (karyawanData.value?.nama || '-'));
  } else {
    toast.error(response?.message || 'NIP atau kata sandi salah!');
  }
};

const cancelScan = async () => {
  if (fingerprint.value) {
    await fingerprint.value.stopCapture();
  }
  isKaryawanAuthenticating.value = false;
  isScanning.value = false;
  session.clearFingerprint();
};

const resetKaryawan = async () => {
  isKaryawanAuthenticated.value = false;
  isKaryawanAuthenticating.value = false;
  karyawanData.value = null;
  verifyPassword.value = '';
  if (fingerprint.value) {
    await fingerprint.value.stopCapture();
  }
  session.clearFingerprint();
};

const processTransaction = async () => {
  if (!isKaryawanAuthenticated.value || !karyawanData.value?.id) {
    toast.error('Verifikasi identitas karyawan terlebih dahulu!');
    return;
  }
  isSaving.value = true;
  await mutation.mutateAsync();
  isSaving.value = false;
}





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
