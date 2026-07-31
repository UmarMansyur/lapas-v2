<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import ModalKaryawan from './ModalBlock.vue';
import usePagination from '../../../composables/pagination';
import DeleteButton from '../../../components/DeleteButton.vue';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import ModalFingerPrint from './ModalFingerPrint.vue';
const karyawan = ref<any>({});
const { data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['karyawan'], '/karyawan');

const setKaryawan = (item: any) => {
    karyawan.value = item;
}

const clearKaryawan = () => {
    karyawan.value = {
        nama: '',
        jenis_kelamin: '',
        tanggal_lahir: '',
        status: '',
        alamat: '',
        nip: '',
        id: ''
    };
}

</script>

<template>
    <Parent>
        <BreadCrumb title="Karyawan" subtitle="Manajemen Karyawan">
            <div class="page-btn gap-2 d-flex">
                <button type="button" data-bs-toggle="modal" data-bs-target="#modal-karyawan" class="btn btn-primary"
                    @click="clearKaryawan">
                    <i class="ti ti-circle-plus me-1"></i>
                    Tambah Karyawan
                </button>
                <ModalKaryawan :nama="karyawan.nama" :jenis_kelamin="karyawan.jenis_kelamin"
                    :tanggal_lahir="karyawan.tanggal_lahir" :status="karyawan.status" :alamat="karyawan.alamat"
                    :nip="karyawan.nip" :id="karyawan.id" @refresh-value="clearKaryawan"></ModalKaryawan>

            </div>
        </BreadCrumb>
        <ModalFingerPrint :id="Number(karyawan?.id)"></ModalFingerPrint>

        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'nama', label: 'Nama Karyawan', sort: 'nama' },
                { key: 'jenis_kelamin', label: 'Jenis Kelamin', sort: 'jenis_kelamin' },
                { key: 'tanggal_lahir', label: 'Tanggal Lahir', sort: 'tanggal_lahir' },
                { key: 'status', label: 'Status', sort: 'status' },
                { key: 'alamat', label: 'Alamat', sort: 'alamat' },
                { key: 'nip', label: 'NIP', sort: 'nip' },
                { key: 'action', label: 'Aksi', sort: '', className: 'text-center' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>{{ item.nama }}</td>
                <td>{{ item.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan' }}</td>
                <td>{{ item.tanggal_lahir }}</td>
                <td>{{ item.status }}</td>
                <td>{{ item.alamat }}</td>
                <td>{{ item.nip }}</td>
                <td class="text-center gap-2 d-flex justify-content-center">
                    <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                        data-bs-target="#modal-karyawan" @click="setKaryawan(item)">
                        <i class="ti ti-edit fs-16"></i>
                    </button>
                    <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                        data-bs-target="#fingerprint-modal" @click="setKaryawan(item)">
                        <i class="ti ti-fingerprint fs-16 text-dark"></i>
                    </button>
                    <DeleteButton :endpoint="`/karyawan/${item.id}`" queryKey="karyawan"></DeleteButton>
                </td>
            </tr>

        </DataTable>
    </Parent>
</template>

<style scoped lang="css"></style>