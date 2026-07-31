<script setup lang="ts">
declare const Chart: any;
import BreadCrumb from '../../components/BreadCrumb.vue';
import useAPI from '../../composables/api';
import Parent from '../Layout/Parent.vue';
import { ref, onMounted, onUnmounted } from 'vue';

const data = ref<any>(null);
const { getResource } = useAPI();

const loadData = async () => {
   const response = await getResource('/dashboard');
   if (response.status === true) {
      data.value = response.data;
   }
}

const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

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
      <BreadCrumb title="Dashboard" subtitle="Informasi Dashboard"></BreadCrumb>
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
                           Rp. {{ new Intl.NumberFormat('id-ID', {
                              style: 'decimal', currency: 'IDR'
                           }).format(data?.total_hutang) }}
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
   </Parent>

</template>