<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import DataTable from '../../../components/DataTable.vue';
import { sessionStore } from '../../../stores/session';
const session = sessionStore();
const { meta, data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['transaction'], '/outlet-kas-finger-history?outlet_id=' + session.active_outlet?.id);

</script>

<template>
    <Parent>
        <BreadCrumb title="Data Kas Fingerprint" subtitle="Riwayat Data Kas Fingerprint"></BreadCrumb>
        <div class="row">
            <div class="col-xl-4 col-sm-6 col-12 d-flex">
                <div class="card bg-primary sale-widget flex-fill">
                    <div class="card-body d-flex align-items-center">
                        <span class="sale-icon bg-white text-primary">
                            <i class="ti ti-cash fs-24"></i>
                        </span>
                        <div class="ms-2">
                            <p class="text-white mb-1">Saldo Kas Penjualan</p>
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
                            <p class="text-white mb-1">Total Pengeluaran</p>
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
                            <p class="text-white mb-1">Total Pemasukan</p>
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
                { key: 'created_at', label: 'Tanggal', sort: 'created_at' },
                { key: 'type', label: 'Pemasukan', sort: '' },
                { key: 'type', label: 'Pengeluaran', sort: '' },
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

        </DataTable>
    </Parent>
</template>

<style scoped lang="css"></style>