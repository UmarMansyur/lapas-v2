<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import DataTable from '../../../components/DataTable.vue';
import { ref } from 'vue';
import useAPI from '../../../composables/api';
import toast from '../../../helpers/notify';
const { meta, refresh, setFilter, data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['transaction'], '/balance-history-kas');

const dateRange = ref<any>([]);
const endpoint = ref<string>('');

const filterDate = () => {
    if (dateRange.value === null || dateRange.value.length === 0) {
        refresh();
        return;
    }
    const startDate = dateRange.value[0].toLocaleDateString('en-CA');
    const endDate = dateRange.value[1].toLocaleDateString('en-CA');
    endpoint.value = `start_date=${startDate}&end_date=${endDate}`;
    setFilter(endpoint.value);
};

const { baseURL } = useAPI();

const exportData = () => {
    if (!dateRange.value || dateRange.value.length === 0) {
        toast.error('Silahkan pilih rentang tanggal terlebih dahulu!');
        return;
    }
    const startDate = dateRange.value[0].toLocaleDateString('en-CA');
    const endDate = dateRange.value[1].toLocaleDateString('en-CA');
    const params = new URLSearchParams({
        start_date: startDate,
        end_date: endDate,
        account_id: '1'
    });
    const url = new URL(`${baseURL}/api/akun-export`);
    url.search = params.toString();
    window.open(url.toString(), '_blank');
};

const cetak = () => {
    if (!dateRange.value || dateRange.value.length === 0) {
        toast.error('Silahkan pilih rentang tanggal terlebih dahulu!');
        return;
    }
    const startDate = dateRange.value[0].toLocaleDateString('en-CA');
    const endDate = dateRange.value[1].toLocaleDateString('en-CA');
    const params = new URLSearchParams({
        start_date: startDate,
        end_date: endDate,
        account_id: '1'
    });
    const url = new URL(`${baseURL}/api/print-riwayat-kas`);
    url.search = params.toString();
    window.open(url.toString(), '_blank');
};

</script>

<template>
    <Parent>
        <BreadCrumb title="Data Kas & Bank" subtitle="Riwayat Data Kas & Bank"></BreadCrumb>
        <div class="row">
            <div class="col-xl-4 col-sm-6 col-12 d-flex">
                <div class="card bg-primary sale-widget flex-fill">
                    <div class="card-body d-flex align-items-center">
                        <span class="sale-icon bg-white text-primary">
                            <i class="ti ti-cash fs-24"></i>
                        </span>
                        <div class="ms-2">
                            <p class="text-white mb-1">Saldo Kas</p>
                            <div class="d-inline-flex align-items-center flex-wrap gap-2">
                                <h4 class="text-white" v-if="!isLoading">
                                    {{ new Intl.NumberFormat('id-ID', {
                                        style: 'currency',
                                        currency: 'IDR',
                                        minimumFractionDigits: 0,
                                        maximumFractionDigits: 0
                                    }).format(meta.saldo) }}
                                </h4>
                               <!-- buatkan skeleton -->
                               <div class="skeleton skeleton-text" style="height: 10px !important; width: 100px !important;" v-else></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-xl-4 col-sm-6 col-12 d-flex">
                <div class="card bg-info sale-widget flex-fill">
                    <div class="card-body d-flex align-items-center">
                        <span class="sale-icon bg-white text-info">
                            <svg  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-cash-banknote-minus"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" /><path d="M12 18h-7a2 2 0 0 1 -2 -2v-8a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v7" /><path d="M18 12h.01" /><path d="M6 12h.01" /><path d="M16 19h6" /></svg>
                        </span>
                        <div class="ms-2">
                            <p class="text-white mb-1">Total Kas Masuk</p>
                            <div class="d-inline-flex align-items-center flex-wrap gap-2">
                                <h4 class="text-white" v-if="!isLoading">
                                    {{ new Intl.NumberFormat('id-ID', {
                                        style: 'currency',
                                        currency: 'IDR',
                                        minimumFractionDigits: 0,
                                        maximumFractionDigits: 0
                                    }).format(meta.kredit) }}
                                </h4>
                                <!-- buatkan skeleton -->
                                <div class="skeleton skeleton-text" style="height: 10px !important; width: 100px !important;" v-else></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-xl-4 col-sm-6 col-12 d-flex">
                <div class="card bg-danger sale-widget flex-fill">
                    <div class="card-body d-flex align-items-center">
                        <span class="sale-icon bg-white text-danger">
                            <svg  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-cash-banknote-plus"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" /><path d="M12.25 18h-7.25a2 2 0 0 1 -2 -2v-8a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v4.5" /><path d="M18 12h.01" /><path d="M6 12h.01" /><path d="M16 19h6" /><path d="M19 16v6" /></svg>
                        </span>
                        <div class="ms-2">
                            <p class="text-white mb-1">Total Kas Keluar</p>
                            <div class="d-inline-flex align-items-center flex-wrap gap-2">
                                <h4 class="text-white" v-if="!isLoading">
                                    {{ new Intl.NumberFormat('id-ID', {
                                        style: 'currency',
                                        currency: 'IDR',
                                        minimumFractionDigits: 0,
                                        maximumFractionDigits: 0
                                    }).format(meta.debit) }}
                                </h4>
                                <!-- buatkan skeleton -->
                                <div class="skeleton skeleton-text" style="height: 10px !important; width: 100px !important;" v-else></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'id', label: 'Tanggal', sort: 'id' },
                { key: 'type', label: 'Kas Masuk', sort: '' },
                { key: 'type', label: 'Kas Keluar', sort: '' },
                { key: 'type', label: 'Saldo', sort: '' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>
                    <div>
                        <p class="mb-0">{{ item.description }}</p>
                        <span class="text-muted fs-12">
                            {{ new Date(item.created_at).toLocaleDateString('id-ID', {
                                year: 'numeric',
                                month: 'long',
                                day: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit'
                            }) }}
                        </span>
                    </div>
                </td>
                <td>
                    <!-- tampilkan nominal jika type == 'credit' -->
                    <span v-if="item.type == 'credit'">
                        {{ new Intl.NumberFormat('id-ID', {
                            style: 'currency',
                            currency: 'IDR',
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 0
                        }).format(item.nominal) }}
                    </span>
                    <span v-else>-</span>
                </td>
                <td>
                    <span v-if="item.type == 'debit'">
                        {{ new Intl.NumberFormat('id-ID', {
                            style: 'currency',
                            currency: 'IDR',
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 0
                        }).format(item.nominal) }}
                    </span>
                    <span v-else>-</span>
                </td>
                <td>
                    {{ new Intl.NumberFormat('id-ID', {
                        style: 'currency',
                        currency: 'IDR',
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0
                    }).format(item.saldo) }}
                </td>
            </tr>
            <template #button>
                <div>
                    <VueDatePicker v-model="dateRange" range :enable-time-picker="false"
                        @update:model-value="filterDate" :auto-apply="true" placeholder="Pilih Rentang Tanggal" />
                </div>
                <div>
                    <button class="btn btn-success" @click="exportData">
                        <i class="ti ti-file-export fs-16"></i> Export Data
                    </button>
                </div>
                <div>
                    <button class="btn btn-warning" @click="cetak">
                        <i class="ti ti-printer fs-16"></i> Cetak
                    </button>
                </div>
            </template>
        </DataTable>
    </Parent>
</template>