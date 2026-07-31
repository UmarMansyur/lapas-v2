<script setup lang="ts">
import Parent from '../Layout/Parent.vue';
import BreadCrumb from '../../components/BreadCrumb.vue';
import ModalListBankCode from './ModalListBankCode.vue';
import ModalBank from './ModalBank.vue';
import usePagination from '../../composables/pagination';
import DeleteButton from '../../components/DeleteButton.vue';
import { ref } from 'vue';
import DataTable from '../../components/DataTable.vue';
const bank = ref<any>({});
const { data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['bank'], '/bank');

const setBank = (item: any) => {
    bank.value = {
        code: item.code,
        bank_name: item.bank_name,
        rekening: item.rekening,
        rekening_name: item.rekening_name,
        id: item.id.toString()
    }
}

const clearBank = () => {
    bank.value = {
        code: '',
        bank_name: '',
        rekening: '',
        rekening_name: '',
        id: ''
    }
}

</script>

<template>
    <Parent>
        <BreadCrumb title="Data Bank" subtitle="Manajemen Data Bank">
            <div class="page-btn gap-2 d-flex">
                <button type="button" data-bs-toggle="modal" data-bs-target="#bank-modal" class="btn btn-primary" @click="clearBank"><i
                        class="ti ti-circle-plus me-1"></i>Tambah Data
                    Bank</button>
                <ModalBank :bank_code="bank?.code" :bank_name="bank?.bank_name" :rekening="bank?.rekening"
                    :rekening_name="bank?.rekening_name" :id="bank?.id" @refresh-value="clearBank"></ModalBank>
                <ModalListBankCode></ModalListBankCode>
            </div>
        </BreadCrumb>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'code', label: 'Kode Bank', sort: 'code' },
                { key: 'bank_name', label: 'Nama Bank', sort: 'bank_name' },
                { key: 'rekening', label: 'Nomor Rekening', sort: 'rekening' },
                { key: 'rekening_name', label: 'Nama Pemilik Rekening', sort: 'rekening_name' },
                { key: 'action', label: 'Aksi', sort: '', className: 'text-center' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting" >
            <tr v-for="(item, index) in data" :key="index">
                <td>
                    {{ item.code }}
                </td>
                <td>{{ item.bank_name }}</td>
                <td>{{ item.rekening }}</td>
                <td>{{ item.rekening_name }}</td>
                <td class="text-center gap-2 d-flex justify-content-center">
                    <button type="button" class="btn btn-white p-2" data-bs-toggle="modal" data-bs-target="#bank-modal"
                        @click="setBank(item)">
                        <i class="ti ti-edit fs-16"></i>
                    </button>
                    <DeleteButton :endpoint="`/bank/${item.id}`" queryKey="bank"></DeleteButton>
                </td>
            </tr>

        </DataTable>
    </Parent>
</template>

<style scoped lang="css"></style>