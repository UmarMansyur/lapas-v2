<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import ModalDetail from './ModalDetail.vue';
import useAPI from '../../../composables/api';
import { sessionStore } from '../../../stores/session';
import ModalAuthSupervisor from '../../../components/ModalAuthSupervisor.vue';
import toast from '../../../helpers/notify';
import DeleteButton from '../../../components/DeleteButton.vue';
const sales = ref<any>();
const session = sessionStore();
const endpoint = ref('/sales');
const { data, refresh, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy, setFilter } = usePagination(['sales'], endpoint.value);

const setProduct = (item: any) => {
    sales.value = item;
}
const { baseURL, patchResource } = useAPI();

const selectedId = ref<string | null>(null);

const setVerify = (id: string) => {
    selectedId.value = id;
}

const handleVerify = async (karyawan: any) => {
    if (!selectedId.value) return;
    const res = await patchResource(`/sales/${selectedId.value}/verify`, { karyawan_id: karyawan.id }, true);
    if (res?.status) {
        toast.success('Transaksi berhasil diverifikasi');
        refresh();
    }
    selectedId.value = null;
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
    let url = `${baseURL}/api/export-sales`;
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
        <BreadCrumb title="Data Pemindahan Barang" subtitle="Manajemen Data Pemindahan Barang ke Warung/Outlet">
            <div class="page-btn gap-2 d-flex" v-if="session.active_role?.name !== 'Supervisor'">
                <RouterLink to="/sales/store" type="button" class="btn btn-primary">
                    <i class="ti ti-circle-plus me-1"></i>
                    Tambah Data Pemindahan Barang 
                </RouterLink>
                <button class="btn btn-success d-flex align-items-center gap-1" @click="exportData">
                    <i class="ti ti-file-spreadsheet fs-16"></i> Export Data
                </button>
            </div>
        </BreadCrumb>
        <ModalAuthSupervisor @authorized="handleVerify" />
        <ModalDetail :invoice="sales?.invoice_number" :sales="sales"></ModalDetail>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'warehouse_sales.created_at', label: 'Tanggal Pembelian', sort: 'warehouse_sales.created_at' },
                { key: 'invoice_number', label: 'No. Invoice', sort: 'invoice_number' },
                { key: 'user', label: 'Penanggung Jawab', sort: 'user.username' },
                { key: 'outlet_id', label: 'Outlet', sort: 'outlet.name' },
                { key: 'total', label: 'Total', sort: 'total', className: 'justify-content-end' },
                { key: 'status', label: 'Status', sort: 'status', className: 'text-center' },
                { key: 'verifikator', label: 'Verifikator', sort: '' },
                { key: 'action', label: 'Aksi', sort: '', className: 'text-center' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>
                    {{ new Date(item?.created_at).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'long',
                        day: '2-digit',
                    }) }}
                </td>
                <td>{{ item?.invoice_number }}</td>
                <td>{{ item.user?.username }}</td>
                <td>{{ item?.outlet?.name }}</td>
                <td class="text-end">
                    Rp. {{ item?.total?.toLocaleString('id-ID', {
                        style: 'decimal',
                        currency: 'IDR',
                    }) }}
                </td>

                <td class="text-center">
                    <span class="badge" :class="item.status === 'verified' ? 'bg-success' : 'bg-warning text-white'">
                        {{ item.status === 'verified' ? 'Verified' : 'Draft' }}
                    </span>
                </td>
                <td>
                    <span v-if="item.karyawan">{{ item.karyawan?.nama }}</span>
                    <span v-else class="text-muted fst-italic">—</span>
                </td>

                <td class="text-center gap-2 d-flex justify-content-center">
                    <button type="button" class="btn btn-success p-2" data-bs-toggle="modal"
                        data-bs-target="#modal-auth-supervisor" @click="setVerify(item.id)" v-if="item.status != 'verified'">
                        <i class="ti ti-fingerprint fs-16"></i>
                    </button>
                    <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                        data-bs-target="#modal-view-detail" @click="setProduct(item)">
                        <i class="ti ti-eye fs-16"></i>
                    </button>
                    <a :href="`${baseURL}/api/sales-export/${item?.invoice_number}`" class="btn btn-white p-2" >
                        <i class="ti ti-printer fs-16"></i>
                    </a>
                    <DeleteButton :endpoint="`/sales/${item.id}`" queryKey="sales" v-if="item.status === 'pending'"></DeleteButton>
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