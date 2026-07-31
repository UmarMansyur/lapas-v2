<script setup lang="ts">
declare const Chart: any;
import BreadCrumb from '../../components/BreadCrumb.vue';
import useAPI from '../../composables/api';
import Parent from '../Layout/Parent.vue';
import { ref, onMounted, onUnmounted } from 'vue';

const data = ref<any>(null);
const isLoading = ref(true);

const selectedMonth = ref<string>((new Date().getMonth() + 1).toString().padStart(2, '0'));
const selectedYear = ref<string>((new Date().getFullYear()).toString());

const months = [
  { value: '01', label: 'Januari' },
  { value: '02', label: 'Februari' },
  { value: '03', label: 'Maret' },
  { value: '04', label: 'April' },
  { value: '05', label: 'Mei' },
  { value: '06', label: 'Juni' },
  { value: '07', label: 'Juli' },
  { value: '08', label: 'Agustus' },
  { value: '09', label: 'September' },
  { value: '10', label: 'Oktober' },
  { value: '11', label: 'November' },
  { value: '12', label: 'Desember' }
];

const years = Array.from({ length: new Date().getFullYear() - 2020 + 2 }, (_, i) => (2020 + i).toString());

const applyFilter = async () => {
  await loadData();
  
  if (chart.value) chart.value.destroy();
  if (chart2.value) chart2.value.destroy();
  
  loadData1();
  loadData2();
};

const { getResource } = useAPI();

const loadData = async () => {
  isLoading.value = true;
  const response = await getResource(`/dashboard?month=${selectedMonth.value}&year=${selectedYear.value}`);
  if (response.status === true) {
    data.value = response.data;
  }
  isLoading.value = false;
}

const labels = ['','Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const loadData1 = () => {
  const dataSet = {
    labels: labels,
    datasets: [
      {
        label: 'Penjualan',
        backgroundColor: '#fd7e14',
        borderColor: '#fd7e14',
        borderRadius: 4,
        data: data.value?.grafik_penjualan?.map((item: any) => {
          return item.total;
        }) || [],
      },
      {
        label: 'Pembelian',
        backgroundColor: '#FE9F43',
        borderColor: '#FE9F43',
        borderRadius: 4,
        data: data.value?.grafik_pembelian?.map((item: any) => {
          return item.total;
        }) || [],
      },
    ],
  };
  const config = {
    type: 'bar',
    data: dataSet,
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'top',
        },
      },
    },
  };
  const ctx = document.getElementById('myChart');
  chart.value = new Chart(ctx, config);

}

const loadData2 = () => {
  const dataSet = {
    labels: labels,
    datasets: [
      {
        label: 'Penjualan',
        backgroundColor: '#fd7e14',
        borderColor: '#fd7e14',
        borderRadius: 4,
        data: data.value?.grafik_pengembalian_penjualan?.map((item: any) => {
          return item.total;
        }) || [],
      },
      {
        label: 'Pembelian',
        backgroundColor: '#FE9F43',
        borderColor: '#FE9F43',
        borderRadius: 4,
        data: data.value?.grafik_pengembalian_pembelian?.map((item: any) => {
          return item.total;
        }) || [],
      },
    ],
  };
  const config = {
    type: 'bar',
    data: dataSet,
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'top',
        },
      },
    },
  };
  const ctx2 = document.getElementById('myChart2');
  chart2.value = new Chart(ctx2, config);
}

const chart = ref<any>(null);
const chart2 = ref<any>(null);

onUnmounted(() => {
  if (chart.value) {
    chart.value.destroy();
  }
  if (chart2.value) {
    chart2.value.destroy();
  }
});

onMounted(async () => {
  await loadData();
  loadData1();
  loadData2();
});

</script>

<template>
  <Parent>
    
    <BreadCrumb title="Dashboard" subtitle="Informasi Dashboard">
      <div class="d-flex gap-2">
        <select v-model="selectedMonth" class="form-select form-select-sm">
          <option v-for="m in months" :key="m.value" :value="m.value">{{ m.label }}</option>
        </select>
        <select v-model="selectedYear" class="form-select form-select-sm">
          <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
        </select>
        <button class="btn btn-primary btn-sm" @click="applyFilter">
          <i class="ti ti-filter me-1"></i> Filter
        </button>
      </div>
    </BreadCrumb>

    
    <!-- Skeleton Loader -->
    <div v-if="isLoading">
      <div class="row">
        <div class="col-xl-3 col-sm-6 col-12 d-flex" v-for="i in 4" :key="'skel-top-'+i">
          <div class="card flex-fill placeholder-glow">
            <div class="card-body d-flex align-items-center">
              <span class="placeholder rounded-circle" style="width: 48px; height: 48px;"></span>
              <div class="ms-3 w-100">
                <span class="placeholder col-6 mb-2"></span><br>
                <span class="placeholder col-8 placeholder-lg"></span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="row mt-2">
        <div class="col-xl-3 col-sm-6 col-12 d-flex" v-for="i in 4" :key="'skel-mid-'+i">
          <div class="card flex-fill placeholder-glow">
            <div class="card-body">
              <span class="placeholder col-6 mb-2"></span><br>
              <span class="placeholder col-4"></span>
            </div>
          </div>
        </div>
      </div>
      <div class="row mt-2">
        <div class="col-md-6" v-for="i in 2" :key="'skel-chart-'+i">
          <div class="card placeholder-glow">
            <div class="card-header"><span class="placeholder col-4"></span></div>
            <div class="card-body">
              <span class="placeholder col-12" style="height: 200px;"></span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Real Content -->
    <div v-else>

    <div class="row">
      <div class="col-xl-3 col-sm-6 col-12 d-flex">
        <div class="card bg-primary sale-widget flex-fill">
          <div class="card-body d-flex align-items-center">
            <span class="sale-icon bg-white text-primary">
              <i class="ti ti-file-text fs-24"></i>
            </span>
            <div class="ms-2">
              <p class="text-white mb-1">Total Penjualan</p>
              <div class="d-inline-flex align-items-center flex-wrap gap-2">
                <h4 class="text-white">
                  Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                  }).format(data?.total_penjualan) }}
                </h4>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-xl-3 col-sm-6 col-12 d-flex">
        <div class="card bg-secondary sale-widget flex-fill">
          <div class="card-body d-flex align-items-center">
            <span class="sale-icon bg-white text-secondary">
              <i class="ti ti-repeat fs-24"></i>
            </span>
            <div class="ms-2">
              <p class="text-white mb-1">Total Retur Penjualan</p>
              <div class="d-inline-flex align-items-center flex-wrap gap-2">
                <h4 class="text-white">Rp. {{ new Intl.NumberFormat('id-ID', {
                  style: 'decimal', currency: 'IDR'
                }).format(data?.total_retur_penjualan) }}</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-xl-3 col-sm-6 col-12 d-flex">
        <div class="card bg-teal sale-widget flex-fill">
          <div class="card-body d-flex align-items-center">
            <span class="sale-icon bg-white text-teal">
              <i class="ti ti-gift fs-24"></i>
            </span>
            <div class="ms-2">
              <p class="text-white mb-1">Total Pembelian</p>
              <div class="d-inline-flex align-items-center flex-wrap gap-2">
                <h4 class="text-white">
                  Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                  }).format(data?.total_pembelian) }}
                </h4>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-xl-3 col-sm-6 col-12 d-flex">
        <div class="card bg-info sale-widget flex-fill">
          <div class="card-body d-flex align-items-center">
            <span class="sale-icon bg-white text-info">
              <i class="ti ti-brand-pocket fs-24"></i>
            </span>
            <div class="ms-2">
              <p class="text-white mb-1">Total Retur Pembelian</p>
              <div class="d-inline-flex align-items-center flex-wrap gap-2">
                <h4 class="text-white">Rp. {{ new Intl.NumberFormat('id-ID', {
                  style: 'decimal', currency: 'IDR'
                }).format(data?.total_retur_pembelian) }}</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="row">

      <!-- Profit -->
      <div class="col-xl-3 col-sm-6 col-12 d-flex">
        <div class="card revenue-widget flex-fill">
          <div class="card-body">
            <div class="d-flex align-items-center justify-content-between">
              <div>
                <h4 class="mb-1">Rp. {{ new Intl.NumberFormat('id-ID', {
                  style: 'decimal', currency: 'IDR'
                }).format(data?.total_kas) }}</h4>
                <p>Kas & Bank</p>
              </div>
              <span class="revenue-icon bg-cyan-transparent text-cyan">
                <i class="fa-solid fa-layer-group fs-16"></i>
              </span>
            </div>
          </div>
        </div>
      </div>
      <!-- /Profit -->

      <!-- Invoice -->
      <div class="col-xl-3 col-sm-6 col-12 d-flex">
        <div class="card revenue-widget flex-fill">
          <div class="card-body">
            <div class="d-flex align-items-center justify-content-between">
              <div>
                <h4 class="mb-1">Rp. {{ new Intl.NumberFormat('id-ID', {
                  style: 'decimal', currency: 'IDR'
                }).format(data?.total_piutang) }}</h4>
                <p>Piutang Usaha</p>
              </div>
              <span class="revenue-icon bg-teal-transparent text-teal">
                <i class="ti ti-chart-pie fs-16"></i>
              </span>
            </div>
          </div>
        </div>
      </div>
      <!-- /Invoice -->

      <!-- Expenses -->
      <div class="col-xl-3 col-sm-6 col-12 d-flex">
        <div class="card revenue-widget flex-fill">
          <div class="card-body">
            <div class="d-flex align-items-center justify-content-between">
              <div>
                <h4 class="mb-1">
                  Rp. {{
                    new Intl.NumberFormat('id-ID', {
                      style: 'decimal',
                    }).format(Math.floor(data?.total_hutang))
                  }}
                </h4>

                <p>Hutang Usaha</p>
              </div>
              <span class="revenue-icon bg-orange-transparent text-orange">
                <i class="ti ti-lifebuoy fs-16"></i>
              </span>
            </div>
          </div>
        </div>
      </div>
      <!-- /Expenses -->

      <!-- Returns -->
      <div class="col-xl-3 col-sm-6 col-12 d-flex">
        <div class="card revenue-widget flex-fill">
          <div class="card-body">
            <div class="d-flex align-items-center justify-content-between">
              <div>
                <h4 class="mb-1">
                  Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                  }).format(data?.profit) }}
                </h4>
                <p>
                  Profit Bulan Ini
                </p>
              </div>
              <span class="revenue-icon bg-indigo-transparent text-indigo">
                <i class="ti ti-hash fs-16"></i>
              </span>
            </div>
          </div>
        </div>
      </div>
      <!-- /Returns -->
      <!-- Grafik ChartJs Pembelian dan Penjualan -->
    </div>
    <div class="row">
      <div class="col-md-6">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">Grafik Penjualan & Pembelian</h5>
          </div>
          <div class="card-body">
            <canvas id="myChart" width="400" height="200"></canvas>
          </div>
        </div>
      </div>
      <div class="col-md-6">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">Grafik Pengembalian Penjualan & Pembelian</h5>
          </div>
          <div class="card-body">
            <canvas id="myChart2" width="400" height="200"></canvas>
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <!-- Top Selling Products -->
      <div class="col-md-6">
        <div class="card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h5 class="mb-0">Produk Terlaris</h5>
          </div>
          <div class="card-body p-0">
            <div class="table-responsive">
              <table class="table table-borderless">
                <thead>
                  <tr>
                    <th>Barcode</th>
                    <th>Nama Produk</th>
                    <th>Satuan</th>
                    <th>Kategori</th>
                    <th class="text-center">Terjual</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in data?.best_seller_product">
                    <td>
                      {{ item.barcode ? item.barcode : '-' }}
                    </td>
                    <td>
                      {{ item.name }}
                    </td>
                    <td>
                      {{ item.unit_name }}
                    </td>
                    <td>
                      {{ item.category_name }}
                    </td>
                    <td class="text-center">{{ item.total }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Low Stock Products -->
      <div class="col-md-6">
        <div class="card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h5 class="mb-0">Produk Menipis</h5>
          </div>
          <div class="card-body p-0">
            <div class="table-responsive">
              <table class="table table-borderless">
                <thead>
                  <tr>
                    <th>Barcode</th>
                    <th>Nama Produk</th>
                    <th>Satuan</th>
                    <th>Kategori</th>
                    <th>Sisa</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in data?.lower_stock_product">
                    <td>
                      {{ item.barcode ? item.barcode : '-' }}
                    </td>
                    <td>
                      {{ item.name }}
                    </td>
                    <td>
                      {{ item.unit_name }}
                    </td>
                    <td>
                      {{ item.category_name }}
                    </td>
                    <td>{{ item.total }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <!-- WBP Saldo Terbanyak -->
      <div class="col-md-6">
        <div class="card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h5 class="mb-0">
              <i class="ti ti-wallet me-2 text-primary"></i>
              WBP Saldo Terbanyak
            </h5>
          </div>
          <div class="card-body p-0">
            <div class="table-responsive">
              <table class="table table-borderless">
                <thead>
                  <tr>
                    <th>No</th>
                    <th>Nama</th>
                    <th>No. Registrasi</th>
                    <th class="text-end">Saldo</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in data?.top_balance_prisoners" :key="index">
                    <td>{{ Number(index) + 1 }}</td>
                    <td>{{ item.name }}</td>
                    <td>{{ item.registration_number ?? '-' }}</td>
                    <td class="text-end fw-bold text-success">
                      Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal' }).format(item.saldo) }}
                    </td>
                  </tr>
                  <tr v-if="!data?.top_balance_prisoners?.length">
                    <td colspan="4" class="text-center text-muted py-3">Belum ada data</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- WBP Pembelian Terbanyak Hari Ini -->
      <div class="col-md-6">
        <div class="card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h5 class="mb-0">
              <i class="ti ti-shopping-cart me-2 text-warning"></i>
              WBP Pembelian Terbanyak Hari Ini
            </h5>
          </div>
          <div class="card-body p-0">
            <div class="table-responsive">
              <table class="table table-borderless">
                <thead>
                  <tr>
                    <th>No</th>
                    <th>Nama</th>
                    <th>No. Registrasi</th>
                    <th class="text-end">Total Belanja</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in data?.top_purchase_today_prisoners" :key="index">
                    <td>{{ Number(index) + 1 }}</td>
                    <td>{{ item.name }}</td>
                    <td>{{ item.registration_number ?? '-' }}</td>
                    <td class="text-end fw-bold text-warning">
                      Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal' }).format(item.total_pembelian) }}
                    </td>
                  </tr>
                  <tr v-if="!data?.top_purchase_today_prisoners?.length">
                    <td colspan="4" class="text-center text-muted py-3">Belum ada transaksi hari ini</td>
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