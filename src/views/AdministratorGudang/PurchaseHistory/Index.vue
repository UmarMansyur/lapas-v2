<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import ModalNotes from './ModalDetail.vue';
import useAPI from '../../../composables/api';
import { sessionStore } from '../../../stores/session';
import ModalAuthSupervisor from '../../../components/ModalAuthSupervisor.vue';
import toast from '../../../helpers/notify';
const purchase = ref<any>();
const endpoint = ref('/purchase');
const { data, refresh, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy, setFilter } = usePagination(['purchase'], endpoint.value);
const { baseURL, patchResource } = useAPI();

const setProduct = (item: any) => {
    purchase.value = item;
}

const selectedId = ref<string | null>(null);

const setVerify = (id: string) => {
    selectedId.value = id;
}

const handleVerify = async (karyawan: any) => {
    if (!selectedId.value) return;
    const res = await patchResource(`/purchase/${selectedId.value}/verify`, { karyawan_id: karyawan.id }, true);
    if (res?.status) {
        toast.success('Transaksi berhasil diverifikasi');
        refresh();
    }
    selectedId.value = null;
}

const cetak = (id: string) => {
    window.open(`${baseURL}/api/print-pembelian/${id}`, '_blank');
}

const session = sessionStore();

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
                <RouterLink to="/purchase" type="button" class="btn btn-primary" v-if="session.active_role?.name !== 'Supervisor'">
                    <i class="ti ti-circle-plus me-1"></i>
                    Tambah Data Pembelian
                </RouterLink>
                <button class="btn btn-success d-flex align-items-center gap-1" @click="exportData">
                    <i class="ti ti-file-spreadsheet fs-16"></i> Export Data
                </button>
            </div>
        </BreadCrumb>
        <ModalAuthSupervisor @authorized="handleVerify" />
        <ModalNotes :invoice="purchase?.invoice_number" :purchase="purchase"></ModalNotes>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'purchase_date', label: 'Tanggal Pembelian', sort: 'purchase_date' },
                { key: 'invoice_number', label: 'No. Invoice', sort: 'invoice_number' },
                { key: 'user', label: 'Penanggung Jawab', sort: 'username' },
                { key: 'supplier', label: 'Supplier', sort: 'supplier.company_name' },
                { key: 'supplier', label: 'Nama Kontak', sort: 'supplier.company_name' },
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
                <td>{{ item?.supplier?.name }}</td>

                <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                }).format(item.grand_total) }}</td>
                <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                }).format(item.remaining_amount) }}</td>

                <td class="text-center">
                    <span class="badge" :class="item.verification_status === 'draft' ? 'bg-success' : 'bg-warning text-dark'">
                        {{ item.verification_status === 'draft' ? 'Draft' : 'Verified' }}
                    </span>
                </td>
                <td>
                    <span v-if="item.karyawan">{{ item.karyawan?.nama }}</span>
                    <span v-else class="text-muted fst-italic">—</span>
                </td>

                <td class="text-center gap-2 d-flex justify-content-center">
                    <button type="button" class="btn btn-success p-2" data-bs-toggle="modal"
                        data-bs-target="#modal-auth-supervisor" @click="setVerify(item.id)" v-if="item.verification_status === 'draft'">
                        <i class="ti ti-fingerprint fs-16"></i>
                    </button>
                    <!-- total di detail dan remaning amount harus sama maka boleh edit -->
                    <RouterLink :to="`/purchase-edit/${item.invoice_number}`" type="button" class="btn btn-white p-2" v-if="item.remaining_amount > 0 || item.grand_total === item.remaining_amount">
                        <i class="ti ti-pencil fs-16"></i>
                    </RouterLink>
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