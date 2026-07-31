<template>
    <Parent>
        <BreadCrumb title="Rekap Kinerja Semua Outlet" subtitle="Supervisor Rekap Kinerja Semua Outlet" />

        <div class="row">
            <div class="col-md-12">
                <div class="card mb-4">
                    <div class="card-header bg-success text-white">
                        <h5 class="mb-0 text-white">Rekap Semua Outlet</h5>
                    </div>
                    <div class="card-body">
                        <!-- Grafik Rekap -->
                        <div class="mb-4">
                            <canvas id="chart-rekap" width="400" height="100"></canvas>
                        </div>

                        <!-- Tabel Rekap -->
                        <div class="table-responsive">
                            <table class="table table-bordered table-striped">
                                <thead class="table-light">
                                    <tr>
                                        <th>Kategori</th>
                                        <th v-for="label in labels" :key="label">{{ label }}</th>
                                        <th>Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <!-- Modal -->
                                    <tr>
                                        <td>Modal</td>
                                        <td v-for="(value, index) in rekapData.modal" :key="index">
                                            {{ formatCurrency(value) }}
                                        </td>
                                        <td class="fw-bold">{{ formatCurrency(calculateRowTotal(rekapData.modal)) }}</td>
                                    </tr>
                                    <!-- Penjualan -->
                                    <tr>
                                        <td>Penjualan</td>
                                        <td v-for="(value, index) in rekapData.penjualan" :key="index">
                                            {{ formatCurrency(value) }}
                                        </td>
                                        <td class="fw-bold">{{ formatCurrency(calculateRowTotal(rekapData.penjualan)) }}</td>
                                    </tr>
                                    <!-- Profit -->
                                    <tr>
                                        <td>Profit</td>
                                        <td v-for="(value, index) in rekapData.profit" :key="index">
                                            {{ formatCurrency(value) }}
                                        </td>
                                        <td class="fw-bold">{{ formatCurrency(calculateRowTotal(rekapData.profit)) }}</td>
                                    </tr>
                                    <!-- Margin -->
                                    <tr>
                                        <td>Margin (%)</td>
                                        <td v-for="(value, index) in rekapData.margin" :key="index">
                                            {{ value }}%
                                        </td>
                                        <td class="fw-bold">
                                            {{ calculateMargin(
                                                calculateRowTotal(rekapData.penjualan),
                                                calculateRowTotal(rekapData.profit)
                                            ) }}%
                                        </td>
                                    </tr>
                                    <!-- Average Margin -->
                                    <tr class="table-info">
                                        <td colspan="13" class="text-end fw-bold">Average Margin (%)</td>
                                        <td class="fw-bold">{{ calculateAverageMargin() }}%</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <!-- Tabel Detail Per Outlet Summary -->
                <div class="card mb-4">
                    <div class="card-header bg-primary text-white">
                        <h5 class="mb-0 text-white">Ringkasan Per Outlet</h5>
                    </div>
                    <div class="card-body">
                        <div class="table-responsive">
                            <table class="table table-bordered table-striped">
                                <thead class="table-light">
                                    <tr>
                                        <th>Outlet</th>
                                        <th>Total Modal</th>
                                        <th>Total Penjualan</th>
                                        <th>Total Profit</th>
                                        <th>Margin (%)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="outlet in outletSummary" :key="outlet.outlet_id">
                                        <td>{{ outlet.outlet_name }}</td>
                                        <td>{{ formatCurrency(outlet.total_modal) }}</td>
                                        <td>{{ formatCurrency(outlet.total_penjualan) }}</td>
                                        <td>{{ formatCurrency(outlet.total_profit) }}</td>
                                        <td>{{ outlet.margin }}%</td>
                                    </tr>
                                    <tr class="fw-bold table-secondary">
                                        <td>TOTAL</td>
                                        <td>{{ formatCurrency(grandTotal.modal) }}</td>
                                        <td>{{ formatCurrency(grandTotal.penjualan) }}</td>
                                        <td>{{ formatCurrency(grandTotal.profit) }}</td>
                                        <td>{{ grandTotal.margin }}%</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <!-- Tabel Detail Per Outlet Per Bulan -->
                <div class="card">
                    <div class="card-header bg-info text-white">
                        <h5 class="mb-0 text-white">Detail Per Outlet Per Bulan</h5>
                    </div>
                    <div class="card-body">
                        <div class="table-responsive">
                            <table class="table table-bordered table-striped table-sm">
                                <thead class="table-light">
                                    <tr>
                                        <th rowspan="2" class="align-middle">Outlet</th>
                                        <th v-for="item in outlets[0]?.data || []" :key="item.periode" colspan="3" class="text-center">
                                            {{ item.periode }}
                                        </th>
                                        <th colspan="3" class="text-center">Total</th>
                                    </tr>
                                    <tr>
                                        <template v-for="item in outlets[0]?.data || []" :key="'sub-' + item.periode">
                                            <th class="text-end">Modal</th>
                                            <th class="text-end">Penjualan</th>
                                            <th class="text-end">Profit</th>
                                        </template>
                                        <th class="text-end bg-light">Modal</th>
                                        <th class="text-end bg-light">Penjualan</th>
                                        <th class="text-end bg-light">Profit</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="outlet in outlets" :key="outlet.outlet_id">
                                        <td class="fw-bold">{{ outlet.outlet_name }}</td>
                                        <template v-for="item in outlet.data" :key="'data-' + item.periode">
                                            <td class="text-end">{{ formatCurrencyShort(item.total_modal) }}</td>
                                            <td class="text-end">{{ formatCurrencyShort(item.total_penjualan) }}</td>
                                            <td class="text-end">{{ formatCurrencyShort(item.total_profit) }}</td>
                                        </template>
                                        <td class="text-end fw-bold bg-light">{{ formatCurrencyShort(calculateOutletTotal(outlet.data, 'total_modal')) }}</td>
                                        <td class="text-end fw-bold bg-light">{{ formatCurrencyShort(calculateOutletTotal(outlet.data, 'total_penjualan')) }}</td>
                                        <td class="text-end fw-bold bg-light">{{ formatCurrencyShort(calculateOutletTotal(outlet.data, 'total_profit')) }}</td>
                                    </tr>
                                    <tr class="fw-bold table-secondary">
                                        <td>TOTAL</td>
                                        <template v-for="(modal, index) in rekapData.modal" :key="'total-' + index">
                                            <td class="text-end">{{ formatCurrencyShort(modal) }}</td>
                                            <td class="text-end">{{ formatCurrencyShort(rekapData.penjualan[index]) }}</td>
                                            <td class="text-end">{{ formatCurrencyShort(rekapData.profit[index]) }}</td>
                                        </template>
                                        <td class="text-end bg-secondary text-white">{{ formatCurrencyShort(grandTotal.modal) }}</td>
                                        <td class="text-end bg-secondary text-white">{{ formatCurrencyShort(grandTotal.penjualan) }}</td>
                                        <td class="text-end bg-secondary text-white">{{ formatCurrencyShort(grandTotal.profit) }}</td>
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
const rekapData = ref({
    modal: Array(12).fill(0),
    penjualan: Array(12).fill(0),
    profit: Array(12).fill(0),
    margin: Array(12).fill('0.00')
});
const outletSummary = ref<any>([]);
const grandTotal = ref({
    modal: 0,
    penjualan: 0,
    profit: 0,
    margin: '0.00'
});

// Format currency
const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(value || 0);
};

// Format currency short (untuk tabel yang padat)
const formatCurrencyShort = (value: number) => {
    if (value >= 1000000) {
        return (value / 1000000).toFixed(1) + 'jt';
    } else if (value >= 1000) {
        return (value / 1000).toFixed(0) + 'rb';
    }
    return value.toString();
};

// Calculate outlet total
const calculateOutletTotal = (data: any[], field: string) => {
    return data.reduce((sum, item) => sum + (item[field] || 0), 0);
};

// Calculate margin percentage
const calculateMargin = (penjualan: number, profit: number) => {
    if (penjualan === 0) return '0.00';
    return ((profit / penjualan) * 100).toFixed(2);
};

// Calculate row total
const calculateRowTotal = (data: number[]) => {
    return data.reduce((sum, value) => sum + value, 0);
};

// Calculate average margin
const calculateAverageMargin = () => {
    const validMargins = rekapData.value.margin.filter((m: string) => parseFloat(m) > 0);
    if (validMargins.length === 0) return '0.00';
    
    const sum = validMargins.reduce((total: number, m: string) => total + parseFloat(m), 0);
    return (sum / validMargins.length).toFixed(2);
};

// Process rekap data
const processRekapData = () => {
    // Reset arrays
    rekapData.value = {
        modal: Array(12).fill(0),
        penjualan: Array(12).fill(0),
        profit: Array(12).fill(0),
        margin: Array(12).fill('0.00')
    };
    
    outletSummary.value = [];
    
    // Aggregate data from all outlets
    outlets.value.forEach((outlet: any) => {
        let outletModal = 0;
        let outletPenjualan = 0;
        let outletProfit = 0;
        
        outlet.data.forEach((item: any, index: number) => {
            if (index < 12) {
                rekapData.value.modal[index] += item.total_modal || 0;
                rekapData.value.penjualan[index] += item.total_penjualan || 0;
                rekapData.value.profit[index] += item.total_profit || 0;
                
                outletModal += item.total_modal || 0;
                outletPenjualan += item.total_penjualan || 0;
                outletProfit += item.total_profit || 0;
            }
        });
        
        // Calculate margin for each month
        rekapData.value.margin = rekapData.value.penjualan.map((penjualan, idx) => {
            return calculateMargin(penjualan, rekapData.value.profit[idx]);
        });
        
        // Add to outlet summary
        outletSummary.value.push({
            outlet_id: outlet.outlet_id,
            outlet_name: outlet.outlet_name,
            total_modal: outletModal,
            total_penjualan: outletPenjualan,
            total_profit: outletProfit,
            margin: calculateMargin(outletPenjualan, outletProfit)
        });
    });
    
    // Calculate grand total
    grandTotal.value = {
        modal: calculateRowTotal(rekapData.value.modal),
        penjualan: calculateRowTotal(rekapData.value.penjualan),
        profit: calculateRowTotal(rekapData.value.profit),
        margin: calculateMargin(
            calculateRowTotal(rekapData.value.penjualan),
            calculateRowTotal(rekapData.value.profit)
        )
    };
};

// Create rekap chart
const createRekapChart = () => {
    const canvas = document.getElementById('chart-rekap') as HTMLCanvasElement;
    if (!canvas) return;

    const data = {
        labels: labels,
        datasets: [
            {
                label: 'Modal',
                backgroundColor: '#0d6efd',
                borderColor: '#0d6efd',
                borderRadius: 4,
                borderWidth: 2,
                data: rekapData.value.modal,
            },
            {
                label: 'Penjualan',
                backgroundColor: '#198754',
                borderColor: '#198754',
                borderRadius: 4,
                borderWidth: 2,
                data: rekapData.value.penjualan,
            },
            {
                label: 'Profit',
                backgroundColor: '#fd7e14',
                borderColor: '#fd7e14',
                borderRadius: 4,
                borderWidth: 2,
                data: rekapData.value.profit,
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
                    text: 'Performance Semua Outlet'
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
        
        // Process rekap data
        processRekapData();

        // Wait for DOM update then create chart
        await nextTick();
        createRekapChart();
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

.table-sm td, .table-sm th {
    padding: 0.3rem;
    font-size: 0.85rem;
}

.text-end {
    text-align: right;
}
</style>