<script setup lang="ts">
import { ref } from 'vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import DataTable from '../../../components/DataTable.vue';
import useAPI from '../../../composables/api';
import usePagination from '../../../composables/pagination';
import Parent from '../../Layout/Parent.vue';
import ModalDetailPrisoner from './ModalDetailPrisoner.vue';
import toast from '../../../helpers/notify';

const { data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy, refresh, setFilter } = usePagination(['posted-transaction'], '/buku-bank');
const { baseURL } = useAPI();

const prisoner = ref<any>({});

const setDetail = (item: any) => {
    prisoner.value = item?.withdraw_prisoner[0]?.prisoner;
};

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
    const url = new URL(`${baseURL}/api/buku-bank-export`);
    url.search = params.toString();
    window.open(url.toString(), '_blank');
};

const endpoint = ref('/buku-bank');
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

const tampilFoto = (item: any) => {
    window.open(`${baseURL}/storage/${item?.prisoner_photo}`, '_blank');
};

</script>

<template>
    <Parent>
        <BreadCrumb title="Buku Bank" subtitle="Buku Bank">
            <div class="page-btn">
                <!-- tombol export -->
                <button type="button" class="btn btn-success" @click="exportData">
                    <i class="ti ti-file-export me-1"></i>
                    Export Data
                </button>
            </div>
        </BreadCrumb>
        <ModalDetailPrisoner :prisoner="prisoner"></ModalDetailPrisoner>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'voucher_number', label: 'Voucher Number', sort: 'voucher_number' },
                { key: 'created_at', label: 'Tanggal', sort: 'created_at' },
                { key: 'username', label: 'Operator', sort: 'username' },
                { key: 'Penarik', label: 'Penarik', sort: 'prisoner_name' },
                { key: 'description', label: 'Deskripsi', sort: 'description' },
                { key: 'type', label: 'Tipe', sort: 'type' },
                { key: 'voucher_number', label: 'Total Penarikan', sort: 'total_withdraw' },
                { key: 'biaya_admin', label: 'Biaya Admin', sort: 'total_admin' },
                { key: 'nominal', label: 'Jumlah yang diterima', sort: 'total_diterima' },
                { key: 'action', label: 'Aksi', sort: '', className: 'text-center' }
            ]
                " :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index" @click="tampilFoto(item)" style="cursor: pointer;">
                <td>{{ item.voucher_number }}</td>
                <td>{{ new Intl.DateTimeFormat('id-ID', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit'
                }).format(new Date(item.created_at)) }}</td>

                <td>{{ item.username }}</td>
                <td>
                    <div class="d-flex align-items-center gap-2">
                        <div class="d-flex align-items-center justify-content-center rounded-circle overflow-hidden"
                            style="width: 40px; height: 40px; background-color: #f0f0f0;">
                            <img :src="`${baseURL}/storage/${item?.prisoner_photo}`" alt="Prisoner Image"
                                style="width: 100%; height: 100%; object-fit: cover;" />

                        </div>
                        <span>{{ item.prisoner_name }}</span>

                    </div>
                </td>
                <td>{{ item.description }}</td>
                <td>{{ item.type === 'debit' ? 'Debit' : 'Credit' }}</td>
                <td>Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                }).format(item.total_withdraw) }}
                </td>
                <td>Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                }).format(item.total_admin) }}
                </td>
                <td>Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                }).format(item.total_diterima) }}
                </td>
                <td>
                    <div class="d-flex gap-2 justify-content-center">
                        <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                            data-bs-target="#detail-prisoner" @click="setDetail(item)">
                            <i class="ti ti-eye fs-16 text-dark"></i>
                        </button>
                    </div>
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