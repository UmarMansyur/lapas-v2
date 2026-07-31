<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import DeleteButton from '../../../components/DeleteButton.vue';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import StoreMotivasi from './StoreMotivasi.vue';

const motivasi = ref<any>({});
const { data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['motivasi'], '/motivasi');

const setMotivasi = (item: any) => {
    motivasi.value = {
        quote: item.quote,
        id: item.id.toString()
    }
}

const clearMotivasi = () => {
    motivasi.value = {
        quote: '',
        id: ''
    }
}

</script>

<template>
    <Parent>
        <BreadCrumb title="Data Motivasi" subtitle="Manajemen Data Kata Motivasi">
            <div class="page-btn gap-2 d-flex">
                <button type="button" data-bs-toggle="modal" data-bs-target="#motivasi-modal" class="btn btn-primary" @click="clearMotivasi">
                    <i class="ti ti-circle-plus me-1"></i>Tambah Data Motivasi
                </button>
                <StoreMotivasi :quote="motivasi?.quote" :id="motivasi?.id" @refresh-value="clearMotivasi"></StoreMotivasi>
            </div>
        </BreadCrumb>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'quote', label: 'Kata Motivasi', sort: 'quote' },
                { key: 'action', label: 'Aksi', sort: '', className: 'text-center' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting" >
            <tr v-for="(item, index) in data" :key="index">
                <td>
                    {{ item.quote }}
                </td>
                <td class="text-center gap-2 d-flex justify-content-center">
                    <button type="button" class="btn btn-white p-2" data-bs-toggle="modal" data-bs-target="#motivasi-modal"
                        @click="setMotivasi(item)">
                        <i class="ti ti-edit fs-16"></i>
                    </button>
                    <DeleteButton :endpoint="`/motivasi/${item.id}`" queryKey="motivasi"></DeleteButton>
                </td>
            </tr>

        </DataTable>
    </Parent>
</template>

<style scoped lang="css"></style>
