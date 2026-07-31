<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import DataTable from '../../../components/DataTable.vue';
import useAPI from '../../../composables/api';
import { ref } from 'vue';
import ModalDetailPrisoner from './ModalDetailPrisoner.vue';
const topup = ref<any>({});
const endpoint = ref('/list-withdraw');
const { baseURL } = useAPI();
const { data, refresh, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy, setFilter } = usePagination(['list-topup'], endpoint.value);


const prisoner = ref<any>({});
const setDetail = (item: any) => {
  topup.value = item;
  prisoner.value = item.prisoner;
};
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







const exportData = () => {
  let url = `${baseURL}/api/export-withdraw`;
  if (dateRange.value && dateRange.value.length > 0) {
    const startDate = dateRange.value[0].toLocaleDateString('en-CA');
    const endDate = dateRange.value[1].toLocaleDateString('en-CA');
    url += `?start_date=${startDate}&end_date=${endDate}`;
  }
  window.open(url, '_blank');
};

</script>


<template>
  <Parent>
    <BreadCrumb title="Data Withdraw Saldo" subtitle="Manajemen Data Withdraw Saldo">
      <div class="page-btn gap-2 d-flex">
        <RouterLink to="/withdraw/add" class="btn btn-primary">
          <i class="ti ti-circle-plus me-1"></i>
          Withdraw
        </RouterLink>
        <button class="btn btn-success d-flex align-items-center gap-1" @click="exportData">
          <i class="ti ti-file-spreadsheet fs-16"></i> Export Data
        </button>
      </div>
    </BreadCrumb>
    <ModalDetailPrisoner :prisoner="prisoner"></ModalDetailPrisoner>
    <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
      :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
      :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
        { key: 'created_at', label: 'Tanggal TopUp', sort: 'created_at' },
        { key: 'name', label: 'Peserta Binaan', sort: 'prisoners.name' },
        { key: 'registration_number', label: 'No. Registrasi', sort: 'registration_number' },
        { key: 'nominal', label: 'Jumlah Penarikan', sort: 'nominal' },
        { key: 'biaya_admin', label: 'Biaya Admin', sort: 'biaya_admin' },
        { key: 'nominal', label: 'Total Penarikan', sort: 'nominal' },
        { key: 'nominal', label: 'Jumlah diterima', sort: 'nominal' },
        { key: 'action', label: 'Aksi', sort: '', className: 'text-center' }
      ]
        " :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">


      <tr v-for="(item, index) in data" :key="index">
        <td>
          {{ new Intl.DateTimeFormat('id-ID', {
            year: 'numeric', month: '2-digit', day: '2-digit', hour: 'numeric',
            minute: 'numeric'
          }).format(new Date(item.created_at)) }}
        </td>
        <td>
          <div class="d-flex gap-2 align-items-center">
            <div class="flex-shrink-0" style="width: 50px; height: 50px; overflow: hidden;">
              <img :src="baseURL + '/storage/' + item.prisoner.photo" alt="Foto" class="border p-2 rounded-3"
                v-if="item.prisoner.photo != null && item.prisoner.photo != ''"
                style="width: 50px; overflow: hidden;" />
              <div class="rounded-3 bg-light border d-flex justify-content-center align-items-center" v-else
                style="width: 50px; height: 50px; overflow: hidden;">
                <i class="ti ti-user fs-22 text-primary"></i>
              </div>
            </div>
            <div class="flex-grow-1">
              <p class="text-dark fs-14 fw-semibold mb-0" style="line-height: 17px;">
                {{ item.prisoner.name }}
              </p>
              <p class="text-muted fs-12 mb-0" style="line-height: 17px;">
                <i class="ti ti-id fs-12"></i>
                {{ item.prisoner.nik }}
              </p>
              <p class="text-muted fs-12" style="line-height: 1px;">
                <i class="ti ti-building fs-12 me-1"></i>
                {{ item.prisoner.block?.name }} / {{ item.prisoner.room_number }}
              </p>
            </div>
          </div>
        </td>
        <td>
          {{ item.prisoner.registration_number }}
        </td>


        <td>
          Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item.nominal_tarik) }}
        </td>
        <td>
          Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format((item.biaya_admin)) }}
        </td>
        <td>
          Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item.nominal_tarik + item.biaya_admin) }}
        </td>
        <td>
          Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item.nominal_tarik) }}
        </td>
        <td>
          <div class="d-flex gap-2 justify-content-center">
            <button type="button" class="btn btn-white p-2" data-bs-toggle="modal" data-bs-target="#detail-prisoner"
              @click="setDetail(item)">
              <i class="ti ti-eye fs-16 text-dark"></i>
            </button>
          </div>
        </td>
      </tr>
      <template #button>
        <div>
          <VueDatePicker v-model="dateRange" range :enable-time-picker="false" @update:model-value="filterDate"
            :auto-apply="true" placeholder="Pilih Rentang Tanggal" />
        </div>
      </template>
    </DataTable>
  </Parent>
</template>

