<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import ModalReturn from './ModalReturn.vue';
import usePagination from '../../../composables/pagination';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import router from '../../../router';
import { sessionStore } from '../../../stores/session';

const purchase = ref<any>({});
const session = sessionStore();
const { data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['purchase-return'], '/outlet-purchase-return?outlet_id=' + session.active_outlet?.id);

const setProduct = (item: any) => {
    purchase.value = item;
}

async function setItem(item: any) {
    if(item) {
        purchase.value = item;
    }
    sessionStorage.setItem('purchase_return', JSON.stringify(purchase.value));
}

const goToStore = async (item?: any) => {
    if(item) {
        await setItem(item);
    } else {
        sessionStorage.removeItem('purchase_return');
        purchase.value = {};
    }
    router.push({
        name: 'Outlet Store Purchase Return'
    });
}

</script>

<template>
    <Parent>
        <BreadCrumb title="Retur Pembelian" subtitle="Manajemen Retur Pembelian">
            <div class="page-btn gap-2 d-flex">
                <RouterLink to="/outlet/purchase-return/store" class="btn btn-primary" @click="goToStore()">
                    <i class="ti ti-circle-plus me-1"></i>
                    Tambah Retur Pembelian
                </RouterLink>
                <ModalReturn :purchase="purchase"></ModalReturn>
            </div>
        </BreadCrumb>
        <div class="alert alert-info">
            <strong>Catatan:</strong> Jika anda melakukan retur pembelian, maka anda harus membuat nota kredit di transaksi khusus. Jika tidak, maka anda tidak akan bisa melakukan retur pembelian.
        </div>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'invoice_return', label: 'No. Retur', sort: 'invoice_return' },
                { key: 'return_date', label: 'Tanggal Retur', sort: 'created_at' },
                { key: 'quantity', label: 'Jumlah', sort: 'quantity', className: 'justify-content-end' },
                { key: 'nominal', label: 'Nominal', sort: 'nominal', className: 'justify-content-end' },
                { key: 'note', label: 'Keterangan', sort: '' },
                { key: 'action', label: 'Aksi', sort: '', className: 'text-center' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>{{ item.invoice_return }}</td>
                <td>
                    {{ new Date(item.created_at).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'long',
                        day: '2-digit',
                    }) }}
                </td>
                <td class="text-end">
                    {{ new Intl.NumberFormat('id-ID', {
                        style: 'decimal',
                        maximumFractionDigits: 0
                    }).format(item.quantity) }}
                </td>
                <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal',
                    maximumFractionDigits: 0
                }).format(item.total) }}</td>
                <td>{{ item.notes ? item.notes : 'Tidak ada catatan' }}</td>
                <td class="text-center d-flex gap-2 justify-content-center">
                    <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                        data-bs-target="#modal-purchase-return" @click="setProduct(item)">
                        <i class="ti ti-eye fs-16"></i>
                    </button>
                </td>
            </tr>

        </DataTable>
    </Parent>
</template>
