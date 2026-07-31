<template>
  <Parent>
    <BreadCrumb title="Top Up Saldo" subtitle="Manajemen Top Up Saldo">
      <div class="page-btn gap-2 d-flex">
        <button v-if="isAuthenticated" class="btn btn-secondary" @click="resetAuthentication">
          <i class="ti ti-refresh me-1"></i>Ulangi Autentikasi
        </button>
      </div>
    </BreadCrumb>

    <!-- Initial fingerprint authentication screen -->
    <div v-if="!isAuthenticated && !isAuthenticating" class="row justify-content-center">
      <div class="col-md-12">
        <div class="card text-center" style="height: 80vh;">
          <div class="card-body p-5 d-flex flex-column justify-content-center align-items-center">
            <div class="mb-4">
              <i class="fas fa-lock fa-3x text-primary"></i>
            </div>
            <h3 class="mb-3">Verifikasi Identitas</h3>
            <p class="text-muted mb-4">Silakan autentikasi dengan sidik jari untuk mengakses informasi saldo dan
              melakukan top up</p>

            <button class="btn btn-primary btn-lg px-4" @click="initiateFingerprint">
              <i class="fas fa-fingerprint me-2"></i>Autentikasi dengan Sidik Jari
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Fingerprint scanning process screen -->
    <div v-if="isAuthenticating" class="row justify-content-center mt-5">
      <div class="col-md-12">
        <div class="card text-center" style="height: 75vh;">
          <div class="card-body p-5 d-flex flex-column justify-content-center align-items-center">
            <div class="fingerprint-animation mb-4">
              <i class="fas fa-fingerprint fa-5x text-primary"></i>
            </div>
            <h3 class="mb-3">Letakkan Jari Anda pada Sensor</h3>
            <p class="text-muted mb-4">Menggunakan sidik jari yang telah terdaftar di sistem</p>

            <button class="btn btn-link text-muted mt-3" @click="cancel">
              Batalkan
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- After authentication - User information and top up form -->
    <div v-if="isAuthenticated" class="row mt-4">
      <div class="col-lg-4">
        <div class="card">
          <div class="card-body">
            <div class="text-center mb-4">
              <div class="position-relative d-inline-block">
                <img :src="userData?.photo" class="rounded-circle border" alt="User Photo" width="100" height="100" v-if="userData?.photo">
                <span class="position-absolute bottom-0 end-0 bg-info rounded-circle p-1 border border-white" style="width: 30px; height: 30px;">
                  <i class="fas fa-check text-white small"></i>
                </span>
              </div>
              <h5 class="mt-3 mb-1">{{ userData?.name }}</h5>
              <p class="text-muted small mb-0">NIK: {{ userData?.nik }}</p>
              <p class="text-muted small mb-0">No. Registrasi: {{ userData?.registration_number }}</p>
            </div>

            <div class="bg-light rounded p-3 mb-3">
              <div class="d-flex justify-content-between">
                <span class="text-muted">Saldo Saat Ini</span>
                <span class="fw-bold text-primary">{{ formatRupiah(userData?.balance) }}</span>
              </div>
              <small class="text-muted d-block mt-2">
                <i class="fas fa-clock me-1"></i>
                Terakhir diperbarui: {{ new Date(userData?.balance_history[0]?.created_at).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }) }}
              </small>
            </div>

            <h6 class="mt-4 mb-3">Riwayat Top Up/Withdraw Terakhir</h6>

            <!-- History items -->
            <div class="d-flex justify-content-between align-items-center mb-3 p-2 bg-light rounded" v-for="(item, index) in userData?.balance_history" :key="index">
              <div class="small">
                <p class="mb-0 fw-bold">{{ formatRupiah(item.nominal) }}</p>
                <small class="text-muted">
                  <i class="fas fa-clock me-1"></i>
                  {{ new Date(item.created_at).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }) }}
                </small>
              </div>
              <span class="badge bg-success" v-if="item.type === 'credit'">
                Kredit
              </span>
              <span class="badge bg-danger" v-if="item.type === 'debit'">
                Debit
              </span>
            </div>

            <div v-if="userData?.balance_history.length === 0" class="text-center text-muted mt-3">
              <i class="fas fa-exclamation-circle fa-2x"></i>
              <p class="mt-2">Tidak ada riwayat top up</p>
            </div>
            

            <div class="text-center mt-3">
              <ModalRiwayatSaldo :endpoint="'/history-balance-prisoner/' + userData?.id" :userData="userData" />
              <button class="btn btn-outline-primary btn-sm" v-if="userData?.balance_history.length > 0" data-bs-toggle="modal" data-bs-target="#modal-riwayat">
                Lihat Semua Riwayat
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="col-lg-8">
        <div class="card">
          <div class="card-body">
            <h5 class="card-title">
              <i class="fas fa-plus-circle me-2 text-primary"></i>
              Top Up Saldo
            </h5>
            <p class="text-muted">Masukkan jumlah yang ingin Anda tambahkan ke saldo Anda</p>

            <!-- Predefined amounts -->
            <div class="mt-4">
              <label class="form-label">Pilih Jumlah</label>
              <div class="d-flex flex-wrap gap-2">
                <button v-for="(item, index) in predefinedAmounts" :key="index" class="btn"
                  :class="topUpAmount === item.value ? 'btn-primary' : 'btn-white'"
                  @click="handleAmountSelect(item.value)">
                  {{ item.label }}
                </button>
              </div>
            </div>

            <!-- Custom amount -->
            <div class="mt-3">
              <label class="form-label">Atau Masukkan Jumlah Lain</label>
              <div class="input-group">
                <span class="input-group-text">
                  <i class="ti ti-cash"></i>
                </span>
                <input type="number" class="form-control" v-model="topUpAmount" placeholder="Masukkan jumlah">
              </div>
            </div>

            <!-- Payment method -->
            <div class="mt-3">
              <label class="form-label">Metode Pembayaran</label>
              <div class="form-check">
                <input class="form-check-input" type="radio" name="paymentMethod" id="cash" checked>
                <label class="form-check-label" for="cash">
                  <i class="fas fa-money-bill-wave me-2 text-success"></i>Tunai
                </label>
              </div>
            </div>

            <!-- Summary -->
            <div class="mt-4 p-3 bg-secondary rounded">
              <h6 class="mb-3 text-white">Ringkasan Top Up</h6>
              <div class="d-flex justify-content-between mb-2">
                <span>Jumlah Top Up:</span>
                <span class="fw-bold">{{ formatRupiah(topUpAmount) }}</span>
              </div>
              <div class="d-flex justify-content-between mb-2">
                <span>Biaya Layanan:</span>
                <span>Rp 0</span>
              </div>
              <hr>
              <div class="d-flex justify-content-between">
                <span>Total:</span>
                <span class="fw-bold">{{ formatRupiah(topUpAmount) }}</span>
              </div>
            </div>

            <div class="mt-4">
              <button class="btn btn-primary w-100" :disabled="!topUpAmount || isProcessing" @click="processTopUp">
                <span v-if="isProcessing" class="spinner-border spinner-border-sm me-2" role="status"></span>
                <span v-else><i class="fas fa-save me-2"></i></span>
                {{ isProcessing ? 'Memproses...' : 'Simpan Top Up' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

   
  </Parent>
</template>

<script setup lang="ts">
import BreadCrumb from '../../../components/BreadCrumb.vue';
import ModalRiwayatSaldo from '../../../components/ModalRiwayatSaldo.vue';
import useAPI from '../../../composables/api';
import FingerprintSDK from '../../../helpers/FingerPrintSdk';
import toast from '../../../helpers/notify';
import { sessionStore } from '../../../stores/session';
import Parent from '../../Layout/Parent.vue';
import { onMounted, onUnmounted, ref, watch } from 'vue';

// Authentication and user data states
const isAuthenticated = ref(false);
const isAuthenticating = ref(false);
const topUpAmount = ref('');
const isProcessing = ref(false);

// Mock user data that would be loaded after authentication
const userData = ref<any>();

const predefinedAmounts = [
  { value: '25000', label: 'Rp 25.000' },
  { value: '50000', label: 'Rp 50.000' },
  { value: '100000', label: 'Rp 100.000' },
  { value: '200000', label: 'Rp 200.000' },
  { value: '500000', label: 'Rp 500.000' },
];

const handleAmountSelect = (value: string) => {
  topUpAmount.value = value;
};

const fingerprint = ref<any>(null);
const session = sessionStore();

onMounted(() => {
  if (fingerprint.value === null) {
    fingerprint.value = new FingerprintSDK();
  }
});

onUnmounted(async() => {
  await fingerprint.value.stopCapture();
  fingerprint.value = null;
})


watch(session, (value) => {
  if (value && !isScanning.value) {
    handleAuthentication();
  }
})

const initiateFingerprint = async () => {
  isAuthenticating.value = true;
  isScanning.value = false;
  if (fingerprint.value !== null) {
    await fingerprint.value.startCapture();
  } else {
    fingerprint.value = new FingerprintSDK();
    await fingerprint.value.startCapture();
  }
}

const cancel = async () => {
  // try to fingerprint.value
  if (fingerprint.value) {
    fingerprint.value.stopCapture();
    fingerprint.value = null;
  }
  isAuthenticated.value = false;
  isAuthenticating.value = false;
  // isScanning.value = false;
  topUpAmount.value = '';
  userData.value = null;
}

const { postResource, baseURL } = useAPI();
const isScanning = ref(false);

const handleAuthentication = async () => {
  isScanning.value = true;
  const response = await postResource('/scan-fingerprint', { fingerprint: session.getFingerprint }, true);
  if(response?.status === true) {
    isAuthenticating.value = false;
    isAuthenticated.value = true;
    userData.value = response.data;
    userData.value.photo = baseURL + '/storage/' + userData.value.photo;
    toast.success('Autentikasi berhasil!');

  } else {
    toast.error('Data sidik jari tidak ditemukan!');
    isAuthenticating.value = false;
    isAuthenticated.value = false;
    topUpAmount.value = '';
    cancel();
    return;
  }

};

const processTopUp = async() => {
  // Sementara: top up dari outlet kantin dinonaktifkan.
  if (session.active_outlet?.type === 'kantin') {
    toast.error('Top up dari kantin sedang dinonaktifkan sementara.');
    return;
  }

  if (!topUpAmount.value) {
    toast.error('Silakan masukkan jumlah top up');
    return;
  }

  isProcessing.value = true;

  const response = await postResource('/topup', {
    outlet_id: session.active_outlet?.id,
    prisoner_id: userData.value.id,
    nominal: Number(topUpAmount.value),
    registration_number: userData.value.registration_number === null ? userData.value.nik : userData.value.registration_number,
  }, true);

  isProcessing.value = false;
  if (response?.status === true) {
    userData.value.balance += Number(topUpAmount.value);
    toast.success('Top up berhasil!');
  } else {
    toast.error('Top up gagal!');
  }

};

const resetAuthentication = () => {
  isAuthenticated.value = false;
  topUpAmount.value = '';
  cancel();
};

const formatRupiah = (value: number | string) => {
  if (!value) return 'Rp 0';
  const numValue = typeof value === 'string' ? parseInt(value) : value;
  return 'Rp ' + numValue.toLocaleString('id-ID');
};
</script>


<style scoped>
.fingerprint-animation {
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0% {
    opacity: 0.6;
  }

  50% {
    opacity: 1;
  }

  100% {
    opacity: 0.6;
  } 
}

.toast {
  opacity: 1 !important;
}
</style>