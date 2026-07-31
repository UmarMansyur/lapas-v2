<script setup lang="ts">
declare const Chart: any;
import BreadCrumb from '../../../components/BreadCrumb.vue';
import useAPI from '../../../composables/api';
import Parent from '../../Layout/Parent.vue';
import { ref, onMounted, onUnmounted, nextTick } from 'vue';

const { getResource } = useAPI();

const data = ref<any>(null);
const loading = ref(true);
const startDate = ref(getDefaultStartDate());
const endDate = ref(getDefaultEndDate());
const selectedOutlet = ref<string>('');
const outlets = ref<any[]>([]);

let trendChart: any = null;

function getDefaultStartDate(): string | undefined {
  const date = new Date();
  date.setDate(date.getDate() - 30);
  return date.toISOString().split('T')[0];
}

function getDefaultEndDate(): string | undefined {
  return new Date().toISOString().split('T')[0];
}

const formatCurrency = (value: number): string | undefined => {
  return new Intl.NumberFormat('id-ID', {
    style: 'decimal',
    currency: 'IDR'
  }).format(value || 0);
};

const loadOutlets = async () => {
  const response = await getResource('/outlet', true);
  if (response?.status === true) {
    outlets.value = response.data?.data;
  }
};

const loadData = async () => {
  loading.value = true;
  const params = new URLSearchParams();
  params.append('start_date', startDate.value || '');
  params.append('end_date', endDate.value || '');
  if (selectedOutlet.value) {
    params.append('outlet_id', selectedOutlet.value);
  }
  
  const response = await getResource(`/laba-rugi-insights?${params.toString()}`, true);
  if (response?.status === true) {
    data.value = response.data;
    await nextTick();
    renderChart();
  }
  loading.value = false;
};

const renderChart = () => {
  if (trendChart) {
    trendChart.destroy();
    trendChart = null;
  }
  
  if (!data.value?.trend_harian?.length) return;
  
  // Delay untuk memastikan canvas sudah di-render oleh Vue
  setTimeout(() => {
    const ctx = document.getElementById('trendChart') as HTMLCanvasElement;
    if (!ctx) {
      console.log('Canvas not found');
      return;
    }
    
    const labels = data.value.trend_harian.map((item: any) => {
      const date = new Date(item.tanggal);
      return `${date.getDate()}/${date.getMonth() + 1}`;
    });
    
    const dataValues = data.value.trend_harian.map((item: any) => item.total_penjualan);
  
    trendChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Penjualan Harian',
          data: dataValues,
          borderColor: '#fd7e14',
          backgroundColor: 'rgba(253, 126, 20, 0.1)',
          fill: true,
          tension: 0.4,
          borderWidth: 2,
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: (value: number) => formatCurrency(value)
            }
          }
        }
      }
    });
  }, 100);
};

const getInsightClass = (type: string): string => {
  const classes: Record<string, string> = {
    success: 'alert-success',
    warning: 'alert-warning',
    danger: 'alert-danger',
    info: 'alert-info'
  };
  return classes[type] || 'alert-secondary';
};

const getInsightIcon = (type: string): string => {
  const icons: Record<string, string> = {
    success: 'ti ti-circle-check',
    warning: 'ti ti-alert-triangle',
    danger: 'ti ti-alert-circle',
    info: 'ti ti-info-circle'
  };
  return icons[type] || 'ti ti-info-circle';
};

onMounted(async () => {
  await loadOutlets();
  await loadData();
});

onUnmounted(() => {
  if (trendChart) {
    trendChart.destroy();
  }
});
</script>

<template>
  <Parent>
    <BreadCrumb title="Laba Rugi" subtitle="Laporan dengan Insights"></BreadCrumb>
    
    <!-- Filter -->
    <div class="card mb-4">
      <div class="card-body">
        <div class="row g-3 align-items-end">
          <div class="col-md-3">
            <label class="form-label">Tanggal Mulai</label>
            <input type="date" v-model="startDate" class="form-control" />
          </div>
          <div class="col-md-3">
            <label class="form-label">Tanggal Akhir</label>
            <input type="date" v-model="endDate" class="form-control" />
          </div>
          <div class="col-md-3">
            <label class="form-label">Outlet</label>
            <select v-model="selectedOutlet" class="form-select">
              <option value="">Semua Outlet</option>
              <option v-for="outlet in outlets" :key="outlet.id" :value="outlet.id">
                {{ outlet.name }}
              </option>
            </select>
          </div>
          <div class="col-md-3">
            <button @click="loadData" class="btn btn-primary w-100" :disabled="loading">
              <i class="ti ti-search me-1"></i>
              {{ loading ? 'Loading...' : 'Tampilkan' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <div v-else-if="data">
      <!-- Summary Cards -->
      <div class="row mb-4">
        <div class="col-xl-3 col-sm-6 col-12 d-flex">
          <div class="card bg-primary sale-widget flex-fill">
            <div class="card-body d-flex align-items-center">
              <span class="sale-icon bg-white text-primary">
                <i class="ti ti-shopping-cart fs-24"></i>
              </span>
              <div class="ms-2">
                <p class="text-white mb-1">Penjualan Kotor</p>
                <h4 class="text-white">Rp. {{ formatCurrency(data.ringkasan.total_penjualan_kotor) }}</h4>
              </div>
            </div>
          </div>
        </div>
        <div class="col-xl-3 col-sm-6 col-12 d-flex">
          <div class="card bg-danger sale-widget flex-fill">
            <div class="card-body d-flex align-items-center">
              <span class="sale-icon bg-white text-danger">
                <i class="ti ti-arrow-back fs-24"></i>
              </span>
              <div class="ms-2">
                <p class="text-white mb-1">Total Retur</p>
                <h4 class="text-white">Rp. {{ formatCurrency(data.ringkasan.total_retur) }}</h4>
              </div>
            </div>
          </div>
        </div>
        <div class="col-xl-3 col-sm-6 col-12 d-flex">
          <div class="card bg-teal sale-widget flex-fill">
            <div class="card-body d-flex align-items-center">
              <span class="sale-icon bg-white text-teal">
                <i class="ti ti-cash fs-24"></i>
              </span>
              <div class="ms-2">
                <p class="text-white mb-1">Penjualan Bersih</p>
                <h4 class="text-white">Rp. {{ formatCurrency(data.ringkasan.penjualan_bersih) }}</h4>
              </div>
            </div>
          </div>
        </div>
        <div class="col-xl-3 col-sm-6 col-12 d-flex">
          <div class="card bg-success sale-widget flex-fill">
            <div class="card-body d-flex align-items-center">
              <span class="sale-icon bg-white text-success">
                <i class="ti ti-trending-up fs-24"></i>
              </span>
              <div class="ms-2">
                <p class="text-white mb-1">Laba Kotor</p>
                <h4 class="text-white">Rp. {{ formatCurrency(data.ringkasan.laba_kotor) }}</h4>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Second Row -->
      <div class="row mb-4">
        <div class="col-xl-3 col-sm-6 col-12 d-flex">
          <div class="card revenue-widget flex-fill">
            <div class="card-body">
              <div class="d-flex align-items-center justify-content-between">
                <div>
                  <h4 class="mb-1">{{ data.ringkasan.margin_percentage }}%</h4>
                  <p>Margin Laba</p>
                </div>
                <span class="revenue-icon bg-orange-transparent text-orange">
                  <i class="ti ti-percentage fs-16"></i>
                </span>
              </div>
            </div>
          </div>
        </div>
        <div class="col-xl-3 col-sm-6 col-12 d-flex">
          <div class="card revenue-widget flex-fill">
            <div class="card-body">
              <div class="d-flex align-items-center justify-content-between">
                <div>
                  <h4 class="mb-1">Rp. {{ formatCurrency(data.ringkasan.rata_rata_harian) }}</h4>
                  <p>Rata-rata Harian</p>
                </div>
                <span class="revenue-icon bg-cyan-transparent text-cyan">
                  <i class="ti ti-calendar fs-16"></i>
                </span>
              </div>
            </div>
          </div>
        </div>
        <div class="col-xl-3 col-sm-6 col-12 d-flex">
          <div class="card revenue-widget flex-fill">
            <div class="card-body">
              <div class="d-flex align-items-center justify-content-between">
                <div>
                  <h4 class="mb-1">{{ data.transaksi_by_type.finger.jumlah_transaksi }}</h4>
                  <p>Transaksi Finger</p>
                </div>
                <span class="revenue-icon bg-indigo-transparent text-indigo">
                  <i class="ti ti-fingerprint fs-16"></i>
                </span>
              </div>
            </div>
          </div>
        </div>
        <div class="col-xl-3 col-sm-6 col-12 d-flex">
          <div class="card revenue-widget flex-fill">
            <div class="card-body">
              <div class="d-flex align-items-center justify-content-between">
                <div>
                  <h4 class="mb-1">{{ data.transaksi_by_type.cash.jumlah_transaksi }}</h4>
                  <p>Transaksi Cash</p>
                </div>
                <span class="revenue-icon bg-teal-transparent text-teal">
                  <i class="ti ti-wallet fs-16"></i>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Insights -->
      <div class="card mb-4">
        <div class="card-header">
          <h5 class="mb-0"><i class="ti ti-bulb me-2"></i>Insights</h5>
        </div>
        <div class="card-body">
          <div v-for="(insight, index) in data.insights" :key="index" 
               :class="['alert', getInsightClass(insight.type), 'd-flex align-items-start mb-2']">
            <i :class="[getInsightIcon(insight.type), 'me-2 fs-18']"></i>
            <div>
              <strong>{{ insight.title }}</strong>
              <p class="mb-0">{{ insight.message }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="row">
        <!-- Trend Chart -->
        <div class="col-md-8">
          <div class="card">
            <div class="card-header">
              <h5 class="mb-0">Trend Penjualan Harian</h5>
            </div>
            <div class="card-body">
              <canvas id="trendChart" height="200"></canvas>
            </div>
          </div>
        </div>
        
        <!-- Top Products -->
        <div class="col-md-4">
          <div class="card">
            <div class="card-header">
              <h5 class="mb-0">Produk Terlaris</h5>
            </div>
            <div class="card-body p-0">
              <div class="table-responsive">
                <table class="table table-borderless mb-0">
                  <thead>
                    <tr>
                      <th>Produk</th>
                      <th class="text-end">Qty</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="product in data.produk_terlaris" :key="product.id">
                      <td>{{ product.name }}</td>
                      <td class="text-end">{{ product.total_terjual }}</td>
                    </tr>
                    <tr v-if="!data.produk_terlaris?.length">
                      <td colspan="2" class="text-center text-muted">Tidak ada data</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Parent>
</template>
