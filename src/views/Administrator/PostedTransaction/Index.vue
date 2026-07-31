<script setup lang="ts">
import { ref } from 'vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import DataTable from '../../../components/DataTable.vue';
import usePagination from '../../../composables/pagination';
import Parent from '../../Layout/Parent.vue';
import ModalPostedTransaction from './ModalPostedTransaction.vue';
import DeleteButton from '../../../components/DeleteButton.vue';
import useAPI from '../../../composables/api';

const { data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['posted-transaction'], '/posted-transaction');

const postedTransaction = ref<any>({});
const setPostedTransaction = (data: any) => {
    postedTransaction.value = data;
};

const clearPostedTransaction = () => {
    postedTransaction.value = {
        description: '',
        type: '',
        nominal: 0,
        id: ''
    };
};

const { baseURL } = useAPI();

const exportData = () => {
    const url = `${baseURL}/api/export-posted-transaction`;
    window.open(url, '_blank');
};
</script>

<template>
    <Parent>
        <BreadCrumb title="Post Transaksi" subtitle="Manajemen Post Transaksi">
            <div class="page-btn gap-2 d-flex">
                <button type="button" class="btn btn-primary" data-bs-toggle="modal"
                    data-bs-target="#posted-transaction" @click="clearPostedTransaction">
                    <i class="ti ti-circle-plus me-1"></i> Tambah Data Post Transaksi
                </button>
                <button class="btn btn-success d-flex align-items-center gap-1" @click="exportData">
                    <i class="ti ti-file-spreadsheet fs-16"></i> Export Data
                </button>
            </div>
        </BreadCrumb>
        <ModalPostedTransaction :data="postedTransaction" @refresh-value="setPostedTransaction({})" />
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                // { key: 'voucher_number', label: 'Voucher Number', sort: 'voucher_number' },
                // { key: 'username', label: 'Operator', sort: 'username' },
                { key: 'description', label: 'Deskripsi', sort: 'description' },
                { key: 'type', label: 'Tipe', sort: 'type' },
                { key: 'nominal', label: 'Nominal', sort: 'nominal' },
                // { key: 'remaining_balance', label: 'Sisa Penarikan', sort: 'remaining_balance' },
                // { key: 'balance', label: 'Saldo', sort: 'balance' },
                { key: 'action', label: 'Aksi', sort: '', className: 'text-center' }
            ]
                " :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <!-- <td>{{ item.voucher_number }}</td>
                <td>{{ item.username }}</td> -->
                <td>{{ item.description }}</td>
                <td>{{ item.type === 'debit' ? 'Debit' : 'Credit' }}</td>
                <td>Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item.nominal) }}
                </td>
                <td class="text-center d-flex gap-2 justify-content-center">
                    <RouterLink :to="`/post-transaction/${item.id}`" type="button" class="btn btn-white p-2" v-if="item.type === 'credit'">
                        <i class="ti ti-cash"></i>
                    </RouterLink>
                    <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                        data-bs-target="#posted-transaction" @click="setPostedTransaction(item)">
                        <i class="ti ti-pencil"></i>
                    </button>
                    <DeleteButton :endpoint="`/posted-transaction/${item.id}`" queryKey="posted-transaction"></DeleteButton>
                </td>
            </tr>
        </DataTable>
    </Parent>
</template>