<template>
  <Parent>
    <BreadCrumb title="Penarikan Saldo" subtitle="Manajemen Penarikan Saldo">
      <div class="page-btn gap-2 d-flex">
        <button v-if="isAuthenticated" class="btn btn-secondary" @click="resetAuthentication">
          <i class="ti ti-arrow-back me-1"></i> Kembali ke Verifikasi
        </button>
      </div>
    </BreadCrumb>

    <!-- Initial security verification screen -->
    <div v-if="!isAuthenticated && !isAuthenticating" class="row justify-content-center">
      <div class="col-md-12">
        <div class="card border-0" style="height: 80vh;">
          <div class="card-body p-5 d-flex flex-column justify-content-center align-items-center">
            <div class="mb-4 security-icon">
              <i class="fas fa-shield-alt fa-4x text-primary"></i>
            </div>
            <h3 class="mb-3 text-primary">Verifikasi Keamanan</h3>
            <p class="text-muted mb-4">Untuk keamanan transaksi, silakan verifikasi identitas Anda dengan sidik jari</p>

            <button class="btn btn-primary btn-lg rounded-pill px-5" @click="initiateFingerprint">
              <i class="fas fa-fingerprint me-2"></i>Verifikasi Identitas
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Fingerprint scanning animation with different design -->
    <div v-if="isAuthenticating" class="row justify-content-center">
      <div class="col-md-12">
        <div class="card" style="height: 70vh;">
          <div class="card-body p-4 d-flex flex-column justify-content-center align-items-center">
            <div class="scan-animation mb-4">
              <div class="scan-circle">
                <i class="fas fa-fingerprint fa-4x text-primary"></i>
              </div>
              <div class="scan-line"></div>
            </div>
            <h4 class="mb-2">Memindai Sidik Jari</h4>
            <p class="text-muted mb-4">Pastikan jari Anda bersih dan posisi tepat pada sensor</p>

            <button class="btn btn-link text-primary" @click="cancel">
              <i class="fas fa-times me-2"></i>Batalkan Proses
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- After authentication - Withdrawal interface with different layout -->
    <div v-if="isAuthenticated" class="row">
      <!-- User Info Card (Horizontal layout) -->
      <div class="col-12">
        <div class="card">
          <div class="card-body p-0">
            <div class="row g-0">
              <div class="col-md-2 bg-primary text-white d-flex align-items-center justify-content-center p-3">
                <div class="overflow-hidden" style="width: 150px; height: 150px; border-radius: 50%; border: 3px solid white;">
                  <img :src="userData?.photo" alt="User Photo" class="img-fluid"
                    v-if="userData?.photo !== null && userData?.photo !== ''" />
                </div>
              </div>
              <div class="col-md-7 p-3">
                <h4 class="mb-1">{{ userData?.name }}</h4>
                <div class="d-flex mb-2 align-items-center ">
                  <div class="badge bg-light text-dark me-2">
                    <i class="fas fa-id-card me-1"></i> NIK: {{ userData?.nik }}
                  </div>
                  <div class="badge bg-light text-dark">
                    <i class="fas fa-fingerprint me-1"></i> No. Reg: {{ userData?.registration_number }}
                  </div>
                </div>
                <div class="d-flex mb-2 align-items-center ">
                  <div class="badge bg-light text-dark me-2">
                    <i class="ti ti-box me-1"></i> {{ userData?.block?.name }}
                  </div>
                  <div class="badge bg-light text-dark">
                    <i class="fas fa-door-open me-1"></i> {{ userData?.room_number }}
                  </div>
                </div>
              </div>
              <div class="col-md-3 p-3 bg-secondary border-start">
                <div class="text-center">
                  <p class="text-muted mb-1">Saldo Tersedia</p>
                  <h3 class="text-white fw-bold mb-0">{{ formatRupiah(userData?.balance) }}</h3>
                  <small class="text-muted">
                    <i class="fas fa-clock me-1"></i>
                    Update: {{ new Date(userData?.balance_history[0]?.created_at).toLocaleString('id-ID', {
                      dateStyle:
                        'short', timeStyle: 'short'
                    }) }}
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Interface with 2 columns -->
      <div class="col-lg-8">
        <div class="card">
          <div class="card-header">
            <h5>
              <i class="fas fa-money-bill-wave text-primary me-2"></i>
              Penarikan Saldo
            </h5>
          </div>
          <div class="card-body">
            <div class="mb-4">
              <label class="form-label">Jumlah Penarikan</label>
              <div class="withdrawal-amount">
                <div class="input-group">
                  <span class="input-group-text">
                    <i class="fas fa-money-bill-wave"></i>
                  </span>
                  <input type="number" class="form-control" v-model="withdrawAmount"
                    placeholder="Masukkan jumlah penarikan" min="10000" step="1000" required>
                </div>
                <small class="text-muted mt-2 d-block">
                  Minimal penarikan Rp 10.000. Maksimal penarikan sebesar saldo tersedia.
                </small>
              </div>
            </div>

            <!-- Predefined amounts with different button style -->
            <div class="mb-4">
              <label class="form-label">Pilihan Cepat</label>
              <div class="d-flex flex-wrap gap-2">
                <button v-for="(item, index) in predefinedAmounts" :key="index" class="btn rounded-pill"
                  :class="withdrawAmount === item.value ? 'btn-primary' : 'btn-white'"
                  @click="handleAmountSelect(item.value)">
                  {{ item.label }}
                </button>
              </div>
            </div>

            <!-- Withdrawal method -->
            <div class="mb-4">
              <label class="form-label">Metode Penarikan</label>
              <div class="form-check mb-2">
                <input class="form-check-input" type="radio" name="withdrawMethod" id="cash" checked>
                <label class="form-check-label d-flex align-items-center" for="cash">
                  <span class="bg-light p-2 rounded me-2">
                    <i class="fas fa-money-bill text-success"></i>
                  </span>
                  Tunai
                </label>
              </div>
            </div>

            <!-- Receipt -->
            <div class="mb-4">
              <label class="form-label d-flex justify-content-between">
                <span>Cetak Bukti Penarikan</span>
                <div class="form-check form-switch">
                  <input class="form-check-input" type="checkbox" id="printReceipt" v-model="isPrint">
                </div>
              </label>
            </div>

            <!-- Summary -->
            <div class="bg-light rounded-3 p-3 mb-4">
              <div class="d-flex justify-content-between mb-2">
                <span>Jumlah Penarikan:</span>
                <span class="fw-bold">{{ formatRupiah(withdrawAmount) }}</span>
              </div>
              <div class="d-flex justify-content-between mb-2">
                <span>Biaya Layanan:</span>
                <span>
                  <!-- 5% dari jumlah penarikan -->
                  <span class="text-danger">{{ formatRupiah(Number(withdrawAmount) * 0.05) }} (5%)</span>
                </span>
              </div>
              <div class="d-flex justify-content-between mb-2">
                <span>Nominal Pembulatan:</span>
                <span>
                  <!-- 5% dari jumlah penarikan -->
                  <span class="text-danger">{{ formatRupiah((Number(withdrawAmount) -  Number(withdrawAmount) * 0.05) % 5000) }}</span>
                </span>
              </div>
              <hr>
              <div class="d-flex justify-content-between">
                <span>Total Diterima:</span>
                <!-- Jumlah Penarikan dikurangi biaya layanan dan nominal pembulatan -->
                <span class="fw-bold">{{ formatRupiah((Number(withdrawAmount) - Number(withdrawAmount) * 0.05) - ((Number(withdrawAmount) - Number(withdrawAmount) * 0.05) % 5000)) }}</span>
              </div>
            </div>

            <!-- Action buttons with different layout -->
            <div class="d-flex gap-2 mb-3">
              <button class="btn btn-outline-secondary flex-grow-1" @click="resetForm">
                <i class="fas fa-redo me-1"></i> Reset
              </button>
              <button class="btn btn-primary flex-grow-1" :disabled="!isValidAmount || isProcessing"
                @click="processWithdrawal">
                <span v-if="isProcessing" class="spinner-border spinner-border-sm me-2" role="status"></span>
                <span v-else><i class="fas fa-check-circle me-1"></i></span>
                {{ isProcessing ? 'Memproses...' : 'Konfirmasi Penarikan' }}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div class="col-lg-4">
        <div class="card mb-4">
          <div class="card-body">
            <h6 class="mb-3">Riwayat Top Up/Withdraw Terakhir</h6>
            <div class="d-flex justify-content-between align-items-center mb-3 p-2 bg-light rounded"
              v-for="(item, index) in userData?.balance_history" :key="index">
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
              <button class="btn btn-outline-primary btn-sm" v-if="userData?.balance_history.length > 0"
                data-bs-toggle="modal" data-bs-target="#modal-riwayat">
                Lihat Semua Riwayat
              </button>
              <ModalRiwayatSaldo :endpoint="'/history-balance-prisoner/' + userData?.id" :userData="userData" />
            </div>
          </div>
        </div>
      </div>
    </div>

  </Parent>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import useAPI from '../../../composables/api';
import FingerprintSDK from '../../../helpers/FingerPrintSdk';
import toast from '../../../helpers/notify';
import { sessionStore } from '../../../stores/session';
import ModalRiwayatSaldo from '../../../components/ModalRiwayatSaldo.vue';
import axios from 'axios';

// Authentication and user states
const isAuthenticated = ref(false);
const isAuthenticating = ref(false);
const isProcessing = ref(false);
const isScanning = ref(false);
const withdrawAmount = ref('');
const transactionSuccess = ref(false);
const showResultModal = ref(false);

const userData = ref<any>();

const fingerprint = ref<any>(null);
const session = sessionStore();

const isValidAmount = computed(() => {
  const amount = Number(withdrawAmount.value);
  return amount >= 10000 && amount <= (userData.value?.balance || 0);
});


const predefinedAmounts = [
  { value: '50000', label: 'Rp 50.000' },
  { value: '100000', label: 'Rp 100.000' },
  { value: '200000', label: 'Rp 200.000' },
  { value: '500000', label: 'Rp 500.000' },
];

const isPrint = ref(false);

// Handle amount selection from predefined values
const handleAmountSelect = (value: string) => {
  withdrawAmount.value = value;
};

// Initialize fingerprint scanner on component mount
onMounted(() => {
  if (fingerprint.value === null) {
    fingerprint.value = new FingerprintSDK();
  }
});

// Clean up fingerprint scanner on component unmount
onUnmounted(async () => {
  await fingerprint.value?.stopCapture();
  fingerprint.value = null;
});

// Watch for session changes
watch(session, (value) => {
  if (value && !isScanning.value) {
    handleAuthentication();
  }
});


const initiateFingerprint = async () => {
  isAuthenticating.value = true;
  isScanning.value = false;
  if (fingerprint.value !== null) {
    await fingerprint.value.startCapture();
  } else {
    fingerprint.value = new FingerprintSDK();
    await fingerprint.value.startCapture();
  }
};


const cancel = async () => {
  if (fingerprint.value) {
    fingerprint.value.stopCapture();
    fingerprint.value = null;
  }
  isAuthenticated.value = false;
  isAuthenticating.value = false;
  withdrawAmount.value = '';
  userData.value = null;
};

const { postResource, baseURL, printerURL } = useAPI();

const handleAuthentication = async () => {
  isScanning.value = true;
  const result = await checkFingerprint();
  if (result) {
    toast.success('Sidik jari terdeteksi!');
  }
};

const checkFingerprint = async () => {
  const response = await postResource('/scan-fingerprint', { fingerprint: session.getFingerprint }, true);
  if (response?.status === true) {
    isAuthenticating.value = false;
    isAuthenticated.value = true;
    userData.value = response.data;
    userData.value.photo = baseURL + '/storage/' + userData.value.photo;
    return true;
  } else {
    toast.error('Data sidik jari tidak cocok!');
    isAuthenticating.value = false;
    isAuthenticated.value = false;
    withdrawAmount.value = '';
    cancel();
    return;
  }
};

const processWithdrawal = async () => {
  if (!isValidAmount.value) {
    if (Number(withdrawAmount.value) < 10000) {
      toast.error('Jumlah minimum penarikan adalah Rp 10.000');
    } else if (Number(withdrawAmount.value) > userData.value.balance) {
      toast.error('Jumlah penarikan melebihi saldo tersedia');
    }
    return;
  }

  isProcessing.value = true;
  const session = sessionStore();
  const response = await postResource('/withdraw', {
    prisoner_id: userData.value.id,
    nominal: Number(withdrawAmount.value),
    registration_number: userData.value.registration_number === null ? userData.value.nik : userData.value.registration_number,
    is_print: isPrint.value,
  }, true);

  isProcessing.value = false;

  if (response?.status === true) {
    transactionSuccess.value = true;
    const result = await checkFingerprint();
    if (result) {
      toast.success('Penarikan berhasil!');
    }

    if (isPrint.value === true) {
      await axios.post(printerURL + '/withdraw.php', {
        registration_number: response.data.registration_number,
        name: response.data.name,
        biaya_admin: response.data.biaya_admin,
        nominal_pembulatan: response.data.nominal % 5000,
        nominal: response.data.nominal - (response.data.nominal % 5000),
        cashier: session.user?.username
      });
    }

  } else {
    transactionSuccess.value = false;
  }

  handleAmountSelect('');
  isProcessing.value = false;
  showResultModal.value = true;
};


// Reset the withdrawal form
const resetForm = () => {
  withdrawAmount.value = '';
};

// Reset authentication and go back to login screen
const resetAuthentication = () => {
  isAuthenticated.value = false;
  withdrawAmount.value = '';
  cancel();
};

// Format currency to Indonesian Rupiah
const formatRupiah = (value: number | string) => {
  if (!value) return 'Rp 0';
  const numValue = typeof value === 'string' ? parseInt(value) : value;
  return 'Rp ' + numValue.toLocaleString('id-ID');
};
</script>

<style scoped>
/* Scan animation */
.scan-animation {
  position: relative;
  width: 120px;
  height: 120px;
  margin: 0 auto;
}

.scan-circle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background-color: rgba(220, 53, 69, 0.1);
  animation: pulse 2s infinite;
}

.scan-line {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 5px;
  background-color: rgba(220, 53, 69, 0.7);
  border-radius: 5px;
  animation: scan 1.5s infinite;
}

@keyframes pulse {
  0% {
    transform: scale(0.9);
    box-shadow: 0 0 0 0 rgba(220, 53, 69, 0.7);
  }

  70% {
    transform: scale(1);
    box-shadow: 0 0 0 15px rgba(220, 53, 69, 0);
  }

  100% {
    transform: scale(0.9);
  }
}

@keyframes scan {
  0% {
    top: 0;
    opacity: 0.8;
  }

  50% {
    top: 115px;
    opacity: 0.8;
  }

  100% {
    top: 0;
    opacity: 0.8;
  }
}
</style>