<template>
    <Parent>
        <div class="row">
            <div class="col-xxl-12 col-xl-12 d-flex">
                <div class="card flex-fill">
                    <div class="card-header">
                        <div class="d-inline-flex align-items-center">
                            <span class="title-icon bg-soft-info fs-16 me-2"><i class="ti ti-info-circle"></i></span>
                            <h5 class="card-title mb-0">Overall Information</h5>
                        </div>
                    </div>
                    <div class="card-body">
                        <div class="row g-3">
                            <div class="col-md-4">
                                <div class="info-item border bg-light p-3 text-center">
                                    <div class="mb-2 text-info fs-24">
                                        <i class="ti ti-cash"></i>
                                    </div>
                                    <p class="mb-1">
                                        1100 - Kas & Bank
                                    </p>
                                    <h5>
                                       Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(data[0]) }}
                                    </h5>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="info-item border bg-light p-3 text-center">
                                    <div class="mb-2 text-orange fs-24">
                                        <i class="ti ti-file-invoice"></i>
                                    </div>
                                    <p class="mb-1">
                                        1200 - Piutang Usaha
                                    </p>
                                    <h5>
                                        Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(data[1]) }}
                                    </h5>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="info-item border bg-light p-3 text-center">
                                    <div class="mb-2 text-teal fs-24">
                                        <i class="ti ti-file-invoice"></i>
                                    </div>
                                    <p class="mb-1">
                                        2101 - Hutang Usaha
                                    </p>
                                    <h5>
                                        Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(data[2]) }}
                                    </h5>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="card-footer pb-sm-0">
                        <div class="d-flex align-items-center justify-content-between flex-wrap gap-3">
                            <h5>
                                Informasi Saldo
                            </h5>
                        </div>
                        <div class="row justify-content-center mt-3">
                            <div class="col-md-4">
                                <canvas id="top-category" height="230" width="200"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </Parent>
</template>

<script setup lang="ts">
declare const Chart: any;
declare const document: any;
declare const $: any;
import { onMounted, ref } from 'vue';
import Parent from '../../Layout/Parent.vue';
import useAPI from '../../../composables/api';
import { sessionStore } from '../../../stores/session';

const { getResource } = useAPI();

const labels = ref<Array<string>>([]);
const data = ref<Array<any>>([]);

const session = sessionStore();


const loadChart = async () => {
    const response = await getResource('/outlet-balance?outlet_id=' + session.active_outlet?.id, true);
    if (response?.status === true) {
        labels.value = response.data.map((item: any) => item?.account?.code + ' - ' + item?.account?.name);
        data.value = response.data.map((item: any) => item?.nominal);
    }
    const ctx = document.getElementById("top-category").getContext("2d");
    new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: labels.value,
            datasets: [
                {
                    label: "Semi Donut",
                    data: data.value,
                    backgroundColor: ["#092C4C", "#E04F16", "#FE9F43"],
                    borderWidth: 5,
                    borderRadius: 10,
                    borderColor: "#fff",
                    hoverBorderWidth: 0,
                    cutout: "50%",
                },
            ],
        },
        options: {
            plugins: {
                legend: {
                    display: true,
                },
                tooltip: {
                    enabled: true,
                    callbacks: {
                        label: function (tooltipItem: any) {
                            const label = tooltipItem.label || "";
                            const value = tooltipItem.raw || 0;
                            return label + ": Rp." + new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(value);
                        },
                        title: function (tooltipItems: any) {
                            return "Total: Rp. " + new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(tooltipItems.reduce((sum: number, item: any) => sum + item.raw, 0));
                        },
                    },
                },
            },
        },
    });
}




onMounted(() => {
    loadChart();
});
</script>