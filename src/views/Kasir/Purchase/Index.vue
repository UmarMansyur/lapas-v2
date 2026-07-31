<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import ModalNotes from './ModalDetail.vue';
import { sessionStore } from '../../../stores/session';
const purchase = ref<any>();
const session = sessionStore();
const { data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['purchase'], '/outlet-purchase?outlet_id=' + session.active_outlet?.id);

const setProduct = (item: any) => {
    purchase.value = item;
}
</script>

<template>
    <Parent>
        <BreadCrumb title="Data Pembelian" subtitle="Manajemen Data Pembelian">
            <div class="page-btn gap-2 d-flex">
                <RouterLink to="/outlet/purchase/store" type="button" class="btn btn-primary">
                    <i class="ti ti-circle-plus me-1"></i>
                    Tambah Data Pembelian
                </RouterLink>
            </div>
        </BreadCrumb>
        <ModalNotes :invoice="purchase?.invoice_number" :purchase="purchase"></ModalNotes>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'purchase_date', label: 'Tanggal Pembelian', sort: 'purchase_date' },
                { key: 'invoice_number', label: 'No. Invoice', sort: 'invoice_number' },
                { key: 'user', label: 'Penanggung Jawab', sort: 'username' },
                { key: 'supplier', label: 'Supplier', sort: 'supplier_name' },
                { key: 'grand_total', label: 'Total', sort: 'grand_total', className: 'justify-content-end' },
                { key: 'verification_status', label: 'Status', sort: 'verification_status', className: 'text-center' },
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
                <td>{{ item?.supplier_name }}</td>

                <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                }).format(item.total) }}</td>

                <td class="text-center">
                    <span class="badge" :class="item.verification_status === 'verified' ? 'bg-success' : 'bg-warning text-dark'">
                        {{ item.verification_status === 'verified' ? 'Terverifikasi' : 'Draft' }}
                    </span>
                </td>

                <td class="text-center gap-2 d-flex justify-content-center">
                    <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                        data-bs-target="#modal-view-detail" @click="setProduct(item)">
                        <i class="ti ti-eye fs-16"></i>
                    </button>
                </td>
            </tr>

        </DataTable>
    </Parent>
</template>

<style scoped lang="css"></style>