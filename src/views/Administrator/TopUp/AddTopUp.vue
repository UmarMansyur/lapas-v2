<template>
  <Parent>
    <BreadCrumb title="Top Up Saldo" subtitle="Input top up tanpa fingerprint WBP">
      <div class="page-btn gap-2 d-flex">
        <RouterLink to="/top-up" class="btn btn-outline-secondary">
          <i class="ti ti-arrow-left me-1"></i>Kembali
        </RouterLink>
      </div>
    </BreadCrumb>

    <div class="row g-4">
      <div class="col-lg-5">
        <div class="card h-100">
          <div class="card-body">
            <h5 class="card-title mb-2">
              <i class="ti ti-search me-2 text-primary"></i>
              Cari WBP
            </h5>
            <p class="text-muted mb-3">Cari berdasarkan No. Registrasi, NIK, atau nama.</p>

            <div class="input-group">
              <span class="input-group-text">
                <i class="ti ti-id"></i>
              </span>
              <input v-model="searchTerm" type="text" class="form-control" placeholder="Ketik kata kunci..." />
              <button class="btn btn-primary" :disabled="isSearching" @click="fetchPrisoners">
                <span v-if="isSearching" class="spinner-border spinner-border-sm me-1"></span>
                Cari
              </button>
            </div>

            <div v-if="searchResults.length" class="mt-3">
              <div class="list-group">
                <button v-for="item in searchResults" :key="item.id"
                  class="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
                  @click="selectPrisoner(item)">
                  <div>
                    <div class="fw-semibold">{{ item.name }}</div>
                    <small class="text-muted">
                      {{ item.registration_number || item.nik }} · {{ item.block?.name || '-' }} /
                      {{ item.room_number || '-' }}
                    </small>
                  </div>
                  <i class="ti ti-chevron-right text-muted"></i>
                </button>
              </div>
            </div>

            <div v-else class="mt-3 text-muted small">
              Hasil pencarian akan muncul di sini.
            </div>
          </div>
        </div>

        <div class="card mt-4" v-if="selectedPrisoner">
          <div class="card-body">
            <div class="d-flex align-items-center justify-content-between">
              <h6 class="mb-0">Detail WBP</h6>
              <button class="btn btn-sm btn-outline-danger" @click="clearSelectedPrisoner">
                <i class="ti ti-x me-1"></i>Ganti
              </button>
            </div>
            <div class="d-flex gap-3 mt-3 align-items-center">
              <div class="flex-shrink-0" style="width: 60px; height: 60px; overflow: hidden;">
                <img v-if="selectedPrisoner.photo" :src="baseURL + '/storage/' + selectedPrisoner.photo"
                  class="border rounded-3" style="width: 60px; height: 60px; object-fit: cover;" />
                <div v-else class="rounded-3 bg-light border d-flex justify-content-center align-items-center"
                  style="width: 60px; height: 60px;">
                  <i class="ti ti-user fs-22 text-primary"></i>
                </div>
              </div>
              <div class="flex-grow-1">
                <div class="fw-semibold">{{ selectedPrisoner.name }}</div>
                <div class="text-muted small">
                  {{ selectedPrisoner.registration_number || selectedPrisoner.nik }}
                </div>
                <div class="text-muted small">
                  {{ selectedPrisoner.block?.name || '-' }} / {{ selectedPrisoner.room_number || '-' }}
                </div>
              </div>
            </div>
            <div class="bg-light rounded p-3 mt-3">
              <div class="d-flex justify-content-between">
                <span class="text-muted">Saldo Saat Ini</span>
                <span class="fw-bold text-primary">
                  {{ formatRupiah(selectedBalance) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-lg-7">
        <div class="card">
          <div class="card-body">
            <h5 class="card-title">
              <i class="ti ti-cash me-2 text-primary"></i>
              Input Nominal Top Up
            </h5>
            <p class="text-muted">Masukkan jumlah top up yang akan ditambahkan.</p>

            <div class="mt-3">
              <label class="form-label">Pilih Jumlah</label>
              <div class="d-flex flex-wrap gap-2">
                <button v-for="(item, index) in predefinedAmounts" :key="index" class="btn"
                  :class="topUpAmount === item.value ? 'btn-primary' : 'btn-white text-dark'"
                  @click="handleAmountSelect(item.value)">
                  {{ item.label }}
                </button>
              </div>
            </div>

            <div class="mt-3">
              <label class="form-label">Atau Masukkan Jumlah Lain</label>
              <div class="input-group">
                <span class="input-group-text">
                  <i class="ti ti-cash"></i>
                </span>
                <input type="number" class="form-control" v-model="topUpAmount" placeholder="Masukkan jumlah">
              </div>
            </div>

            <div class="mt-3 form-check form-switch">
              <label class="form-check-label" for="printReceipt">Cetak Struk</label>
              <input class="form-check-input" type="checkbox" id="printReceipt" v-model="printReceipt">
            </div>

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
          </div>
        </div>

        <div class="card mt-4">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center">
              <h5 class="card-title mb-0">
                <i class="ti ti-fingerprint me-2 text-primary"></i>
                Verifikasi Penanggung Jawab
              </h5>
              <span class="badge" :class="isKaryawanAuthenticated ? 'bg-success' : 'bg-warning'">
                {{ isKaryawanAuthenticated ? 'Terverifikasi' : 'Belum' }}
              </span>
            </div>
            <p class="text-muted mt-2 mb-3">
              Penanggung jawab karyawan wajib melakukan fingerprint sebelum top up disimpan.
            </p>

            <div v-if="!isKaryawanAuthenticated">
              <button class="btn btn-primary" :disabled="isKaryawanAuthenticating" @click="initiateKaryawanFingerprint">
                <span v-if="isKaryawanAuthenticating" class="spinner-border spinner-border-sm me-2"></span>
                <i v-else class="ti ti-fingerprint me-2"></i>
                Mulai Scan Finger
              </button>
              <button v-if="isKaryawanAuthenticating" class="btn btn-link text-muted ms-2" @click="cancelScan">
                Batalkan
              </button>
            </div>

            <div v-else class="bg-light rounded p-3">
              <div class="fw-semibold">{{ karyawanData?.nama || '-' }}</div>
              <div class="text-muted small">NIP: {{ karyawanData?.nip || '-' }}</div>
              <button class="btn btn-sm btn-outline-secondary mt-2" @click="resetKaryawan">
                Ulangi Verifikasi
              </button>
            </div>

            <div class="mt-4">
              <button class="btn btn-primary w-100" :disabled="isProcessing || !canSubmit" @click="processTopUp">
                <span v-if="isProcessing" class="spinner-border spinner-border-sm me-2" role="status"></span>
                <span v-else><i class="ti ti-device-floppy me-2"></i></span>
                {{ isProcessing ? 'Memproses...' : 'Simpan Top Up' }}
              </button>
              <small class="text-muted d-block mt-2">
                Pastikan WBP sudah dipilih dan penanggung jawab sudah terverifikasi.
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Parent>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import axios from 'axios';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import useAPI from '../../../composables/api';
import FingerprintSDK from '../../../helpers/FingerPrintSdk';
import toast from '../../../helpers/notify';
import { sessionStore } from '../../../stores/session';
import Parent from '../../Layout/Parent.vue';

const { getResource, postResource, baseURL, printerURL } = useAPI();

const searchTerm = ref('');
const searchResults = ref<any[]>([]);
const isSearching = ref(false);
const selectedPrisoner = ref<any>(null);

const topUpAmount = ref('');
const isProcessing = ref(false);
const printReceipt = ref(false);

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

const fetchPrisoners = async () => {
  if (!searchTerm.value) {
    toast.error('Masukkan kata kunci pencarian');
    return;
  }
  isSearching.value = true;
  const response = await getResource(`/balance-prisoner?search=${encodeURIComponent(searchTerm.value)}&limit=5`, true);
  isSearching.value = false;
  searchResults.value = response?.data?.data || [];
  if (searchResults.value.length === 0) {
    toast.error('Data WBP tidak ditemukan');
  }
};

const selectPrisoner = (item: any) => {
  selectedPrisoner.value = item;
  searchResults.value = [];
  searchTerm.value = item.registration_number || item.nik || item.name;
};

const clearSelectedPrisoner = () => {
  selectedPrisoner.value = null;
};

const selectedBalance = computed(() => {
  if (!selectedPrisoner.value) return 0;
  const balance = selectedPrisoner.value.balance_prisoner?.[0]?.nominal;
  return balance ?? 0;
});

const fingerprint = ref<any>(null);
const session = sessionStore();
const isKaryawanAuthenticating = ref(false);
const isKaryawanAuthenticated = ref(false);
const isScanning = ref(false);
const karyawanData = ref<any>(null);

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
  await fingerprint.value?.startCapture();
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
    toast.success('Penanggung jawab terverifikasi!');
  } else {
    toast.error('Sidik jari tidak dikenali!');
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

const resetKaryawan = async () => {
  isKaryawanAuthenticated.value = false;
  isKaryawanAuthenticating.value = false;
  karyawanData.value = null;
  await fingerprint.value?.stopCapture();
  session.clearFingerprint();
};

const canSubmit = computed(() => {
  return !!selectedPrisoner.value && !!topUpAmount.value && isKaryawanAuthenticated.value;
});

const processTopUp = async () => {
  if (!selectedPrisoner.value) {
    toast.error('Pilih WBP terlebih dahulu');
    return;
  }
  if (!topUpAmount.value || Number(topUpAmount.value) <= 0) {
    toast.error('Silakan masukkan jumlah top up');
    return;
  }
  if (!isKaryawanAuthenticated.value || !karyawanData.value?.id) {
    toast.error('Penanggung jawab belum terverifikasi');
    return;
  }

  isProcessing.value = true;
  const response = await postResource('/topup', {
    prisoner_id: selectedPrisoner.value.id,
    nominal: Number(topUpAmount.value),
    registration_number: selectedPrisoner.value.registration_number || selectedPrisoner.value.nik,
    karyawan_id: karyawanData.value.id,
    is_print: false,
  }, true);
  isProcessing.value = false;

  if (response?.status === true) {
    if (selectedPrisoner.value.balance_prisoner?.length) {
      selectedPrisoner.value.balance_prisoner[0].nominal =
        Number(selectedPrisoner.value.balance_prisoner[0].nominal || 0) + Number(topUpAmount.value);
    }
    toast.success('Top up berhasil!');

    if (printReceipt.value) {
      await axios.post(printerURL + '/topup.php', {
        registration_number: response.data.registration_number,
        name: response.data.name,
        nominal: response.data.nominal,
        cashier: response.data.kasir,
        saldo: response.data.saldo,
      });
    }

    topUpAmount.value = '';
    await resetKaryawan();
  } else {
    toast.error('Top up gagal!');
  }
};

const formatRupiah = (value: number | string) => {
  if (!value) return 'Rp 0';
  const numValue = typeof value === 'string' ? parseInt(value) : value;
  return 'Rp ' + numValue.toLocaleString('id-ID');
};
</script>
