<template>
  <Parent>
    <BreadCrumb title="Absensi Karyawan" subtitle="Rekam Kehadiran Lewat Sidik Jari">
      <div class="page-btn gap-2 d-flex">
        <button 
          v-if="isAuthenticated && !isSuccess" 
          class="btn btn-secondary" 
          @click="resetAuthentication"
        >
          <i class="ti ti-refresh me-1"></i>Ulangi Autentikasi
        </button>
        <button 
          v-if="isSuccess" 
          class="btn btn-primary" 
          @click="goToAbsensiList"
        >
          <i class="ti ti-list me-1"></i>Lihat Daftar Absensi
        </button>
      </div>
    </BreadCrumb>

    <!-- Jika belum autentikasi -->
    <div v-if="!isAuthenticated && !isAuthenticating && !isSuccess" class="row justify-content-center">
      <div class="col-md-12">
        <div class="card text-center" style="min-height: 70vh;">
          <div class="card-body p-5 d-flex flex-column justify-content-center align-items-center">
            <div class="mb-4">
              <i class="fas fa-fingerprint fa-5x text-primary mb-3 animate-pulse"></i>
            </div>
            <h2 class="mb-3">Verifikasi Sidik Jari</h2>
            <p class="text-muted mb-4">Letakkan jari Anda pada sensor untuk memulai absensi</p>
            
            <!-- Info Card -->
            <div class="alert alert-info mb-4" role="alert">
              <i class="fas fa-info-circle me-2"></i>
              <strong>Catatan:</strong> Absensi pertama akan dicatat sebagai jam masuk, absensi kedua sebagai jam keluar
            </div>
            
            <button class="btn btn-primary btn-lg px-5 py-3" @click="initiateFingerprint">
              <i class="fas fa-fingerprint me-2"></i>
              Mulai Absensi
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Autentikasi sedang berlangsung -->
    <div v-if="isAuthenticating && !isSuccess" class="row justify-content-center">
      <div class="col-md-8">
        <div class="card text-center" style="min-height: 50vh;">
          <div class="card-body d-flex flex-column justify-content-center align-items-center">
            <div class="spinner-border text-primary mb-4" style="width: 4rem; height: 4rem;" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
            <h3 class="mb-3">Mendeteksi Sidik Jari...</h3>
            <p class="text-muted mb-4">Pastikan jari Anda berada di sensor</p>
            <div class="progress mb-3" style="width: 300px; height: 8px;">
              <div class="progress-bar progress-bar-striped progress-bar-animated" 
                   role="progressbar" 
                   style="width: 100%">
              </div>
            </div>
            <button class="btn btn-outline-secondary" @click="cancel">
              <i class="fas fa-times me-2"></i>Batalkan
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Setelah autentikasi berhasil - Konfirmasi -->
    <div v-if="isAuthenticated && userData && !isProcessing && !isSuccess" class="row justify-content-center">
      <div class="col-md-8">
        <div class="card shadow-lg">
          <div class="card-header bg-success text-white text-center">
            <h4 class="mb-0">
              <i class="fas fa-check-circle me-2"></i>
              Verifikasi Berhasil
            </h4>
          </div>
          <div class="card-body p-5">
            <div class="text-center mb-4">
              <div class="avatar-xl mx-auto mb-3">
                <div class="bg-success-subtle rounded-circle d-flex align-items-center justify-content-center" 
                     style="width: 80px; height: 80px;">
                  <i class="fas fa-user fa-2x text-success"></i>
                </div>
              </div>
              <h3 class="mb-1">{{ userData.nama }}</h3>
              <p class="text-muted mb-0">NIP: {{ userData.nip || '-' }}</p>
            </div>
            
            <div class="row g-3 mb-4">
              <div class="col-md-6">
                <div class="card bg-light">
                  <div class="card-body text-center py-3">
                    <i class="fas fa-venus-mars text-primary mb-2"></i>
                    <p class="mb-0 small text-muted">Jenis Kelamin</p>
                    <strong>{{ userData.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan' }}</strong>
                  </div>
                </div>
              </div>
              <div class="col-md-6">
                <div class="card bg-light">
                  <div class="card-body text-center py-3">
                    <i class="fas fa-calendar text-primary mb-2"></i>
                    <p class="mb-0 small text-muted">Tanggal Lahir</p>
                    <strong>{{ formatDate(userData.tanggal_lahir) || '-' }}</strong>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="alert alert-warning mb-4" role="alert">
              <i class="fas fa-clock me-2"></i>
              <strong>Waktu:</strong> {{ getCurrentDateTime() }}
            </div>
            
            <div class="d-flex gap-3 justify-content-center">
              <button class="btn btn-outline-secondary btn-lg px-4" @click="cancel">
                <i class="fas fa-times me-2"></i>Batalkan
              </button>
              <button class="btn btn-success btn-lg px-4" :disabled="isProcessing" @click="rekamKehadiran">
                <i class="fas fa-check-circle me-2"></i>
                {{ isProcessing ? 'Merekam...' : 'Konfirmasi Absensi' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Proses perekaman -->
    <div v-if="isProcessing && !isSuccess" class="row justify-content-center">
      <div class="col-md-6">
        <div class="card text-center">
          <div class="card-body p-5">
            <div class="spinner-border text-success mb-3" style="width: 3rem; height: 3rem;" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
            <h4 class="mb-3">Sedang Merekam Absensi...</h4>
            <p class="text-muted">Mohon tunggu sebentar</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Sukses absensi -->
    <div v-if="isSuccess" class="row justify-content-center">
      <div class="col-md-8">
        <div class="card shadow-lg border-success">
          <div class="card-header bg-success text-white text-center">
            <h3 class="mb-0">
              <i class="fas fa-check-circle me-2"></i>
              Absensi Berhasil!
            </h3>
          </div>
          <div class="card-body p-5 text-center">
            <div class="mb-4">
              <div class="bg-success-subtle rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" 
                   style="width: 100px; height: 100px;">
                <i class="fas fa-thumbs-up fa-3x text-success"></i>
              </div>
              <h4 class="mb-2">{{ userData?.nama }}</h4>
              <p class="text-muted">NIP: {{ userData?.nip || '-' }}</p>
            </div>
            
            <div class="alert alert-success mb-4" role="alert">
              <h5 class="alert-heading">
                <i class="fas fa-clock me-2"></i>
                Tercatat pada: {{ successTime }}
              </h5>
              <hr>
              <p class="mb-0">
                <i class="fas fa-info-circle me-2"></i>
                {{ absensiMessage }}
              </p>
            </div>
            
            <div class="d-flex gap-3 justify-content-center">
              <button class="btn btn-success btn-lg px-4" @click="absensiLagi">
                <i class="fas fa-redo me-2"></i>Absensi Lagi
              </button>
              <button class="btn btn-primary btn-lg px-4" @click="goToAbsensiList">
                <i class="fas fa-list me-2"></i>Lihat Daftar Absensi
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Parent>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import FingerprintSDK from '../../../helpers/FingerPrintSdk';
import { sessionStore } from '../../../stores/session';
import toast from '../../../helpers/notify';
import useAPI from '../../../composables/api';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import Parent from '../../Layout/Parent.vue';
import router from '../../../router';

const isAuthenticated = ref(false);
const isAuthenticating = ref(false);
const isProcessing = ref(false);
const isScanning = ref(false);
const isSuccess = ref(false);

const userData = ref<any>(null);
const fingerprint = ref<any>(null);
const session = sessionStore();
const successTime = ref('');
const absensiMessage = ref('');

const { postResource } = useAPI();

onMounted(() => {
  if (fingerprint.value === null) {
    fingerprint.value = new FingerprintSDK();
  }
});

onUnmounted(async () => {
  await fingerprint.value?.stopCapture();
  fingerprint.value = null;
});

const initiateFingerprint = async () => {
  isAuthenticating.value = true;
  isScanning.value = false;
  await fingerprint.value?.startCapture();
};

const handleAuthentication = async () => {
  isScanning.value = true;
  const response = await postResource('/scan-fingerprint-karyawan', {
    fingerprint: session.getFingerprint,
  }, true);

  if (response?.status === true) {
    isAuthenticated.value = true;
    isAuthenticating.value = false;
    userData.value = response.data;
    toast.success('Autentikasi berhasil!');
  } else {
    toast.error('Sidik jari tidak dikenali!');
    cancel();
  }
};

const rekamKehadiran = async () => {
  isProcessing.value = true;
  const now = new Date();
  const tanggal = now.toISOString().split('T')[0];
  const jam = now.toTimeString().split(' ')[0];

  const response = await postResource('/kehadiran-karyawan', {
    karyawan_id: userData.value.id,
    tanggal,
    jam: jam
  }, true);

  isProcessing.value = false;

  if (response?.status === true) {
    isSuccess.value = true;
    successTime.value = getCurrentDateTime();
    
    // Tentukan pesan berdasarkan apakah ini absensi masuk atau keluar
    if (response.data?.type === 'masuk') {
      absensiMessage.value = 'Selamat datang! Absensi masuk telah tercatat.';
    } else {
      absensiMessage.value = 'Terima kasih! Absensi keluar telah tercatat.';
    }
    
    toast.success('Absensi berhasil dicatat!');
  } else {
    toast.error(response?.message || 'Gagal mencatat absensi');
    // Reset state jika gagal
    resetState();
  }
};

const cancel = async () => {
  await fingerprint.value?.stopCapture();
  resetState();
};

const resetAuthentication = () => {
  cancel();
};

const resetState = () => {
  isAuthenticated.value = false;
  isAuthenticating.value = false;
  isProcessing.value = false;
  isSuccess.value = false;
  userData.value = null;
  if (fingerprint.value) {
    fingerprint.value.stopCapture();
    fingerprint.value = null;
  }
  session.clearFingerprint();
};

const absensiLagi = () => {
  resetState();
  // Reinitialize fingerprint SDK
  if (fingerprint.value === null) {
    fingerprint.value = new FingerprintSDK();
  }
};

const goToAbsensiList = () => {
  resetState();
  router.push('/karyawan/presence');
};

const getCurrentDateTime = () => {
  const now = new Date();
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZone: 'Asia/Jakarta'
  };
  return now.toLocaleDateString('id-ID', options);
};

const formatDate = (dateString: string) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

watch(session, (value) => {
  if (value && !isScanning.value) {
    handleAuthentication();
  }
});
</script>

<style scoped>
.animate-pulse {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.avatar-xl {
  width: 80px;
  height: 80px;
}

.card {
  transition: transform 0.2s ease-in-out;
}

.card:hover {
  transform: translateY(-2px);
}

.progress-bar-animated {
  animation: progress-bar-stripes 1s linear infinite;
}

@keyframes progress-bar-stripes {
  0% {
    background-position: 0 0;
  }
  100% {
    background-position: 1rem 0;
  }
}
</style>