<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import { sessionStore } from '../../../stores/session';
import ModalReturn from './ModalReturn.vue';
const sale = ref<any>({});
const session = sessionStore();
const { data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['sale-return'], '/outlet-sale-return?outlet_id=' + session.active_outlet?.id);

const setProduct = (item: any) => {
    sale.value = item;
}




</script>

<template>
    <Parent>
        <BreadCrumb title="Retur Penjualan" subtitle="Manajemen Retur Penjualan">
            <div class="page-btn gap-2 d-flex">
                <RouterLink to="/outlet/sales-return/store" type="button" class="btn btn-primary">
                    <i class="ti ti-circle-plus me-1"></i>
                    Tambah Retur Penjualan
                </RouterLink>
                <ModalReturn :data="sale"></ModalReturn>
            </div>
        </BreadCrumb>
        <ModalReturn :sale="sale" :modal_id="'modal-view-detail'" title="Detail Retur Penjualan" modalClass="modal-lg"></ModalReturn>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'return_date', label: 'Tanggal Retur', sort: 'created_at' },
                { key: 'invoice_return', label: 'No. Retur', sort: 'invoice_return' },
                { key: 'nominal', label: 'Nominal', sort: 'nominal', className: 'justify-content-end' },
                { key: 'note', label: 'Keterangan', sort: '' },
                { key: 'action', label: 'Aksi', sort: '', className: 'text-center' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>
                    {{ new Date(item.created_at).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'long',
                        day: '2-digit'
                    }) }}
                </td>
                <td>{{ item.invoice_return }}</td>
                <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal',
                    maximumFractionDigits: 0
                }).format(item.nominal) }}</td>
                <td>{{ item.notes ? item.notes : '-' }}</td>
                <td class="text-center d-flex gap-2 justify-content-center">
                    <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                        data-bs-target="#modal-view-detail" @click="setProduct(item)">
                        <i class="ti ti-eye fs-16"></i>
                    </button>
                     
                </td>
            </tr>

        </DataTable>
    </Parent>
</template>
