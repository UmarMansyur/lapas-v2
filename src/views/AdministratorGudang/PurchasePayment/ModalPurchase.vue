<template>
  <Modal modal_id="modal-purchase" :title="`Pembayaran / ${props.invoice}`" modalClass="modal-xl">
    <div class="modal-body">
      <div class="row">
        <div class="col-md-6">
          <div class="row mb-3">
            <h1 class="fs-16">Penanggung Jawab</h1>
            <div class="col-md-4">
              Nama
            </div>
            <div class="col-md-8">
              : {{ props?.purchase?.user?.username }}
            </div>
            <div class="col-md-4">
              Jenis Kelamin
            </div>
            <div class="col-md-8">
              : {{ props?.purchase?.user?.gender === 'male' ? 'Laki-laki' : 'Perempuan' }}
            </div>
            <div class="col-md-4">
              Email
            </div>
            <div class="col-md-8">
              : {{ props?.purchase?.user?.email }}
            </div>
            <div class="col-md-4">
              Alamat
            </div>
            <div class="col-md-8">
              : {{ props?.purchase?.user?.address }}
            </div>
          </div>
        </div>
        <div class="col-md-6">
          <div class="row mb-3">
            <h1 class="fs-16">Supplier</h1>
            <div class="col-md-4">
              Nama Perusahaan
            </div>
            <div class="col-md-8">
              : {{ props?.purchase?.supplier?.company_name }}
            </div>
            <!-- narahubung -->
            <div class="col-md-4">
              Nama Kontak
            </div>
            <div class="col-md-8">
              : {{ props?.purchase?.supplier?.name }}
            </div>
            <div class="col-md-4">
              Email
            </div>
            <div class="col-md-8">
              : {{ props?.purchase?.supplier?.email }}
            </div>
            <div class="col-md-4">
              Alamat
            </div>
            <div class="col-md-8">
              : {{ props?.purchase?.supplier?.address }}
            </div>
          </div>
        </div>
      </div>
      <div class="row">
        <div class="col-md-12">
          <div class="border rounded-3 p-3 mb-3 d-flex justify-content-between align-items-center">
            <div>
              Total Pembelian : Rp. <strong>{{ new Intl.NumberFormat('id-ID', {
                style: 'decimal', currency: 'IDR'
              }).format(props?.purchase?.grand_total) }}</strong>
            </div>
            <div>
              Jumlah Dibayar : Rp. <strong>{{ new Intl.NumberFormat('id-ID', {
                style: 'decimal', currency: 'IDR'
              }).format(props?.purchase?.amount_paid) }}</strong>
            </div>
            <div>
              Tanggal Pembelian : <strong>{{ new Date(props?.purchase?.purchase_date).toLocaleDateString('id-ID', {
                year: 'numeric', month: 'long', day: '2-digit' }) }}</strong>
            </div>
            <div>
              Jatuh Tempo : <strong>{{ props?.purchase?.maturity_date ? new
                Date(props?.purchase?.maturity_date).toLocaleDateString('id-ID', {
                  year: 'numeric', month: 'long', day:
                    '2-digit'
                }) : 'Tidak ada Jatuh Tempo' }}</strong>
            </div>
          </div>
          <div class="border bg-secondary rounded-3 p-3 mb-3 d-flex justify-content-center align-items-center">
            <div class="text-white fs-24 text-uppercase fw-bold">
              Sisa Pembayaran : Rp. <strong>{{ new Intl.NumberFormat('id-ID', {
                style: 'decimal', currency: 'IDR'
              }).format(props?.purchase?.remaining_amount) }}</strong>
            </div>
          </div>
        </div>
      </div>
      <div class="row">
        <div class="col-md-6">
          <label class="form-label">Sisa Kas: </label>
          <div class="input-group"></div>
          <input type="text" class="form-control" disabled
            :value="'Rp ' + new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(props.kas)">
        </div>
        <div class="col-md-6">
          <label class="form-label">Nominal Pembayaran: </label>
          <input type="text" class="form-control" 
            v-model="inputNominal"
            @input="validateInput"
            placeholder="Masukkan Nominal Pembayaran" />
        </div>
      </div>
      <div class="row">
        <h1 class="fs-16 py-3">Riwayat Pembayaran</h1>
        <div class="col-md-12">
          <div class="mb-3">
            <table class="table table-bordered table-hover">
              <thead>
                <tr>
                  <th>Tanggal Pembayaran</th>
                  <th>Operator</th>
                  <th class="text-end">Jumlah Pembayaran</th>
                  <th class="text-end">Sisa Pembayaran</th>
                  <th class="text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in props?.purchase?.purchase_payments" :key="index">
                  <td>{{ new Date(item.created_at).toLocaleDateString('id-ID', {
                    year: 'numeric', month: 'long', day:
                    '2-digit' }) }}</td>
                  <td>{{ item.user?.username }}</td>
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                  }).format(item.amount) }}</td>
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                  }).format(item.remaining_amount) }}</td>
                  <td class="text-center">
                    <span class="badge bg-success">Verified</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

    </div>
    <div class="modal-footer d-flex justify-content-between">
      <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close" id="modal-close">
        <i class="ti ti-x"></i> <span>Tutup</span>
      </button>
      <button type="button" class="btn btn-primary" @click="openVerifyModal"
        :disabled="!meta.valid">
        <i class="ti ti-fingerprint"></i> <span>Bayar & Verifikasi</span>
      </button>
    </div>
  </Modal>

  <!-- Modal Verifikasi Karyawan untuk Pembayaran -->
  <Modal modal_id="modal-verify-karyawan-payment" title="Verifikasi Karyawan — Konfirmasi Pembayaran" modalClass="modal-md" :static="true">
    <div class="modal-body">
      <div class="text-center mb-4">
        <div class="bg-light rounded-circle d-inline-flex justify-content-center align-items-center mb-3"
           style="width: 80px; height: 80px;">
          <i class="fas fa-fingerprint fa-3x"
             :class="isKaryawanAuthenticated ? 'text-success' : isKaryawanAuthenticating ? 'text-primary fingerprint-animation' : 'text-muted'"></i>
        </div>
        <h6 class="mb-1">Verifikasi Pembayaran Hutang</h6>
        <p v-if="pendingNominal" class="badge bg-primary mb-1">
          Nominal: Rp {{ new Intl.NumberFormat('id-ID').format(pendingNominal) }}
        </p>
        <p class="text-muted small mb-0">
          Scan sidik jari karyawan untuk memproses pembayaran. Kas dan hutang akan diupdate setelah verifikasi.
        </p>
      </div>

      <!-- Tab Pilihan -->
      <ul class="nav nav-pills mb-3 d-flex justify-content-center" id="pills-tab-payment" role="tablist">
        <li class="nav-item" role="presentation">
          <button class="nav-link active" id="pills-fingerprint-payment-tab" data-bs-toggle="pill" data-bs-target="#pills-fingerprint-payment" type="button" role="tab" @click="initiateKaryawanFingerprint">Sidik Jari</button>
        </li>
        <li class="nav-item" role="presentation">
          <button class="nav-link" id="pills-password-payment-tab" data-bs-toggle="pill" data-bs-target="#pills-password-payment" type="button" role="tab" @click="cancelScan">Kata Sandi</button>
        </li>
      </ul>

      <div class="tab-content" id="pills-tabContentPayment">
        <!-- Fingerprint Tab -->
        <div class="tab-pane fade show active" id="pills-fingerprint-payment" role="tabpanel">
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
        </div>

        <!-- Password Tab -->
        <div class="tab-pane fade" id="pills-password-payment" role="tabpanel">
          <div class="mb-3">
            <label class="form-label">NIP Karyawan</label>
            <input type="text" class="form-control" v-model="verifyNip" placeholder="Masukkan NIP" />
          </div>
          <div class="mb-3">
            <label class="form-label">Kata Sandi</label>
            <input type="password" class="form-control" v-model="verifyPassword" placeholder="Masukkan Kata Sandi" @keyup.enter="handlePasswordAuthentication" />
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
      <div class="mt-4 p-3 bg-light rounded" v-if="pendingNominal">
        <h6 class="mb-3">Ringkasan Pembayaran</h6>
        <div class="d-flex justify-content-between mb-2">
          <span class="text-muted">Invoice</span>
          <span class="fw-semibold font-monospace">{{ props?.purchase?.invoice_number }}</span>
        </div>
        <div class="d-flex justify-content-between mb-2">
          <span class="text-muted">Nominal</span>
          <span class="fw-semibold">Rp {{ new Intl.NumberFormat('id-ID').format(pendingNominal) }}</span>
        </div>
      </div>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" @click="resetKaryawan">
        <i class="ti ti-x me-1"></i>Batal
      </button>
      <button type="button" class="btn btn-primary" @click="submitPayment"
          :disabled="!isKaryawanAuthenticated || isVerifying">
        <span v-if="isVerifying" class="spinner-border spinner-border-sm me-2"></span>
        <i v-else class="ti ti-send me-1"></i>
        Proses Pembayaran
      </button>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import { useField, useForm } from 'vee-validate';
import Modal from '../../../components/Modal.vue';
import * as yup from 'yup';
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { convertToNumber, toIDR, validateInput } from '../../../helpers/function';
import useAPI from '../../../composables/api';
import { useQueryClient } from '@tanstack/vue-query';
import toast from '../../../helpers/notify';
import FingerprintSDK from '../../../helpers/FingerPrintSdk';
import { sessionStore } from '../../../stores/session';

const session = sessionStore();

const props = defineProps({
  title: {
    type: String,
    default: 'Tambah Data Bank'
  },
  purchase: {
    type: Object,
  },
  invoice: {
    type: String,
    default: ''
  },
  kas: {
    type: Number,
    default: 0
  }
});

const schema = yup.object().shape({
  nominal: yup.string().required(),
});

const { meta } = useForm({
  validationSchema: schema,
  initialValues: {
    nominal: 0,
  },
});

const { value: nominal } = useField<string>('nominal');

const inputNominal = computed({
  get: () => nominal.value,
  set: (value: any) => {
    nominal.value = toIDR(value);
  },
});

const { patchResource, postResource } = useAPI();

const queryClient = useQueryClient();

// ============================
// Fingerprint Karyawan Logic
// ============================
const fingerprint = ref<any>(null);
const isKaryawanAuthenticating = ref(false);
const isKaryawanAuthenticated = ref(false);
const isScanning = ref(false);
const karyawanData = ref<any>(null);
const isVerifying = ref(false);
const pendingNominal = ref<number>(0);

const verifyNip = ref('');
const verifyPassword = ref('');
const isVerifyingPassword = ref(false);

onMounted(() => {
  if (fingerprint.value === null) {
    fingerprint.value = new FingerprintSDK();
  }
});

onUnmounted(async () => {
  await fingerprint.value?.stopCapture();
  fingerprint.value = null;
});

watch(
  () => session.fingerprint,
  (value) => {
    if (value && !isScanning.value) {
      handleKaryawanAuthentication();
    }
  }
);

const initiateKaryawanFingerprint = async () => {
  isKaryawanAuthenticating.value = true;
  isScanning.value = false;
  isKaryawanAuthenticated.value = false;
  karyawanData.value = null;
  if (fingerprint.value !== null) {
    await fingerprint.value.startCapture();
  } else {
    fingerprint.value = new FingerprintSDK();
    await fingerprint.value.startCapture();
  }
};

const handleKaryawanAuthentication = async () => {
  isScanning.value = true;
  const response = await postResource('/scan-fingerprint-karyawan', {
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
  await fingerprint.value?.stopCapture();
  isScanning.value = false;
};

const cancelScan = async () => {
  await fingerprint.value?.stopCapture();
  isKaryawanAuthenticating.value = false;
  isScanning.value = false;
  session.clearFingerprint();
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

const resetKaryawan = async () => {
  isKaryawanAuthenticated.value = false;
  isKaryawanAuthenticating.value = false;
  karyawanData.value = null;
  verifyPassword.value = '';
  verifyNip.value = '';
  await fingerprint.value?.stopCapture();
  session.clearFingerprint();
};

// ============================
// Payment Flow: Verify → Pay
// ============================

// Step 1: Klik "Bayar & Verifikasi" → simpan nominal, buka modal verify
const openVerifyModal = async () => {
  if (!nominal.value) {
    toast.error('Nominal Pembayaran Harus Diisi!');
    return;
  }

  pendingNominal.value = convertToNumber(nominal.value);
  await resetKaryawan();

  // Close purchase modal
  document.getElementById('modal-close')?.click();

  // Open verify modal
  setTimeout(() => {
    const modalEl = document.getElementById('modal-verify-karyawan-payment');
    if (modalEl) {
      const modal = new (window as any).bootstrap.Modal(modalEl);
      modal.show();
    }
  }, 500);
}

// Step 2: Setelah karyawan terverifikasi → proses pembayaran via API
const submitPayment = async () => {
  if (!isKaryawanAuthenticated.value || !karyawanData.value) {
    toast.error('Verifikasi karyawan terlebih dahulu!');
    return;
  }
  if (!pendingNominal.value) {
    toast.error('Nominal pembayaran tidak valid');
    return;
  }

  isVerifying.value = true;
  const response = await patchResource(`/purchase/${props.purchase?.id}/payment-purchase`, {
    nominal: pendingNominal.value,
    karyawan_id: karyawanData.value.id,
  }, true);
  isVerifying.value = false;

  if (response?.status) {
    toast.success('Pembayaran berhasil diverifikasi dan diproses!');
    pendingNominal.value = 0;
    nominal.value = '';
    await resetKaryawan();

    const modalEl = document.getElementById('modal-verify-karyawan-payment');
    if (modalEl) {
      const modal = (window as any).bootstrap.Modal.getInstance(modalEl);
      modal?.hide();
    }

    await queryClient.invalidateQueries({ queryKey: ['purchase'] });
  } else {
    toast.error(response?.message || 'Pembayaran gagal');
  }
}
</script>