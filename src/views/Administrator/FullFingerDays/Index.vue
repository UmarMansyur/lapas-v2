<script setup lang="ts">
import BreadCrumb from '../../../components/BreadCrumb.vue';
import useAPI from '../../../composables/api';
import Parent from '../../Layout/Parent.vue';
import toast from '../../../helpers/notify';
import { ref, onMounted } from 'vue';

const { getResource, postResource, deleteResource } = useAPI();

const outlets = ref<any[]>([]);
const fullFingerDays = ref<any[]>([]);
const loading = ref(true);
const saving = ref(false);

const selectedOutlet = ref<number | null>(null);
const selectedDays = ref<number[]>([]);

const dayNames = [
  { value: 0, label: 'Minggu' },
  { value: 1, label: 'Senin' },
  { value: 2, label: 'Selasa' },
  { value: 3, label: 'Rabu' },
  { value: 4, label: 'Kamis' },
  { value: 5, label: 'Jumat' },
  { value: 6, label: 'Sabtu' },
];

const loadOutlets = async () => {
  const response = await getResource('/outlet', true);
  if (response?.status === true) {
    outlets.value = response.data?.data;
  }
};

const loadFullFingerDays = async () => {
  loading.value = true;
  const response = await getResource('/full-finger-day', true);
  if (response?.status === true) {
    fullFingerDays.value = response.data;
  }
  loading.value = false;
};

const selectOutlet = (outlet: any) => {
  selectedOutlet.value = outlet.outlet_id;
  selectedDays.value = outlet.days.map((d: any) => d.day_of_week);
};

const selectNewOutlet = (outletId: number) => {
  selectedOutlet.value = outletId;
  // Check if outlet already has config
  const existing = fullFingerDays.value.find(o => o.outlet_id === outletId);
  selectedDays.value = existing ? existing.days.map((d: any) => d.day_of_week) : [];
};

const toggleDay = (day: number) => {
  const index = selectedDays.value.indexOf(day);
  if (index > -1) {
    selectedDays.value.splice(index, 1);
  } else {
    selectedDays.value.push(day);
  }
};

const isDaySelected = (day: number): boolean => {
  return selectedDays.value.includes(day);
};

const saveConfig = async () => {
  if (!selectedOutlet.value) {
    toast.error('Pilih outlet terlebih dahulu');
    return;
  }
  
  saving.value = true;
  const response = await postResource('/full-finger-day', {
    outlet_id: selectedOutlet.value,
    days: selectedDays.value
  }, true);
  
  if (response?.status === true) {
    toast.success('Konfigurasi berhasil disimpan');
    selectedOutlet.value = null;
    selectedDays.value = [];
    await loadFullFingerDays();
  }
  saving.value = false;
};

const deleteSingleDay = async (id: number) => {
  if (!confirm('Hapus konfigurasi hari ini?')) return;
  
  const response = await deleteResource(`/full-finger-day/${id}`, true);
  if (response?.status === true) {
    toast.success('Berhasil dihapus');
    await loadFullFingerDays();
  }
};

const cancelEdit = () => {
  selectedOutlet.value = null;
  selectedDays.value = [];
};


onMounted(async () => {
  await loadOutlets();
  await loadFullFingerDays();
});

</script>

<template>
  <Parent>
    <BreadCrumb title="Full Finger Days" subtitle="Konfigurasi Hari Wajib Fingerprint per Outlet"></BreadCrumb>
    
    <div class="row">
      <!-- Config Form -->
      <div class="col-md-5">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">
              <i class="ti ti-settings me-2"></i>
              {{ selectedOutlet ? 'Edit Konfigurasi' : 'Tambah Konfigurasi' }}
            </h5>
          </div>
          <div class="card-body">
            <div class="mb-3">
              <label class="form-label">Pilih Outlet</label>
              <select v-model="selectedOutlet" 
                      @change="selectNewOutlet(selectedOutlet!)" 
                      class="form-select"
                      :disabled="saving">
                <option :value="null">-- Pilih Outlet --</option>
                <option v-for="outlet in outlets" :key="outlet.id" :value="outlet.id">
                  {{ outlet.name }}
                </option>
              </select>
            </div>

            <div v-if="selectedOutlet" class="mb-3">
              <label class="form-label">Hari Full Finger</label>
              <p class="text-muted small mb-2">
                Pilih hari-hari yang mewajibkan transaksi menggunakan fingerprint. 
                Transaksi cash akan ditolak pada hari tersebut.
              </p>
              <div class="d-flex flex-wrap gap-2">
                <button v-for="day in dayNames" :key="day.value"
                        @click="toggleDay(day.value)"
                        :class="['btn', isDaySelected(day.value) ? 'btn-primary' : 'btn-outline-secondary']"
                        type="button"
                        :disabled="saving">
                  {{ day.label }}
                </button>
              </div>
            </div>

            <div v-if="selectedOutlet" class="d-flex gap-2">
              <button @click="saveConfig" class="btn btn-success" :disabled="saving">
                <i class="ti ti-check me-1"></i>
                {{ saving ? 'Menyimpan...' : 'Simpan' }}
              </button>
              <button @click="cancelEdit" class="btn btn-outline-secondary" :disabled="saving">
                Batal
              </button>
            </div>
          </div>
        </div>

        <!-- Info Card -->
        <div class="card mt-3">
          <div class="card-body">
            <div class="alert alert-info mb-0">
              <i class="ti ti-info-circle me-2"></i>
              <strong>Tentang Full Finger Days</strong>
              <p class="mb-0 mt-1">
                Pada hari yang dikonfigurasi sebagai Full Finger, semua transaksi di outlet tersebut 
                <strong>harus</strong> menggunakan fingerprint. Transaksi cash akan ditolak otomatis.
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Current Config List -->
      <div class="col-md-7">
        <div class="card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h5 class="mb-0">
              <i class="ti ti-list me-2"></i>
              Konfigurasi Saat Ini
            </h5>
            <button @click="loadFullFingerDays" class="btn btn-sm btn-outline-secondary" :disabled="loading">
              <i class="ti ti-refresh"></i>
            </button>
          </div>
          <div class="card-body p-0">
            <div v-if="loading" class="text-center py-4">
              <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
            </div>
            
            <div v-else-if="!fullFingerDays.length" class="text-center py-4 text-muted">
              <i class="ti ti-calendar-off fs-48 d-block mb-2"></i>
              <p>Belum ada konfigurasi full finger days</p>
            </div>
            
            <div v-else class="table-responsive">
              <table class="table table-hover mb-0">
                <thead class="table-light">
                  <tr>
                    <th>Outlet</th>
                    <th>Hari Full Finger</th>
                    <th class="text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="config in fullFingerDays" :key="config.outlet_id">
                    <td>
                      <strong>{{ config.outlet_name }}</strong>
                    </td>
                    <td>
                      <span v-for="day in config.days" :key="day.id" 
                            class="badge bg-primary me-1 mb-1">
                        {{ day.day_name }}
                        <button @click="deleteSingleDay(day.id)" 
                                class="btn-close btn-close-white ms-1" 
                                style="font-size: 0.6em;"
                                title="Hapus hari ini"></button>
                      </span>
                      <span v-if="!config.days.length" class="text-muted">-</span>
                    </td>
                    <td class="text-center">
                      <button @click="selectOutlet(config)" 
                              class="btn btn-sm btn-outline-primary"
                              title="Edit">
                        <i class="ti ti-edit"></i>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Parent>
</template>
