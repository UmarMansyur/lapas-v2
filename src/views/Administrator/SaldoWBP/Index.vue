<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import DataTable from '../../../components/DataTable.vue';
import BadgeGender from '../../../components/BadgeGender.vue';
import { ref } from 'vue';
import useAPI from '../../../composables/api';
import { sessionStore } from '../../../stores/session';
import ModalDetailSaldo from './ModalDetailSaldo.vue';
import Penarikan from './Penarikan.vue';
import { useQuery } from '@tanstack/vue-query';


const prisoner = ref<any>({});
const { baseURL, getResource } = useAPI();
const { data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['balance-prisoner'], '/balance-prisoner');

const session = sessionStore();

// Fetch total balance
const { data: totalBalanceData } = useQuery({
    queryKey: ['balance-prisoner-total'],
    queryFn: async () => {
        const response = await getResource('/balance-prisoner/total', true);
        return response;
    },
});

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(value || 0);
};

const setPrisoner = (item: any) => {
    prisoner.value = item;
    session.clearFingerprint();
}

const selectedId = ref<number | string>(0);

const loadData = () => {
    selectedId.value = 0;
}

const exportData = () => {
    const url = `${baseURL}/api/balance-prisoner/export`;
    window.open(url, '_blank');
}

</script>

<template>
    <Parent>
        <BreadCrumb title="Data Peserta Napi" subtitle="Manajemen Data Peserta Napi">
            <button class="btn btn-success d-flex align-items-center gap-1" @click="exportData">
                <i class="ti ti-file-spreadsheet fs-16"></i> Export Data
            </button>
        </BreadCrumb>

        <!-- Total Balance Card -->
        <div class="row mb-3">
            <div class="col-xxl-12 col-xl-12 d-flex">
                <div class="card flex-fill">
                    <div class="card-header">
                        <div class="d-inline-flex align-items-center">
                            <span class="title-icon bg-soft-info fs-16 me-2"><i class="ti ti-info-circle"></i></span>
                            <h5 class="card-title mb-0">Informasi Saldo WBP</h5>
                        </div>
                    </div>
                    <div class="card-body">
                        <div class="row g-3">
                            <div class="col-md-6">
                                <div class="info-item border bg-light p-3 text-center rounded-3">
                                    <div class="mb-2 text-success fs-24">
                                        <i class="ti ti-wallet"></i>
                                    </div>
                                    <p class="mb-1 text-muted">Total Saldo Seluruh WBP</p>
                                    <h4 class="mb-0 text-success fw-bold">
                                        Rp. {{ formatCurrency(totalBalanceData?.data?.total_balance) }}
                                    </h4>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="info-item border bg-light p-3 text-center rounded-3">
                                    <div class="mb-2 text-primary fs-24">
                                        <i class="ti ti-users"></i>
                                    </div>
                                    <p class="mb-1 text-muted">Jumlah WBP Memiliki Saldo</p>
                                    <h4 class="mb-0 text-primary fw-bold">
                                        {{ totalBalanceData?.data?.total_prisoner || 0 }} Orang
                                    </h4>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

              <ModalDetailSaldo :endpoint="'/history-balance-prisoner/' + prisoner?.id" :userData="prisoner" />
              <Penarikan :prisoner-id="selectedId" @refresh-value="loadData" />

        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'name', label: 'Peserta Binaan', sort: 'name' },
                { key: 'registration_number', label: 'No. Registrasi', sort: 'registration_number' },
                { key: 'gender', label: 'Jenis Kelamin', sort: 'gender' },
                { key: 'birth_date', label: 'Tanggal Lahir', sort: 'birth_date' },
                { key: 'birth_place', label: 'Tempat Lahir', sort: 'birth_place' },
                { key: 'status', label: 'Status', sort: 'status' },
                { key: 'balance_prisoner', label: 'Saldo', sort: 'balance_prisoner' },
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
                    Rp. {{ item.balance_prisoner?.length > 0 ? new Intl.NumberFormat('id-ID', {
                        style: 'decimal',
                        currency: 'IDR'
                    }).format(item.balance_prisoner[0].nominal)
                     : '0' }}
                </td>
                <td>
                    <div class="text-center gap-2 d-flex justify-content-center align-items-center">
                        <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                            data-bs-target="#modal-riwayat" @click="setPrisoner(item)">
                            <i class="ti ti-history fs-16 text-dark"></i>
                        </button>
                        <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                            data-bs-target="#modal-withdraw-prisoner" @click="selectedId = item.id">
                            <i class="ti ti-wallet fs-16 text-dark"></i>
                        </button>
                    </div>
                </td>
            </tr>
        </DataTable>
    </Parent>
</template>