<template>
    <Parent>
        <BreadCrumb title="Laporan Kinerja Gudang" subtitle="Supervisor Laporan Kinerja Gudang" />
        <div class="text-end">
            <select class="form-select w-auto d-inline-block mb-3" v-model="selectYear" @change="loadData">
                <option v-for="year in availableYears" :key="year" :value="year">
                    {{ year }}
                </option>
            </select>
        </div>
        <!-- GRAFIK PENJUALAN & PEMBELIAN -->
        <div class="row">
            <div class="col-md-12">
                <div class="card mb-4">
                    <div class="card-header">
                        <h5 class="mb-0">Grafik Penjualan & Pembelian</h5>
                    </div>
                    <div class="card-body">
                        <canvas id="myChart" width="400" height="100"></canvas>
                    </div>
                </div>
            </div>

            <!-- TABEL PENJUALAN & PEMBELIAN -->
            <div class="col-md-12">
                <div class="card mb-4">
                    <div class="card-header">
                        <h5 class="mb-0">Tabel Penjualan & Pembelian</h5>
                    </div>
                    <div class="card-body table-responsive">
                        <table class="table table-bordered text-center align-middle">
                            <thead class="table-light">
                                <tr>
                                    <th></th>
                                    <th v-for="value in datas" :key="value.month">
                                        {{ monthLabels[value.month] }}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <th>Penjualan</th>
                                    <td v-for="value in datas" :key="value.month">
                                        {{ formatCurrency(value.pendapatan_penjualan) }}
                                    </td>
                                </tr>
                                <tr>
                                    <th>Pembelian</th>
                                    <td v-for="value in datas" :key="value.month">
                                        {{ formatCurrency(value.pendapatan_pembelian) }}
                                    </td>
                                </tr>
                                <tr>
                                    <th>Selisih</th>
                                    <td v-for="value in datas" :key="value.month" :class="getDiffClass(value)">
                                        {{ formatCurrency((value.pendapatan_penjualan || 0) -
                                        (value.pendapatan_pembelian || 0)) }}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>

        <!-- GRAFIK PERFORMA GUDANG -->
        <div class="row mt-4">
            <div class="col-md-12">
                <div class="card mb-4">
                    <div class="card-header">
                        <h5 class="mb-0">Grafik Performa Gudang (Profit per Periode)</h5>
                    </div>
                    <div class="card-body">
                        <canvas id="performanceChart" width="400" height="100"></canvas>
                    </div>
                </div>
            </div>

            <!-- TABEL PERFORMA GUDANG -->
            <div class="col-md-12">
                <div class="card">
                    <div class="card-header">
                        <h5 class="mb-0">Tabel Performa Gudang</h5>
                    </div>
                    <div class="card-body table-responsive">
                        <table class="table table-bordered text-center align-middle">
                            <thead class="table-light">
                                <tr>
                                    <th></th>
                                    <th v-for="value in performance" :key="value.periode">
                                        {{ value.periode }}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <th>Modal</th>
                                    <td v-for="value in performance" :key="value.periode"
                                        :class="value.total_profit >= 0 ? 'text-dark' : 'text-danger'">
                                        {{ formatCurrency(value.total_profit) }}
                                    </td>
                                </tr>
                                <tr>
                                    <th>Penjualan</th>
                                    <td v-for="value in performance" :key="value.periode"
                                        :class="value.total_profit >= 0 ? 'text-dark' : 'text-danger'">
                                        {{ formatCurrency(value.total_penjualan) }}
                                    </td>
                                </tr>
                                <tr>
                                    <th>Profit</th>
                                    <td v-for="value in performance" :key="value.periode"
                                        :class="value.total_profit >= 0 ? 'text-dark' : 'text-danger'">
                                        {{ formatCurrency(value.total_profit) }}
                                    </td>
                                </tr>

                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    </Parent>
</template>

<script setup lang="ts">
declare const Chart: any;
import BreadCrumb from '../../../components/BreadCrumb.vue';
import Parent from '../../Layout/Parent.vue';
import useAPI from '../../../composables/api';
import { ref } from 'vue';

const { getResource } = useAPI();

// === DROPDOWN TAHUN ===
const selectYear = ref<number>(new Date().getFullYear());
const availableYears = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

const monthLabels: Record<number, string> = {
    1: 'Jan', 2: 'Feb', 3: 'Mar', 4: 'Apr', 5: 'May', 6: 'Jun',
    7: 'Jul', 8: 'Aug', 9: 'Sep', 10: 'Oct', 11: 'Nov', 12: 'Dec'
};

const datas = ref<any>([]);
const performance = ref<any>([]);

// Simpan chart agar bisa di-destroy sebelum render ulang
let salesChart: any = null;
let performanceChart: any = null;

const formatCurrency = (value: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(value || 0);

const getDiffClass = (item: any) => {
    const diff = (item.pendapatan_penjualan || 0) - (item.pendapatan_pembelian || 0);
    return diff >= 0 ? 'text-success' : 'text-danger';
};

const loadData = async () => {
    try {
        // === Ambil data dengan query tahun ===
        document.getElementById("layer")!.style.display = "flex";

        const response = await getResource(`/kinerja-gudang?tahun=${selectYear.value}`);
        document.getElementById("layer")!.style.display = "none";

        datas.value = response.data?.monthly_data || [];
        performance.value = response.data?.performance_data || [];

        // === Hapus chart lama kalau ada ===
        if (salesChart) salesChart.destroy();
        if (performanceChart) performanceChart.destroy();

        // === GRAFIK PENJUALAN & PEMBELIAN ===
        const barData = {
            labels: Object.values(monthLabels),
            datasets: [
                {
                    label: 'Penjualan',
                    backgroundColor: '#fd7e14',
                    borderColor: '#fd7e14',
                    borderWidth: 1,
                    borderRadius: 4,
                    data: datas.value.map((item: any) => item.pendapatan_penjualan),
                },
                {
                    label: 'Pembelian',
                    backgroundColor: '#FE9F43',
                    borderColor: '#FE9F43',
                    borderWidth: 1,
                    borderRadius: 4,
                    data: datas.value.map((item: any) => item.pendapatan_pembelian),
                },
            ],
        };

        salesChart = new Chart(document.getElementById('myChart') as HTMLCanvasElement, {
            type: 'bar',
            data: barData,
            options: {
                responsive: true,
                plugins: {
                    legend: { position: 'top' },
                    tooltip: {
                        callbacks: { label: (ctx: any) => formatCurrency(ctx.parsed.y) },
                    },
                },
                scales: {
                    y: { beginAtZero: true, ticks: { callback: (v: number) => formatCurrency(v) } },
                },
            },
        });

        // === GRAFIK PERFORMA (LINE CHART) ===
        const perfData = {
            labels: performance.value.map((item: any) => item.periode),
            datasets: [
                {
                    label: 'Total Profit',
                    data: performance.value.map((item: any) => item.total_profit),
                    borderColor: '#28a745',
                    backgroundColor: 'rgba(40,167,69,0.2)',
                    tension: 0.3,
                    fill: true,
                    pointRadius: 5,
                    pointBackgroundColor: '#28a745',
                    pointHoverRadius: 6,
                },
                {
                    label: 'Total Modal',
                    data: performance.value.map((item: any) => item.total_modal),
                    borderColor: '#dc3545',
                    backgroundColor: 'rgba(220,53,69,0.2)',
                    tension: 0.3,
                    fill: true,
                    pointRadius: 5,
                    pointBackgroundColor: '#dc3545',
                    pointHoverRadius: 6,
                },
                {
                    label: 'Total Penjualan',
                    data: performance.value.map((item: any) => item.total_penjualan),
                    borderColor: '#007bff',
                    backgroundColor: 'rgba(0,123,255,0.2)',
                    tension: 0.3,
                    fill: true,
                    pointRadius: 5,
                    pointBackgroundColor: '#007bff',
                    pointHoverRadius: 6,
                }
            ],
        };

        performanceChart = new Chart(document.getElementById('performanceChart') as HTMLCanvasElement, {
            type: 'line',
            data: perfData,
            options: {
                responsive: true,
                plugins: {
                    legend: { position: 'top' },
                    tooltip: {
                        callbacks: { label: (ctx: any) => formatCurrency(ctx.parsed.y) },
                    },
                },
                scales: {
                    y: { beginAtZero: true, ticks: { callback: (v: number) => formatCurrency(v) } },
                },
            },
        });
    } catch (error) {
        console.error('Gagal memuat data kinerja gudang:', error);
    }
};

// === Muat data awal ===
loadData();
</script>


<style scoped>
.table th,
.table td {
    vertical-align: middle;
}
</style>
