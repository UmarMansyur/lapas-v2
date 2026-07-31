<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import DeleteButton from '../../../components/DeleteButton.vue';
import DataTable from '../../../components/DataTable.vue';
import BadgeGender from '../../../components/BadgeGender.vue';
import ModalFingerPrint from './ModalFingerPrint.vue';
import { ref } from 'vue';
import useAPI from '../../../composables/api';
import router from '../../../router';
import { sessionStore } from '../../../stores/session';
import ModalDetailPrisoner from './ModalDetailPrisoner.vue';


const prisoner = ref<any>({});
const { baseURL } = useAPI();
const { data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['prisoner'], '/prisoner');

const session = sessionStore();



const setPrisoner = (item: any) => {
    prisoner.value = item;
    session.clearFingerprint();
}

const goToStore = (item: any) => {
    sessionStorage.setItem('prisoner', JSON.stringify(item));
    router.push({
        name: 'Store Prisoner'
    });
}

const toCreate = () => {
    sessionStorage.removeItem('prisoner');
    router.push({
        name: 'Store Prisoner'
    });
}


</script>

<template>
    <Parent>
        <BreadCrumb title="Data Peserta Napi" subtitle="Manajemen Data Peserta Napi">
            <div class="page-btn gap-2 d-flex">
                <button type="button" class="btn btn-primary" @click="toCreate()">
                    <i class="ti ti-circle-plus me-1"></i>
                    Tambah Data Peserta Napi
                </button>
                <!-- butkan -->
            </div>
        </BreadCrumb>
        <ModalFingerPrint :id="Number(prisoner?.id)"></ModalFingerPrint>
        <ModalDetailPrisoner :prisoner="prisoner"></ModalDetailPrisoner>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'name', label: 'Peserta Binaan', sort: 'name' },
                { key: 'registration_number', label: 'No. Registrasi', sort: 'registration_number' },
                { key: 'gender', label: 'Jenis Kelamin', sort: 'gender' },
                { key: 'birth_date', label: 'Tanggal Lahir', sort: 'birth_date' },
                { key: 'birth_place', label: 'Tempat Lahir', sort: 'birth_place' },
                { key: 'status', label: 'Status', sort: 'status' },
                { key: 'fingerprint_status', label: 'Status Sidik Jari', sort: '' },
                { key: 'action', label: 'Aksi', sort: '', className: 'text-center' }
            ]
                " :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>
                    <div class="d-flex gap-2 align-items-center">
                        <div class="flex-shrink-0" style="width: 50px; height: 50px; overflow: hidden;">
                            <img :src="baseURL + '/storage/' + item.photo" alt="Foto" class="border p-2 rounded-3" v-if="item.photo != null && item.photo != ''" style="width: 50px; overflow: hidden;" />
                            <div class="rounded-3 bg-light border d-flex justify-content-center align-items-center" v-else style="width: 50px; height: 50px; overflow: hidden;">
                                <i class="ti ti-user fs-22 text-primary"></i>
                            </div>
                        </div>
                        <div class="flex-grow-1">
                            <p class="text-dark fs-14 fw-semibold mb-0" style="line-height: 17px;">
                                {{ item.name }}
                            </p>
                            <p class="text-muted fs-12 mb-0" style="line-height: 17px;">
                                <i class="ti ti-id fs-12"></i>
                                {{ item.nik }}
                            </p>
                            <p class="text-muted fs-12" style="line-height: 1px;">
                                <i class="ti ti-building fs-12 me-1"></i>
                                {{ item.block?.name }} / {{ item.room_number }}
                            </p>
                        </div>
                    </div>
                </td>
                <td>
                    {{ item.registration_number }}
                </td>
                <td>
                    <BadgeGender :gender="item.gender"/>
                </td>
                <td>
                    {{  new Date(item.birth_date).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit'
                    }) }}
                </td>
                <td>{{ item.birth_place }}</td>
                <!-- <td>{{ item.address }}</td> -->
                <td>
                    <span v-if="item.status == 'Aktif'" class="badge badge-soft-success border-0 shadow-none text-success">Aktif</span>
                    <span v-else-if="item.status == 'Tidak Aktif'" class="badge badge-soft-danger border-0 shadow-none text-danger">Tidak Aktif</span>
                    <span v-else class="badge badge-soft-warning border-0 shadow-none text-warning">Tidak Diketahui</span>
                </td>
                <td>
                    <!-- jika belum ada isinya maka katakan belum validasi -->
                    <span v-if="item?.prisoner_fingerprints?.length < 4">Belum Validasi</span>
                    <span v-else-if="item?.prisoner_fingerprints?.length == 4">Valid</span>
                </td>
                <td>
                    <div class="text-center gap-2 d-flex justify-content-center align-items-center">
                        <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                            data-bs-target="#detail-prisoner" @click="setPrisoner(item)">
                            <i class="ti ti-eye fs-16 text-dark"></i>
                        </button>
                        <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                            data-bs-target="#fingerprint-modal" @click="setPrisoner(item)">
                            <i class="ti ti-fingerprint fs-16 text-dark"></i>
                        </button>
                        <button type="button" class="btn btn-white p-2" @click="goToStore(item)">
                            <i class="ti ti-edit fs-16 text-dark"></i>
                        </button>
                        <DeleteButton :endpoint="`/prisoner/${item.id}`" queryKey="prisoner"></DeleteButton>
                    </div>
                </td>
            </tr>
        </DataTable>
    </Parent>
</template>