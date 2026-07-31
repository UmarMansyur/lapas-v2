<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import ModalNotes from './ModalDetail.vue';
import ModalPurchase from './ModalPurchase.vue';
import useAPI from '../../../composables/api';
const purchase = ref<any>();
const endpoint = ref('/purchase');
const { meta, data, refresh, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy, setFilter } = usePagination(['purchase'], endpoint.value);

const setProduct = (item: any) => {
    purchase.value = item;
}

const { baseURL } = useAPI();

const cetak = (id: string) => {
    window.open(`${baseURL}/api/print-pembayaran-pembelian/${id}`, '_blank');
}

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
    let url = `${baseURL}/api/export-purchase`;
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
        <BreadCrumb title="Data Pembelian" subtitle="Manajemen Data Pembelian">
            <div class="page-btn gap-2 d-flex">
                <button class="btn btn-success d-flex align-items-center gap-1" @click="exportData">
                    <i class="ti ti-file-spreadsheet fs-16"></i> Export Data
                </button>
            </div>
        </BreadCrumb>
        <ModalNotes :invoice="purchase?.invoice_number" :purchase="purchase"></ModalNotes>
        <ModalPurchase :invoice="purchase?.invoice_number" :purchase="purchase" :kas="meta?.kas"></ModalPurchase>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'purchase_date', label: 'Tanggal Pembelian', sort: 'purchase_date' },
                { key: 'invoice_number', label: 'No. Invoice', sort: 'invoice_number' },
                { key: 'user', label: 'Penanggung Jawab', sort: 'user.username' },
                { key: 'supplier', label: 'Supplier', sort: 'supplier.company_name' },
                { key: 'grand_total', label: 'Total', sort: 'grand_total', className: 'justify-content-end' },
                { key: 'remaining_amount', label: 'Sisa Pembayaran', sort: 'remaining_amount', className: 'justify-content-end' },
                { key: 'verification_status', label: 'Status', sort: 'verification_status', className: 'text-center' },
                { key: 'verifikator', label: 'Verifikator', sort: '' },
                // { key: 'maturity_date', label: 'Jatuh Tempo', sort: '' },
                { key: 'action', label: 'Aksi', sort: '', className: 'text-center' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>
                    {{ new Date(item?.purchase_date).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'long',
                        day: '2-digit',
                    }) }}
                </td>
                <td>{{ item?.invoice_number }}</td>
                <td>{{ item.user?.username }}</td>
                <td>{{ item?.supplier?.company_name }}</td>

                <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                }).format(item.grand_total) }}</td>
                <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                }).format(item.remaining_amount) }}</td>

                <td class="text-center">
                    <span class="badge" :class="item.verification_status === 'verified' ? 'bg-success' : 'bg-warning text-dark'">
                        {{ item.verification_status === 'verified' ? 'Terverifikasi' : 'Draft' }}
                    </span>
                </td>
                <td>
                    <span v-if="item.karyawan">{{ item.karyawan?.nama }}</span>
                    <span v-else class="text-muted fst-italic">—</span>
                </td>
                <!-- <td>
                    <span v-if="item?.maturity_date === null && item.payment_method === 'cash'"
                        class="badge bg-info">Tidak ada Jatuh Tempo</span>
                    <span v-else-if="item?.maturity_date === null && item.payment_method === 'loan'"
                        class="badge bg-danger">Belum Jatuh Tempo</span>
                    <span v-else-if="item?.maturity_date !== null">
                        {{
                            new Date(item.maturity_date).toLocaleDateString('id-ID', {
                                year: 'numeric',
                                month: 'long',
                                day: '2-digit',
                            })
                        }}
                    </span>

                </td> -->

                <td class="text-center gap-2 d-flex justify-content-center">
                    <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                        data-bs-target="#modal-purchase" @click="setProduct(item)" v-if="item.remaining_amount > 0">
                        <i class="ti ti-cash fs-16"></i>
                    </button>
                    <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                        data-bs-target="#modal-view-detail" @click="setProduct(item)">
                        <i class="ti ti-eye fs-16"></i>
                    </button>
                    <button type="button" class="btn btn-white p-2" @click="cetak(item.id)">
                        <i class="ti ti-printer fs-16"></i>
                    </button>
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