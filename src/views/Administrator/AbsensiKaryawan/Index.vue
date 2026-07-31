<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import ModalKaryawan from './ModalBlock.vue';
import usePagination from '../../../composables/pagination';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import ModalFingerPrint from './ModalFingerPrint.vue';
import toast from '../../../helpers/notify';
import useAPI from '../../../composables/api';
const karyawan = ref<any>({});
const { data, refresh, setFilter, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['kehadiran-karyawan'], '/kehadiran-karyawan');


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

const dateRange = ref<any>([]);
const filterDate = () => {
    if (dateRange.value === null || dateRange.value.length === 0) {
        refresh();
        return;
    }
    const startDate = dateRange.value[0].toLocaleDateString('en-CA');
    const endDate = dateRange.value[1].toLocaleDateString('en-CA');
    const endpoint = `start_date=${startDate}&end_date=${endDate}`;
    setFilter(endpoint);
};

const { baseURL } = useAPI();

const exportData = () => {
    if (!dateRange.value || dateRange.value.length === 0) {
        // alert('Silahkan pilih rentang tanggal terlebih dahulu!');
        toast.error('Silahkan pilih rentang tanggal terlebih dahulu!');
        return;
    }
    const startDate = dateRange.value[0].toLocaleDateString('en-CA');
    const endDate = dateRange.value[1].toLocaleDateString('en-CA');
    const params = new URLSearchParams({
        start_date: startDate,
        end_date: endDate
    });
    const url = new URL(`${baseURL}/api/kehadiran/export`);
    url.search = params.toString();
    window.open(url.toString(), '_blank');
};


</script>

<template>
    <Parent>
        <BreadCrumb title="Karyawan" subtitle="Manajemen Karyawan">
            <div class="page-btn gap-2 d-flex">
                <RouterLink to="/karyawan/presence/add" class="btn btn-primary">
                    <i class="ti ti-circle-plus me-1"></i>
                    Tambah Kehadiran
                </RouterLink>
                <button type="button" class="btn btn-success" @click="exportData">
                    <i class="ti ti-file-export me-1"></i>
                    Export Kehadiran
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
                { key: 'tanggal', label: 'Tanggal', sort: 'tanggal' },
                { key: 'nama', label: 'Nama Karyawan', sort: 'nama' },
                { key: 'jenis_kelamin', label: 'Jenis Kelamin', sort: 'jenis_kelamin' },
                { key: 'jam_masuk', label: 'Jam Masuk', sort: 'jam_masuk' },
                { key: 'jam_keluar', label: 'Jam Keluar', sort: 'jam_keluar' },
                // { key: 'action', label: 'Aksi', sort: '', className: 'text-center' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>
                    {{ item.tanggal }}
                </td>
                <td>{{ item.karyawan.nama }}</td>
                <td>{{ item?.karyawan?.jenis_kelamin == 'L' ? 'Laki-laki' : 'Perempuan' }}</td>
                <td>{{ item.jam_masuk }}</td>
                <td>{{ item.jam_keluar }}</td>
               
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