<template>
  <Parent>
    <BreadCrumb title="Verifikasi Top-Up Saldo" subtitle="Verifikasi Top-Up dengan Sidik Jari Penanggung Jawab">
      <RouterLink to="/prisoner-topup/list" class="btn btn-secondary">
        <i class="ti ti-arrow-left me-1"></i>Kembali
      </RouterLink>
    </BreadCrumb>

    <!-- Step 1: Pending Top-ups List -->
    <div v-if="!selectedTopup && !isVerified" class="row justify-content-center">
      <div class="col-md-10">
        <div class="card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h5 class="mb-0">
              <i class="ti ti-alert-circle me-2 text-warning"></i>Top-Up Menunggu Verifikasi
            </h5>
            <span class="badge bg-warning text-dark">{{ pendingTopups.length }} Pending</span>
          </div>
          <div class="table-responsive">
            <table class="table table-hover mb-0">
              <thead class="table-light">
                <tr>
                  <th>Tanggal</th>
                  <th>Peserta Binaan</th>
                  <th>Nominal</th>
                  <th>Di-input Oleh</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody v-if="!isLoading && pendingTopups.length > 0">
                <tr v-for="topup in pendingTopups" :key="topup.id">
                  <td>
                    <small>{{ formatDate(topup.created_at) }}</small>
                  </td>
                  <td>
                    <div class="d-flex gap-2 align-items-center">
                      <div class="flex-shrink-0" style="width: 40px; height: 40px; overflow: hidden;">
                        <img 
                          v-if="topup.prisoner?.photo" 
                          :src="baseURL + '/storage/' + topup.prisoner.photo" 
                          alt="Foto" 
                          class="rounded-3 border"
                          style="width: 40px; height: 40px; object-fit: cover;"
                        >
                        <div v-else class="bg-light border rounded d-flex justify-content-center align-items-center" style="width: 40px; height: 40px;">
                          <i class="ti ti-user fs-16"></i>
                        </div>
                      </div>
                      <div>
                        <p class="mb-0 fw-bold">{{ topup.prisoner?.name }}</p>
                        <small class="text-muted">{{ topup.prisoner?.registration_number }}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <strong class="text-success">{{ formatRupiah(topup.nominal) }}</strong>
                  </td>
                  <td>
                    <small>{{ topup.created_by?.name || topup.created_by?.username }}</small>
                  </td>
                  <td>
                    <button 
                      class="btn btn-sm btn-primary" 
                      @click="selectTopup(topup)"
                    >
                      <i class="ti ti-fingerprint me-1"></i>Verifikasi
                    </button>
                  </td>
                </tr>
              </tbody>
              <tbody v-else-if="isLoading">
                <tr>
                  <td colspan="5" class="text-center py-5">
                    <div class="spinner-border spinner-border-sm" role="status">
                      <span class="visually-hidden">Loading...</span>
                    </div>
                    <p class="text-muted mt-2 mb-0">Memuat data...</p>
                  </td>
                </tr>
              </tbody>
              <tbody v-else>
                <tr>
                  <td colspan="5" class="text-center py-5 text-muted">
                    <i class="ti ti-inbox fs-28 mb-2 d-block"></i>
                    Tidak ada top-up menunggu verifikasi
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Step 2: Fingerprint Verification for Selected Top-up -->
    <div v-if="selectedTopup && !isVerified" class="row justify-content-center">
      <div class="col-md-8">
        <!-- Selected Top-up Info -->
        <div class="card mb-3">
          <div class="card-header bg-primary text-white d-flex justify-content-between align-items-center">
            <h5 class="mb-0 text-white">
              <i class="ti ti-receipt me-2"></i>Detail Top-Up
            </h5>
            <button class="btn btn-sm btn-light" @click="cancelVerification">
              <i class="ti ti-x me-1"></i>Batal
            </button>
          </div>
          <div class="card-body">
            <div class="row">
              <div class="col-md-6">
                <div class="d-flex gap-3 align-items-center">
                  <div class="flex-shrink-0" style="width: 60px; height: 60px; overflow: hidden;">
                    <img 
                      v-if="selectedTopup.prisoner?.photo" 
                      :src="baseURL + '/storage/' + selectedTopup.prisoner.photo" 
                      alt="Foto" 
                      class="rounded-3 border"
                      style="width: 60px; height: 60px; object-fit: cover;"
                    >
                    <div v-else class="bg-light border rounded d-flex justify-content-center align-items-center" style="width: 60px; height: 60px;">
                      <i class="ti ti-user fs-22"></i>
                    </div>
                  </div>
                  <div>
                    <p class="mb-0 fw-bold">{{ selectedTopup.prisoner?.name }}</p>
                    <small class="text-muted">{{ selectedTopup.prisoner?.registration_number }}</small>
                    <br>
                    <small class="text-muted">{{ selectedTopup.prisoner?.block?.name }} / Ruang {{ selectedTopup.prisoner?.room_number }}</small>
                  </div>
                </div>
              </div>
              <div class="col-md-6 text-end">
                <p class="mb-0 text-muted small">Nominal Top-Up</p>
                <h3 class="text-success fw-bold mb-0">{{ formatRupiah(selectedTopup.nominal) }}</h3>
                <small class="text-muted">Di-input oleh: {{ selectedTopup.created_by?.name || selectedTopup.created_by?.username }}</small>
              </div>
            </div>
          </div>
        </div>

        <!-- Fingerprint Section -->
        <div class="card">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="card-title mb-0">
                <i class="ti ti-fingerprint me-2 text-primary"></i>
                Verifikasi Penanggung Jawab
              </h5>
              <span class="badge" :class="isKaryawanAuthenticated ? 'bg-success' : 'bg-warning'">
                {{ isKaryawanAuthenticated ? 'Terverifikasi' : 'Belum Verifikasi' }}
              </span>
            </div>
            <p class="text-muted mb-3">
              Karyawan penanggung jawab wajib melakukan scan sidik jari untuk memverifikasi top-up ini.
            </p>

            <!-- Belum scan finger -->
            <div v-if="!isKaryawanAuthenticated">
              <div class="text-center py-4">
                <i class="ti ti-fingerprint" style="font-size: 64px; color: #6c757d;"></i>
                <p class="text-muted mt-3 mb-4">Letakkan jari penanggung jawab pada sensor</p>
                <button 
                  class="btn btn-primary btn-lg px-5" 
                  :disabled="isKaryawanAuthenticating" 
                  @click="initiateKaryawanFingerprint"
                >
                  <span v-if="isKaryawanAuthenticating" class="spinner-border spinner-border-sm me-2"></span>
                  <i v-else class="ti ti-fingerprint me-2"></i>
                  {{ isKaryawanAuthenticating ? 'Menunggu Sidik Jari...' : 'Mulai Scan Finger' }}
                </button>
                <button 
                  v-if="isKaryawanAuthenticating" 
                  class="btn btn-link text-muted ms-2" 
                  @click="cancelScan"
                >
                  Batalkan
                </button>
              </div>
            </div>

            <!-- Sudah scan finger - tampilkan info karyawan -->
            <div v-else>
              <div class="alert alert-success">
                <div class="d-flex align-items-center gap-3">
                  <div class="bg-success-subtle rounded-circle d-flex align-items-center justify-content-center" 
                       style="width: 50px; height: 50px; min-width: 50px;">
                    <i class="ti ti-check fs-22 text-success"></i>
                  </div>
                  <div>
                    <p class="mb-0 fw-bold">{{ karyawanData?.nama || '-' }}</p>
                    <small class="text-muted">NIP: {{ karyawanData?.nip || '-' }}</small>
                  </div>
                  <button class="btn btn-sm btn-outline-secondary ms-auto" @click="resetKaryawan">
                    Ulangi
                  </button>
                </div>
              </div>

              <!-- Tombol Konfirmasi -->
              <div class="d-grid gap-2 mt-4">
                <button 
                  class="btn btn-success btn-lg" 
                  :disabled="isVerifying" 
                  @click="submitVerification"
                >
                  <span v-if="isVerifying" class="spinner-border spinner-border-sm me-2" role="status"></span>
                  <i v-else class="ti ti-check me-2"></i>
                  {{ isVerifying ? 'Memproses Verifikasi...' : 'Konfirmasi Verifikasi Top-Up' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Step 3: Success Message -->
    <div v-if="isVerified" class="row justify-content-center">
      <div class="col-md-8">
        <div class="card shadow-lg border-success">
          <div class="card-header bg-success text-white text-center">
            <h3 class="mb-0">
              <i class="ti ti-check me-2"></i>
              Verifikasi Berhasil!
            </h3>
          </div>
          <div class="card-body p-5 text-center">
            <div class="mb-4">
              <div class="bg-success-subtle rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" 
                   style="width: 100px; height: 100px;">
                <i class="ti ti-check" style="font-size: 48px; color: #198754;"></i>
              </div>
            </div>

            <h4 class="mb-2">{{ verifiedData?.prisoner?.name }}</h4>
            <p class="text-muted mb-1">{{ verifiedData?.prisoner?.registration_number }}</p>
            <h3 class="text-success fw-bold mb-4">{{ formatRupiah(verifiedData?.nominal) }}</h3>

            <div class="alert alert-info text-start mb-4">
              <h6 class="mb-2"><i class="ti ti-info-circle me-2"></i>Detail Verifikasi</h6>
              <div class="row">
                <div class="col-md-6">
                  <small class="text-muted">Penanggung Jawab:</small>
                  <p class="fw-bold mb-1">{{ karyawanData?.nama || '-' }}</p>
                </div>
                <div class="col-md-6">
                  <small class="text-muted">Waktu Verifikasi:</small>
                  <p class="fw-bold mb-1">{{ getCurrentDateTime() }}</p>
                </div>
              </div>
              <hr>
              <small class="text-muted">
                <i class="ti ti-check me-1"></i>Akun Kas dan Hutang telah otomatis bertambah.
              </small>
            </div>

            <div class="d-flex gap-3 justify-content-center">
              <button class="btn btn-success btn-lg px-4" @click="resetForm">
                <i class="ti ti-fingerprint me-2"></i>Verifikasi Top-Up Lain
              </button>
              <RouterLink to="/prisoner-topup/list" class="btn btn-primary btn-lg px-4">
                <i class="ti ti-list me-2"></i>Lihat Daftar
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Parent>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import useAPI from '../../../composables/api';
import { sessionStore } from '../../../stores/session';
import toast from '../../../helpers/notify';
import FingerprintSDK from '../../../helpers/FingerPrintSdk';

const { baseURL, getResource, postResource } = useAPI();
const session = sessionStore();

// State
const pendingTopups = ref<any[]>([]);
const selectedTopup = ref<any>(null);
const verifiedData = ref<any>(null);
const isLoading = ref(false);
const isVerifying = ref(false);
const isVerified = ref(false);

// Fingerprint state
const fingerprint = ref<any>(null);
const isKaryawanAuthenticating = ref(false);
const isKaryawanAuthenticated = ref(false);
const isScanning = ref(false);
const karyawanData = ref<any>(null);

// Format Rupiah
const formatRupiah = (value: number): string => {
  if (!value) return 'Rp 0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value);
};

// Format Date
const formatDate = (dateString: string): string => {
  if (!dateString) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(dateString));
};

// Get current date time formatted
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

// Fetch pending top-ups
const fetchPendingTopups = async () => {
  try {
    isLoading.value = true;
    const response = await getResource('/prisoner-topup/pending', true);
    if (response?.status) {
      pendingTopups.value = response.data;
    }
  } catch (error) {
    console.error('Error fetching pending top-ups:', error);
    toast.error('Gagal memuat data top-up menunggu verifikasi');
  } finally {
    isLoading.value = false;
  }
};

// Select top-up for verification
const selectTopup = (topup: any) => {
  selectedTopup.value = topup;
};

// Cancel verification - go back to list
const cancelVerification = async () => {
  selectedTopup.value = null;
  isKaryawanAuthenticated.value = false;
  isKaryawanAuthenticating.value = false;
  karyawanData.value = null;
  await fingerprint.value?.stopCapture();
  session.clearFingerprint();
};

// === Fingerprint Flow (following AddTopUp.vue / AddKehadiran.vue pattern) ===

// Watch for fingerprint capture
watch(
  () => session.fingerprint,
  (value) => {
    if (value && !isScanning.value) {
      handleKaryawanAuthentication();
    }
  }
);

// Start fingerprint capture
const initiateKaryawanFingerprint = async () => {
  isKaryawanAuthenticating.value = true;
  isScanning.value = false;
  await fingerprint.value?.startCapture();
};

// Handle fingerprint authentication
const handleKaryawanAuthentication = async () => {
  isScanning.value = true;
  const response = await postResource('/scan-fingerprint-karyawan', {
    fingerprint: session.getFingerprint,
  }, true);

  if (response?.status === true) {
    isKaryawanAuthenticated.value = true;
    isKaryawanAuthenticating.value = false;
    karyawanData.value = response.data;
    toast.success('Penanggung jawab terverifikasi!');
  } else {
    toast.error('Sidik jari tidak dikenali!');
    resetKaryawan();
  }

  session.clearFingerprint();
  await fingerprint.value?.stopCapture();
  isScanning.value = false;
};

// Cancel scan
const cancelScan = async () => {
  await fingerprint.value?.stopCapture();
  isKaryawanAuthenticating.value = false;
  isScanning.value = false;
  session.clearFingerprint();
};

// Reset karyawan verification
const resetKaryawan = async () => {
  isKaryawanAuthenticated.value = false;
  isKaryawanAuthenticating.value = false;
  karyawanData.value = null;
  await fingerprint.value?.stopCapture();
  session.clearFingerprint();
};

// Submit verification to backend
const submitVerification = async () => {
  try {
    if (!selectedTopup.value) {
      toast.error('Pilih top-up terlebih dahulu');
      return;
    }

    if (!isKaryawanAuthenticated.value || !karyawanData.value?.id) {
      toast.error('Penanggung jawab belum terverifikasi');
      return;
    }

    isVerifying.value = true;

    const response = await postResource(
      `/prisoner-topup/${selectedTopup.value.id}/verify`,
      { topup_id: selectedTopup.value.id, karyawan_id: karyawanData.value.id },
      true
    );

    if (response?.status) {
      verifiedData.value = response.data;
      isVerified.value = true;
      toast.success(response.message || 'Top Up berhasil diverifikasi');
    } else {
      toast.error(response?.message || 'Terjadi kesalahan saat verifikasi');
    }
  } catch (error: any) {
    console.error('Error verifying top-up:', error);
    toast.error('Terjadi kesalahan saat verifikasi');
  } finally {
    isVerifying.value = false;
  }
};

// Reset form for another verification
const resetForm = async () => {
  selectedTopup.value = null;
  verifiedData.value = null;
  isVerified.value = false;
  isKaryawanAuthenticated.value = false;
  isKaryawanAuthenticating.value = false;
  karyawanData.value = null;
  isScanning.value = false;
  session.clearFingerprint();
  
  // Reinitialize fingerprint SDK
  if (fingerprint.value === null) {
    fingerprint.value = new FingerprintSDK();
  }
  
  fetchPendingTopups();
};

onMounted(() => {
  if (fingerprint.value === null) {
    fingerprint.value = new FingerprintSDK();
  }
  fetchPendingTopups();
});

onUnmounted(async () => {
  await fingerprint.value?.stopCapture();
  fingerprint.value = null;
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
</style>
