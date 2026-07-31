<template>
  <Parent>
    <BreadCrumb title="Form Top-Up Saldo Peserta Binaan" subtitle="Tambahkan Saldo untuk Peserta Binaan">
      <RouterLink to="/prisoner-topup/list" class="btn btn-secondary">
        <i class="ti ti-arrow-left me-1"></i>Kembali ke Riwayat
      </RouterLink>
    </BreadCrumb>

    <div class="row">
      <div class="col-md-8 mx-auto">
        <div class="card">
          <div class="card-body">
            <h5 class="card-title mb-4">
              <i class="ti ti-plus-circle me-2 text-primary"></i>Input Top-Up Saldo
            </h5>

            <form @submit.prevent="submitForm">
              <!-- Prisoner Selection -->
              <div class="mb-3">
                <label class="form-label">Pilih Peserta Binaan <span class="text-danger">*</span></label>
                <div class="input-group">
                  <input 
                    type="text" 
                    class="form-control" 
                    placeholder="Cari berdasarkan nama atau nomor registrasi..." 
                    v-model="searchPrisoner"
                    @focus="showPrisonerSearch = true"
                    @input="handleSearchChange"
                  >
                  <button type="button" class="btn btn-outline-secondary" @click="searchPrisonerData">
                    <span v-if="isSearching" class="spinner-border spinner-border-sm me-1" role="status"></span>
                    <i class="ti ti-search"></i>
                  </button>
                </div>

                <!-- Dropdown list for prisoners -->
                <div v-if="showPrisonerSearch" class="list-group mt-2" style="max-height: 300px; overflow-y: auto;">
                  <!-- Loading state -->
                  <div v-if="isSearching" class="list-group-item text-center py-3">
                    <div class="spinner-border spinner-border-sm" role="status">
                      <span class="visually-hidden">Loading...</span>
                    </div>
                    <small class="ms-2">Mencari data...</small>
                  </div>

                  <!-- Results -->
                  <template v-else-if="searchResults.length > 0">
                    <button 
                      v-for="prisoner in searchResults" 
                      :key="prisoner.id" 
                      type="button" 
                      class="list-group-item list-group-item-action"
                      @click="selectPrisoner(prisoner)"
                    >
                      <div class="d-flex justify-content-between align-items-center">
                        <div>
                          <p class="mb-0 fw-bold">{{ prisoner.name }}</p>
                          <small class="text-muted">{{ prisoner.registration_number }} - {{ prisoner.nik }}</small>
                        </div>
                        <small class="text-muted">{{ prisoner.block?.name }}</small>
                      </div>
                    </button>
                  </template>

                  <!-- No results -->
                  <div v-else-if="!isSearching && searchPrisoner.length >= 2" class="list-group-item text-center py-3 text-muted">
                    <i class="ti ti-inbox fs-20 mb-2 d-block"></i>
                    <small>Tidak ada peserta binaan yang ditemukan</small>
                  </div>

                  <!-- Empty state -->
                  <div v-else class="list-group-item text-center py-3 text-muted">
                    <small>Ketik minimal 2 karakter untuk mencari</small>
                  </div>
                </div>

                <!-- Selected prisoner info -->
                <div v-if="form.prisoner_id" class="alert alert-info mt-2 mb-0">
                  <div class="d-flex justify-content-between align-items-center">
                    <div>
                      <p class="mb-0 fw-bold">{{ selectedPrisoner?.name }}</p>
                      <small>{{ selectedPrisoner?.registration_number }} - {{ selectedPrisoner?.nik }}</small><br>
                      <small>{{ selectedPrisoner?.block?.name }} / Ruang {{ selectedPrisoner?.room_number }}</small>
                    </div>
                    <button type="button" class="btn btn-sm btn-outline-danger" @click="clearSelection">
                      <i class="ti ti-x"></i>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Nominal Amount -->
              <div class="mb-3">
                <label class="form-label">Nominal Top-Up <span class="text-danger">*</span></label>
                <div class="input-group">
                  <span class="input-group-text">Rp</span>
                  <input 
                    type="number" 
                    class="form-control" 
                    v-model.number="form.nominal" 
                    placeholder="Masukkan jumlah nominal"
                    min="1"
                    required
                  >
                </div>
                <small class="text-muted">Jumlah akan ditampilkan: <strong>{{ formatRupiah(form.nominal) }}</strong></small>
              </div>

              <!-- Description -->
              <div class="mb-3">
                <label class="form-label">Keterangan (Opsional)</label>
                <textarea 
                  class="form-control" 
                  v-model="form.description" 
                  rows="3" 
                  placeholder="Masukkan keterangan transaksi (opsional)"
                ></textarea>
              </div>

              <!-- Submit Button -->
              <div class="d-grid gap-2 mt-4">
                <button type="submit" class="btn btn-primary" :disabled="isLoading || !form.prisoner_id || !form.nominal">
                  <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" role="status"></span>
                  <span v-else><i class="ti ti-check me-2"></i></span>
                  {{ isLoading ? 'Memproses...' : 'Lanjutkan ke Verifikasi' }}
                </button>
              </div>
            </form>

            <!-- Info Card -->
            <div class="alert alert-light mt-4">
              <h6 class="mb-2">
                <i class="ti ti-info-circle me-2"></i>Informasi Penting
              </h6>
              <ul class="mb-0 small">
                <li>Input nominal top-up akan dirubah menjadi status <strong>"Pending"</strong></li>
                <li>Karyawan/Penanggung jawab harus melakukan <strong>scan jari</strong> untuk memverifikasi</li>
                <li>Setelah diverifikasi, akun Kas dan Hutang akan otomatis bertambah</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Parent>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import useAPI from '../../../composables/api';
import toast from '../../../helpers/notify';
import axios from 'axios';
import _ from 'lodash';

const router = useRouter();
const { baseURL, postResource } = useAPI();

// Form state
const form = ref({
  prisoner_id: null,
  nominal: null,
  description: ''
});

const selectedPrisoner = ref<any>(null);
const searchPrisoner = ref('');
const showPrisonerSearch = ref(false);
const isLoading = ref(false);
const isSearching = ref(false);
const searchResults = ref<any[]>([]);
const allPrisoners = ref<any[]>([]);

// Debounced search function
const debouncedSearch = _.debounce(async () => {
  await searchPrisonerData();
}, 500);

// Handle search input change
const handleSearchChange = async () => {
  showPrisonerSearch.value = true;
  
  // Jika kosong, tampilkan semua atau clear
  if (!searchPrisoner.value.trim()) {
    searchResults.value = [];
    return;
  }

  // Jika kurang dari 2 karakter, jangan search
  if (searchPrisoner.value.length < 2) {
    searchResults.value = [];
    return;
  }

  // Trigger debounced search
  debouncedSearch();
};

// Search prisoners from API
const searchPrisonerData = async () => {
  try {
    isSearching.value = true;
    const searchQuery = searchPrisoner.value.trim();

    if (!searchQuery || searchQuery.length < 2) {
      searchResults.value = [];
      return;
    }

    const response = await axios.get(`${baseURL}/api/prisoner`, {
      params: {
        search: searchQuery,
        limit: 50
      }
    });

    if (response.data.status) {
      searchResults.value = response.data.data.data || response.data.data;
    } else {
      searchResults.value = [];
    }
  } catch (error) {
    console.error('Error searching prisoners:', error);
    searchResults.value = [];
    toast.error('Gagal mencari data peserta binaan');
  } finally {
    isSearching.value = false;
  }
};

// Format Rupiah
const formatRupiah = (value: number | string | null): string => {
  if (value === null || value === '') return 'Rp 0';
  const number = typeof value === 'string' ? parseInt(value) : value;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(number);
};

// Select prisoner
const selectPrisoner = (prisoner: any) => {
  form.value.prisoner_id = prisoner.id;
  selectedPrisoner.value = prisoner;
  searchPrisoner.value = prisoner.name;
  showPrisonerSearch.value = false;
};

// Clear selection
const clearSelection = () => {
  form.value.prisoner_id = null;
  selectedPrisoner.value = null;
  searchPrisoner.value = '';
  searchResults.value = [];
};

// Fetch all prisoners on mount (optional - untuk load data awal)
const fetchPrisoners = async () => {
  try {
    const response = await axios.get(`${baseURL}/api/prisoner`, {
      params: {
        limit: 100
      }
    });
    if (response.data.status) {
      allPrisoners.value = response.data.data.data || response.data.data;
    }
  } catch (error) {
    console.error('Error fetching prisoners:', error);
  }
};

// Submit form
const submitForm = async () => {
  try {
    if (!form.value.prisoner_id || !form.value.nominal) {
      toast.error('Mohon lengkapi semua field yang wajib diisi');
      return;
    }

    isLoading.value = true;

    // const response = await axios.post(`${baseURL}/api/prisoner-topup`, form.value, true);
      const response = await postResource('/prisoner-topup', form.value, true);
    
    if (response.data.status) {
      toast.success(response.data.message);
      router.push('/prisoner-topup/list');
    } else {
      toast.error(response.data.message);
    }
  } catch (error: any) {
    console.error('Error:', error);
    const message = error.response?.data?.message || 'Terjadi kesalahan saat membuat top-up';
    toast.error(message);
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  fetchPrisoners();
});
</script>

<style scoped>
.form-control:focus {
  border-color: #6c757d;
}
</style>
