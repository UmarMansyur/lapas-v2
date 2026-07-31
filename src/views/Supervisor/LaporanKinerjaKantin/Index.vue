<template>
    <Parent>
        <BreadCrumb title="Laporan Kinerja Per Outlet" subtitle="Supervisor Laporan Kinerja Per Outlet" />

        <div class="row">
            <!-- Loop untuk setiap outlet -->
            <div class="col-md-12" v-for="outlet in outlets" :key="outlet.outlet_id">
                <div class="card mb-4">
                    <div class="card-header bg-primary text-white">
                        <h5 class="mb-0 text-white">{{ outlet.outlet_name }}</h5>
                    </div>
                    <div class="card-body">
                        <!-- Grafik per outlet -->
                        <div class="mb-4">
                            <canvas :id="'chart-' + outlet.outlet_id" width="400" height="100"></canvas>
                        </div>

                        <!-- Tabel per outlet -->
                        <div class="table-responsive">
                            <table class="table table-bordered table-striped">
                                <thead class="table-light">
                                    <tr>
                                        <th>Kategori</th>
                                        <th v-for="item in outlet.data" :key="item.periode">{{ item.periode }}</th>
                                        <th>Total</th>
                                        <th>
                                            Average Margin (%)
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <!-- Modal -->
                                    <tr>
                                        <td>Modal</td>
                                        <td v-for="item in outlet.data" :key="item.periode">{{
                                            formatCurrency(item.total_modal) }}</td>
                                        <td>{{ formatCurrency(calculateTotal(outlet.data, 'total_modal')) }}</td>
                                        <td></td>
                                    </tr>
                                    <!-- Penjualan -->
                                    <tr>
                                        <td>Penjualan</td>
                                        <td v-for="item in outlet.data" :key="item.periode">{{
                                            formatCurrency(item.total_penjualan) }}</td>
                                        <td>{{ formatCurrency(calculateTotal(outlet.data, 'total_penjualan')) }}</td>
                                        <td></td>
                                    </tr>
                                    <!-- Profit -->
                                    <tr>
                                        <td>Profit</td>
                                        <td v-for="item in outlet.data" :key="item.periode">{{
                                            formatCurrency(item.total_profit) }}</td>
                                        <td>{{ formatCurrency(calculateTotal(outlet.data, 'total_profit')) }}</td>
                                        <td></td>
                                    </tr>
                                    <!-- Margin -->
                                    <tr>
                                        <td>Margin (%)</td>
                                        <td v-for="item in outlet.data" :key="item.periode">
                                            {{ calculateMargin(item.total_penjualan, item.total_profit) }}%
                                        </td>
                                        <td>
                                            {{ calculateMargin(
                                                calculateTotal(outlet.data, 'total_penjualan'),
                                            calculateTotal(outlet.data, 'total_profit')
                                            ) }}%
                                        </td>
                                        <td>
                                            {{ calculateAverageMargin(outlet.data) }}%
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

<script setup lang="ts">
declare const Chart: any;
import BreadCrumb from '../../../components/BreadCrumb.vue';
import Parent from '../../Layout/Parent.vue';
import useAPI from '../../../composables/api';
import { ref, onMounted, nextTick } from 'vue';

const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const { getResource } = useAPI();
const outlets = ref<any>([]);

// Format currency
const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(value || 0);
};

// Calculate margin percentage
const calculateMargin = (penjualan: number, profit: number) => {
    if (penjualan === 0) return '0.00';
    return ((profit / penjualan) * 100).toFixed(2);
};

// Calculate total for a column
const calculateTotal = (data: any[], field: string) => {
    return data.reduce((sum, item) => sum + (item[field] || 0), 0);
};

const calculateAverageMargin = (data: any[]) => {
    if (!data.length) return '0.00';

    const totalMargin = data.reduce((sum, item) => {
        const penjualan = item.total_penjualan || 0;
        const profit = item.total_profit || 0;
        const margin = penjualan > 0 ? (profit / penjualan) * 100 : 0;
        return sum + margin;
    }, 0);

    return (totalMargin / data.length).toFixed(2);
};

// Create chart for each outlet
const createChart = (outlet: any) => {
    const canvas = document.getElementById('chart-' + outlet.outlet_id) as HTMLCanvasElement;
    if (!canvas) return;

    const data = {
        labels: labels,
        datasets: [
            {
                label: 'Modal',
                backgroundColor: '#0d6efd',
                borderColor: '#0d6efd',
                borderRadius: 4,
                borderWidth: 1,
                data: outlet.data.map((item: any) => item.total_modal),
            },
            {
                label: 'Penjualan',
                backgroundColor: '#198754',
                borderColor: '#198754',
                borderRadius: 4,
                borderWidth: 1,
                data: outlet.data.map((item: any) => item.total_penjualan),
            },
            {
                label: 'Profit',
                backgroundColor: '#fd7e14',
                borderColor: '#fd7e14',
                borderRadius: 4,
                borderWidth: 1,
                data: outlet.data.map((item: any) => item.total_profit),
            },
        ],
    };

    const config = {
        type: 'line',
        data: data,
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                },
                title: {
                    display: true,
                    text: 'Performance ' + outlet.outlet_name
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function (value: any) {
                            return 'Rp ' + value.toLocaleString('id-ID');
                        }
                    }
                },
            },
        },
    };

    new Chart(canvas, config);
};

// Load data
const loadData = async () => {
    try {
        document.getElementById("layer")!.style.display = "flex";
        const response = await getResource('/kinerja-outlet');
        document.getElementById("layer")!.style.display = "none";
        outlets.value = response.performance;

        // Wait for DOM update then create charts
        await nextTick();
        outlets.value.forEach((outlet: any) => {
            createChart(outlet);
        });
    } catch (error) {
        console.error('Error loading data:', error);
    }
};

onMounted(() => {
    loadData();
});
</script>

<style scoped>
.card {
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.table th {
    background-color: #f8f9fa;
}

.fw-bold {
    font-weight: bold;
}
</style>