<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import useAPI from '../../../composables/api';
import { ref, onMounted } from 'vue';

const { getResource } = useAPI();

const isLoading = ref(false);
const data = ref<any>({
  topup_by_responsible: [],
  sales_by_outlet: [],
  topup_total_transaksi: 0,
  topup_total_nominal: 0,
  sales_total_transaksi: 0,
  sales_total_kotor: 0,
  sales_total_retur: 0,
  sales_total_nominal: 0,
  start_date: '',
  end_date: '',
});

// Default: tanggal hari ini
const selectedDate = ref<Date>(new Date());

const rupiah = (value: number) => {
  return 'Rp ' + new Intl.NumberFormat('id-ID').format(value || 0);
};

const formatTanggal = (value: string) => {
  if (!value) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  }).format(new Date(value));
};

const loadData = async () => {
  isLoading.value = true;
  let query = '';
  if (selectedDate.value) {
    const d = selectedDate.value.toLocaleDateString('en-CA'); // YYYY-MM-DD
    query = `?date=${d}`;
  }
  const response = await getResource(`/rekap-harian${query}`, true);
  if (response && response.status === true) {
    data.value = response.data;
  }
  isLoading.value = false;
};

const onChangeDate = () => {
  loadData();
};

onMounted(() => {
  loadData();
});
</script>

<template>
  <Parent>
    <BreadCrumb title="Rekap Harian" subtitle="Top Up per Penanggung Jawab & Penjualan per Outlet">
      <div class="page-btn gap-2 d-flex align-items-center">
        <VueDatePicker v-model="selectedDate" :enable-time-picker="false" :auto-apply="true"
          placeholder="Pilih Tanggal" @update:model-value="onChangeDate" style="min-width: 220px;" />
        <button class="btn btn-outline-secondary" @click="loadData">
          <i class="ti ti-refresh me-1"></i>Refresh
        </button>
      </div>
    </BreadCrumb>

    <p class="text-muted mb-3">
      <i class="ti ti-calendar-event me-1"></i>
      Menampilkan data untuk: <span class="fw-semibold text-dark">{{ formatTanggal(data.start_date) }}</span>
    </p>

    <!-- Ringkasan -->
    <div class="row g-3 mb-4">
      <div class="col-md-3 col-sm-6">
        <div class="card h-100">
          <div class="card-body d-flex align-items-center gap-3">
            <div class="rounded-3 bg-primary-transparent d-flex align-items-center justify-content-center"
              style="width: 48px; height: 48px;">
              <i class="ti ti-cash fs-22 text-primary"></i>
            </div>
            <div>
              <p class="text-muted mb-1 fs-13">Total Top Up</p>
              <h5 class="mb-0">{{ rupiah(data.topup_total_nominal) }}</h5>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3 col-sm-6">
        <div class="card h-100">
          <div class="card-body d-flex align-items-center gap-3">
            <div class="rounded-3 bg-info-transparent d-flex align-items-center justify-content-center"
              style="width: 48px; height: 48px;">
              <i class="ti ti-receipt fs-22 text-info"></i>
            </div>
            <div>
              <p class="text-muted mb-1 fs-13">Transaksi Top Up</p>
              <h5 class="mb-0">{{ data.topup_total_transaksi }}</h5>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3 col-sm-6">
        <div class="card h-100">
          <div class="card-body d-flex align-items-center gap-3">
            <div class="rounded-3 bg-success-transparent d-flex align-items-center justify-content-center"
              style="width: 48px; height: 48px;">
              <i class="ti ti-building-store fs-22 text-success"></i>
            </div>
            <div>
              <p class="text-muted mb-1 fs-13">Total Penjualan</p>
              <h5 class="mb-0">{{ rupiah(data.sales_total_nominal) }}</h5>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3 col-sm-6">
        <div class="card h-100">
          <div class="card-body d-flex align-items-center gap-3">
            <div class="rounded-3 bg-warning-transparent d-flex align-items-center justify-content-center"
              style="width: 48px; height: 48px;">
              <i class="ti ti-shopping-cart fs-22 text-warning"></i>
            </div>
            <div>
              <p class="text-muted mb-1 fs-13">Transaksi Penjualan</p>
              <h5 class="mb-0">{{ data.sales_total_transaksi }}</h5>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="row g-3">
      <!-- Top Up per Penanggung Jawab -->
      <div class="col-lg-6">
        <div class="card h-100">
          <div class="card-header d-flex align-items-center justify-content-between">
            <h5 class="mb-0"><i class="ti ti-user-shield me-2 text-primary"></i>Top Up per Penanggung Jawab</h5>
          </div>
          <div class="card-body">
            <div v-if="isLoading" class="text-center py-4 text-muted">
              <div class="spinner-border spinner-border-sm me-2"></div> Memuat data...
            </div>
            <div v-else class="table-responsive">
              <table class="table table-bordered align-middle mb-0">
                <thead class="table-light">
                  <tr>
                    <th style="width: 50px;">No</th>
                    <th>Penanggung Jawab</th>
                    <th class="text-center">Transaksi</th>
                    <th class="text-end">Total Top Up</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in data.topup_by_responsible" :key="index">
                    <td>{{ Number(index) + 1 }}</td>
                    <td>
                      <div class="fw-semibold">{{ item.nama }}</div>
                      <div class="text-muted fs-12">NIP: {{ item.nip || '-' }}</div>
                    </td>
                    <td class="text-center">{{ item.jumlah_transaksi }}</td>
                    <td class="text-end fw-semibold">{{ rupiah(item.total_nominal) }}</td>
                  </tr>
                  <tr v-if="data.topup_by_responsible.length === 0">
                    <td colspan="4" class="text-center text-muted py-3">Tidak ada data top up.</td>
                  </tr>
                </tbody>
                <tfoot v-if="data.topup_by_responsible.length > 0">
                  <tr>
                    <td colspan="2" class="fw-bold">TOTAL</td>
                    <td class="text-center fw-bold">{{ data.topup_total_transaksi }}</td>
                    <td class="text-end fw-bold">{{ rupiah(data.topup_total_nominal) }}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Penjualan per Outlet -->
      <div class="col-lg-6">
        <div class="card h-100">
          <div class="card-header d-flex align-items-center justify-content-between">
            <h5 class="mb-0"><i class="ti ti-building-store me-2 text-success"></i>Penjualan per Outlet</h5>
          </div>
          <div class="card-body">
            <div v-if="isLoading" class="text-center py-4 text-muted">
              <div class="spinner-border spinner-border-sm me-2"></div> Memuat data...
            </div>
            <div v-else class="table-responsive">
              <table class="table table-bordered align-middle mb-0">
                <thead class="table-light">
                  <tr>
                    <th style="width: 50px;">No</th>
                    <th>Outlet</th>
                    <th>Blok</th>
                    <th class="text-center">Transaksi</th>
                    <th class="text-end">Total Penjualan</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in data.sales_by_outlet" :key="index">
                    <td>{{ Number(index) + 1 }}</td>
                    <td class="fw-semibold">{{ item.outlet_name }}</td>
                    <td class="text-muted">{{ item.blok || '-' }}</td>
                    <td class="text-center">{{ item.jumlah_transaksi }}</td>
                    <td class="text-end fw-semibold">{{ rupiah(item.total_nominal) }}</td>
                  </tr>
                  <tr v-if="data.sales_by_outlet.length === 0">
                    <td colspan="5" class="text-center text-muted py-3">Tidak ada data penjualan.</td>
                  </tr>
                </tbody>
                <tfoot v-if="data.sales_by_outlet.length > 0">
                  <tr>
                    <td colspan="3" class="fw-bold">TOTAL</td>
                    <td class="text-center fw-bold">{{ data.sales_total_transaksi }}</td>
                    <td class="text-end fw-bold">{{ rupiah(data.sales_total_nominal) }}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Parent>
</template>
