<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import ModalSpecialTransaction from './ModalSpecialTransaction.vue';
import usePagination from '../../../composables/pagination';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import useAPI from '../../../composables/api';
const transaction = ref<any>({});
const { data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['transaction'], '/special-transaction');



const clearSpecialTransaction = () => {
    transaction.value = {
        id: '',
        account_id: '',
        user_id: '',
        type: '',
        notes: ''
    }
}

const { baseURL } = useAPI();

const exportData = () => {
    const url = `${baseURL}/api/export-special-transaction`;
    window.open(url, '_blank');
};

</script>

<template>
    <Parent>
        <BreadCrumb title="Transaksi Khusus" subtitle="Manajemen Transaksi Khusus">
            <div class="page-btn gap-2 d-flex">
                <button type="button" data-bs-toggle="modal" data-bs-target="#modal-transaction" class="btn btn-primary" @click="clearSpecialTransaction">
                    <i class="ti ti-circle-plus me-1"></i>
                    Tambah Transaksi Khusus
                </button>
                <button class="btn btn-success d-flex align-items-center gap-1" @click="exportData">
                    <i class="ti ti-file-spreadsheet fs-16"></i> Export Data
                </button>
                <ModalSpecialTransaction @refresh-value="clearSpecialTransaction"></ModalSpecialTransaction>

            </div>
        </BreadCrumb>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'created_at', label: 'Tanggal', sort: 'created_at' },
                { key: 'username', label: 'Pengguna', sort: 'username' },
                { key: 'account_name', label: 'Saldo Akun', sort: 'account_name' },
                { key: 'type', label: 'Tipe', sort: 'type' },
                { key: 'nominal', label: 'Nominal Transaksi', sort: 'nominal', className: 'justify-content-end' },
                { key: 'notes', label: 'Catatan', sort: 'notes', className: 'justify-content-end' }
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>
                    {{ new Date(item.created_at).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'long',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit'
                    }) }}
                </td>
                <td>{{ item.username }}</td>
                <td>{{ item.account_code }} - {{ item.account_name }}</td>
                <td>
                   <span v-if="item.type == 'debit'" class="badge bg-soft-success px-1 px-2">Debit</span>
                   <span v-else-if="item.type == 'credit'" class="badge bg-soft-info px-1 px-2">Kredit</span>
                </td>
                <td class="text-end">
                    {{  new Intl.NumberFormat('id-ID', {
                        style: 'currency',
                        currency: 'IDR',
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0
                    }).format(item.nominal) }}
                </td>
                <td class="text-end">{{ item.notes }}</td>
            </tr>

        </DataTable>
    </Parent>
</template>

<style scoped lang="css"></style>