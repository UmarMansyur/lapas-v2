<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import ModalReturn from './ModalReturn.vue';
import usePagination from '../../../composables/pagination';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import router from '../../../router';
import useAPI from '../../../composables/api';
const purchase = ref<any>({});
const endpoint = ref('/purchase-return');
const { baseURL } = useAPI();
const { data, refresh, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy, setFilter } = usePagination(['purchase-return'], endpoint.value);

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
        name: 'Store Purchase Return'
    });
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
    let url = `${baseURL}/api/export-purchase-return`;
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
        <BreadCrumb title="Retur Pembelian" subtitle="Manajemen Retur Pembelian">
            <div class="page-btn gap-2 d-flex">
                <RouterLink to="/purchase-return/store" class="btn btn-primary" @click="goToStore()">
                    <i class="ti ti-circle-plus me-1"></i>
                    Tambah Retur Pembelian
                </RouterLink>
                <button class="btn btn-success d-flex align-items-center gap-1" @click="exportData">
                    <i class="ti ti-file-spreadsheet fs-16"></i> Export Data
                </button>
                <ModalReturn :purchase="purchase"></ModalReturn>
            </div>
        </BreadCrumb>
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
                <td>{{ item.return_date }}</td>
                <td class="text-end">
                    {{ new Intl.NumberFormat('id-ID', {
                        style: 'decimal',
                        maximumFractionDigits: 0
                    }).format(item.quantity) }}
                </td>
                <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal',
                    maximumFractionDigits: 0
                }).format(item.nominal) }}</td>
                <td>{{ item.note }}</td>
                <td class="text-center d-flex gap-2 justify-content-center">
                    <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                        data-bs-target="#modal-purchase-return" @click="setProduct(item)">
                        <i class="ti ti-eye fs-16"></i>
                    </button>
                    <!-- button edit -->
                    <button type="button" class="btn btn-white p-2" @click="goToStore(item)">
                        <i class="ti ti-pencil fs-16"></i>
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
