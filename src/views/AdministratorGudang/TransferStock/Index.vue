<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import ModalTransfer from './ModalTransfer.vue';
import usePagination from '../../../composables/pagination';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import useAPI from '../../../composables/api';
import ModalAuthSupervisor from '../../../components/ModalAuthSupervisor.vue';
import toast from '../../../helpers/notify';
const transferStock = ref<any>({});
const endpoint = ref('/transfer-stock');
const { baseURL, patchResource } = useAPI();
const { data, refresh, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy, setFilter } = usePagination(['transfer-stock'], endpoint.value);

const clearProductCategory = () => {
    transferStock.value = {
        name: '',
        id: ''
    }
}

const dateRange = ref<any>([]);
const statusFilter = ref('');

const selectedId = ref<string | null>(null);

const setVerify = (id: string) => {
    selectedId.value = id;
}

const handleVerify = async (karyawan: any) => {
    if (!selectedId.value) return;
    const res = await patchResource(`/transfer-stock/${selectedId.value}/verify`, { karyawan_id: karyawan.id }, true);
    if (res?.status) {
        toast.success('Transaksi berhasil diverifikasi');
        refresh();
    }
    selectedId.value = null;
}

const applyFilters = () => {
    let filters: string[] = [];

    if (dateRange.value && dateRange.value.length > 0) {
        const startDate = dateRange.value[0].toLocaleDateString('en-CA');
        const endDate = dateRange.value[1].toLocaleDateString('en-CA');
        filters.push(`start_date=${startDate}`);
        filters.push(`end_date=${endDate}`);
    }

    if (statusFilter.value) {
        filters.push(`status=${statusFilter.value}`);
    }

    if (filters.length > 0) {
        setFilter(filters.join('&'));
    } else {
        refresh();
    }
};

const filterDate = () => {
    if (dateRange.value === null || dateRange.value.length === 0) {
        refresh();
        return;
    }
    applyFilters();
};

const filterStatus = () => {
    applyFilters();
};

const exportData = () => {
    let url = `${baseURL}/api/export-transfer-stock`;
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
        <BreadCrumb title="Transfer Stok" subtitle="Manajemen Transfer Stok">
            <div class="page-btn gap-2 d-flex">
                <button type="button" data-bs-toggle="modal" data-bs-target="#modal-category" class="btn btn-primary"
                    @click="clearProductCategory">
                    <i class="ti ti-circle-plus me-1"></i>
                    Tambah Transfer Stok
                </button>
                <button class="btn btn-success d-flex align-items-center gap-1" @click="exportData">
                    <i class="ti ti-file-spreadsheet fs-16"></i> Export Data
                </button>
                <ModalTransfer></ModalTransfer>
            </div>
        </BreadCrumb>
        <ModalAuthSupervisor @authorized="handleVerify" />
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'created_at', label: 'Tanggal Transfer', sort: 'created_at' },
                { key: 'username', label: 'Nama Operator', sort: 'username' },
                { key: 'product_name', label: 'Nama Produk', sort: 'product_name' },
                { key: 'quantity', label: 'Jumlah Transfer', sort: 'quantity', className: 'justify-content-center' },
                { key: 'outlet_name', label: 'Cabang Tujuan', sort: 'outlet_name' },
                { key: 'karyawan_name', label: 'Verifikator' },
                { key: 'status', label: 'Status' },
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
                <td>{{ item.username }}</td>
                <td>{{ item.product_name }}</td>
                <td class="text-center">
                    
                    {{ new Intl.NumberFormat('id-ID', {
                        style: 'decimal',
                        currency: 'IDR'
                    }).format(item.quantity) }}
                </td>
                <td>{{ item.outlet_name }}</td>
                <td>{{ item.karyawan_name || '-' }}</td>
                <td>
                    <span class="badge" :class="item.status === 'verified' ? 'bg-success' : 'bg-warning text-dark'">
                        {{ item.status === 'verified' ? 'Terverifikasi' : 'Draft' }}
                    </span>
                </td>
                <td class="text-center gap-2 d-flex justify-content-center">
                    <button type="button" class="btn btn-success p-2" data-bs-toggle="modal"
                        data-bs-target="#modal-auth-supervisor" @click="setVerify(item.id)" v-if="item.status === 'pending'">
                        <i class="ti ti-fingerprint fs-16"></i>
                    </button>
                </td>
            </tr>
            <template #button>
                <div class="d-flex gap-2 align-items-center">
                    <select class="form-select form-select-sm" style="width: 160px;" v-model="statusFilter" @change="filterStatus">
                        <option value="">Semua Status</option>
                        <option value="pending">Draft</option>
                        <option value="verified">Terverifikasi</option>
                    </select>
                    <VueDatePicker v-model="dateRange" range :enable-time-picker="false"
                        @update:model-value="filterDate" :auto-apply="true" placeholder="Pilih Rentang Tanggal" />
                </div>
            </template>
        </DataTable>
    </Parent>
</template>

<style scoped lang="css"></style>