<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import ModalDetail from './ModalDetail.vue';
import useAPI from '../../../composables/api';
import ModalPurchase from './ModalPurchase.vue';
const sales = ref<any>();
const endpoint = ref('/pembelian-kantin');
const { data, refresh, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy, setFilter } = usePagination(['pembelian-kantin'], endpoint.value);

const setProduct = (item: any) => {
    sales.value = item;
}
const { baseURL } = useAPI();

const dateRange = ref<any>([]);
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

const exportData = () => {
    let url = `${baseURL}/api/export-pembelian-kantin`;
    if (dateRange.value && dateRange.value.length > 0) {
        const startDate = dateRange.value[0].toLocaleDateString('en-CA');
        const endDate = dateRange.value[1].toLocaleDateString('en-CA');
        url += `?start_date=${startDate}&end_date=${endDate}`;
    }
    window.open(url, '_blank');
};

</script>

<template>
    <Parent>
        <BreadCrumb title="Pembelian Kantin" subtitle="Manajemen Pembelian Kantin ke Warung/Outlet">
            <div class="page-btn gap-2 d-flex">
                <button class="btn btn-success d-flex align-items-center gap-1" @click="exportData">
                    <i class="ti ti-file-spreadsheet fs-16"></i> Export Data
                </button>
            </div>
        </BreadCrumb>
        <ModalDetail :invoice="sales?.invoice_number" :sales="sales"></ModalDetail>
        <ModalPurchase :invoice="sales?.invoice_number" :purchase="sales"></ModalPurchase>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'created_at', label: 'Tanggal Pembelian', sort: 'created_at' },
                { key: 'invoice_number', label: 'No. Invoice', sort: 'invoice_number' },
                { key: 'user.username', label: 'Penanggung Jawab', sort: 'username' },
                { key: 'invoice_number', label: 'Supplier', sort: 'Supplier' },
                { key: 'total_pembelian', label: 'Total Pembelian', sort: 'total_pembelian', className: 'justify-content-end' },
                { key: 'total_retur', label: 'Total Retur', sort: 'total_retur', className: 'justify-content-end' },
                { key: 'sisa_pembayaran', label: 'Sisa Pembayaran', sort: 'sisa_pembayaran', className: 'justify-content-end' },
                { key: 'action', label: 'Aksi', sort: '', className: 'text-center' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>
                    {{ new Date(item.created_at).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'long',
                        day: '2-digit',
                    }) }}
                </td>
                <td>{{ item.invoice_number }}</td>
                <td>{{ item.user?.username || item.user?.name }}</td>
                <td>
                    {{ item.supplier || '-' }}
                </td>
                <td class="text-end">
                    Rp. {{ new Intl.NumberFormat('id-ID', {
                        style: 'decimal',
                        currency: 'IDR',
                        maximumFractionDigits: 0,
                    }).format(item.total_pembelian) }}
                </td>
                <td class="text-end">
                    Rp. {{ new Intl.NumberFormat('id-ID', {
                        style: 'decimal',
                        currency: 'IDR',
                        maximumFractionDigits: 0,
                    }).format(item.total_retur) }}
                </td>
                <td class="text-end">
                    Rp. {{ new Intl.NumberFormat('id-ID', {
                        style: 'decimal',
                        currency: 'IDR',
                        maximumFractionDigits: 0,
                    }).format(item.sisa_pembayaran) }}
                </td>
                <td class="text-center gap-2 d-flex justify-content-center">
                    <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                        data-bs-target="#modal-view-detail" @click="setProduct(item)">
                        <i class="ti ti-eye fs-16"></i>
                    </button>
                    <button type="button" class="btn btn-white p-2" @click="setProduct(item)"
                        data-bs-toggle="modal" data-bs-target="#modal-purchase" v-if="item.sisa_pembayaran > 0">
                        <i class="ti ti-cash fs-16"></i>
                    </button>
                    <a :href="`${baseURL}/api/cetak-pembayaran-kantin/${item.invoice_number}`"
                        class="btn btn-white p-2" target="_blank">
                        <i class="ti ti-printer fs-16"></i>
                    </a>
                </td>
            </tr>
            <template #button>
                <div>
                    <VueDatePicker v-model="dateRange" range :enable-time-picker="false"
                        @update:model-value="filterDate" :auto-apply="true" placeholder="Pilih Rentang Tanggal" />
                </div>
            </template>
        </DataTable>

    </Parent>
</template>

<style scoped lang="css"></style>