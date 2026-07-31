<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import DeleteButton from '../../../components/DeleteButton.vue';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import ModalOutlet from './ModalKantin.vue';
const outlet = ref<any>({});
const { data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy, meta } = usePagination(['outlet'], '/outlet?type=kantin');

const setOutlet = (item: any) => {
    if(item === undefined) {
        outlet.value = {
            id: null,
            block_id: 0,
            name: null,
            address: null
        }
        return
    }
    outlet.value = {
        id: item.id.toString(),
        block_id: item.block_id,
        name: item.name,
        address: item.address
    }
}


const clearOutlet = () => {
    outlet.value = {
        id: null,
        block_id: 0,
        name: null,
        address: null
    }
}

</script>

<template>
    <Parent>
        <BreadCrumb title="Data Kantin" subtitle="Manajemen Data Kantin">
            <div class="page-btn gap-2 d-flex">
                <button type="button" class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#outlet-modal"
                    @click="setOutlet(undefined)">
                    <i class="ti ti-circle-plus me-1"></i>
                    Tambah Data Kantin
                </button>
                <ModalOutlet :modal_id="'outlet-modal'" :title="'Tambah Data Kantin'" :modalClass="'modal-lg'"
                    :block_id="outlet.block_id" :name="outlet.name" :address="outlet.address" :id="outlet.id"
                    :blocks="meta.blocks" @refresh-value="clearOutlet"></ModalOutlet>
            </div>
        </BreadCrumb>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'block_id', label: 'Blok', sort: 'block_name' },
                { key: 'name', label: 'Nama Kantin', sort: 'name' },
                { key: 'address', label: 'Alamat Kantin', sort: 'address' },
                { key: 'action', label: 'Aksi', sort: '', className: 'text-center' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>
                    {{ item.block_name }}
                </td>
                <td>{{ item.name }}</td>
                <td>{{ item.address }}</td>
                <td class="text-center gap-2 d-flex justify-content-center">
                    <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                        data-bs-target="#outlet-modal" @click="setOutlet(item)">
                        <i class="ti ti-edit fs-16"></i>
                    </button>
                    <DeleteButton :endpoint="`/outlet/${item.id}`" queryKey="outlet"></DeleteButton>
                </td>
            </tr>

        </DataTable>
    </Parent>
</template>