<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import { onMounted, ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import ModalDetail from './ModalDetail.vue';
import useAPI from '../../../composables/api';
const sales = ref<any>();
const { data, refresh, setSearch, search, setPage, setFilter, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['sales'], '/outlet-sale?outlet_id=all');

const setProduct = (item: any) => {
    sales.value = item;
}

const dateRange = ref<any>([]);
const endpoint = ref<string>('');
const endpoint2 = ref<string>('');
const filterDate = () => {
    if (dateRange.value === null || dateRange.value.length === 0) {
        refresh();
        endpoint.value = '';
        setFilter('');
        return;
    }
    const startDate = dateRange.value[0].toLocaleDateString('en-CA');
    const endDate = dateRange.value[1].toLocaleDateString('en-CA');
    endpoint.value = `start_date=${startDate}&end_date=${endDate}`;
    setFilter(endpoint.value);
};

const filterOutlet = () => {
    endpoint2.value = outlet.value;
    if(endpoint2.value === null) {
        setFilter('');
        refresh();
        return;
    }
    if(endpoint.value === null) {
        setFilter(`outlet_id=${outlet.value}`);
    } else {
        setFilter(`outlet_id=${outlet.value}&${endpoint.value}`);
    }
};


const outlet = ref<any>('');
const outlets = ref<any>([]);
const { getResource } = useAPI();
const getOutlet = async() => {
    const response = await getResource('/outlet?type=all', true);
    outlets.value = response.data.data;
}

onMounted(async () => {
    await getOutlet();
});

const { baseURL } = useAPI();

const exportData = () => {
    if (!dateRange.value || dateRange.value.length === 0) {
        alert('Silahkan pilih rentang tanggal terlebih dahulu!');
        return;
    }
    const startDate = dateRange.value[0].toLocaleDateString('en-CA');
    const endDate = dateRange.value[1].toLocaleDateString('en-CA');
    const params = new URLSearchParams({
        start_date: startDate,
        end_date: endDate,
        outlet_id: outlet.value
    });
    const url = new URL(`${baseURL}/api/outlet-sale-export`);
    url.search = params.toString();
    window.open(url.toString(), '_blank');
};



</script>

<template>
    <Parent>
        <BreadCrumb title="Data Penjualan" subtitle="Manajemen Data Penjualan"></BreadCrumb>
        <ModalDetail :invoice="sales?.invoice_number" :sales="sales"></ModalDetail>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'sales_date', label: 'Tanggal', sort: 'created_at' },
                { key: 'invoice', label: 'No. Invoice', sort: 'invoice' },
                { key: 'user', label: 'Kasir', sort: 'username' },
                { key: 'item', label: 'Item', sort: '' },
                { key: 'outlet_id', label: 'Total', sort: 'outlet.name', className: 'justify-content-end' },
                { key: 'action', label: 'Aksi', sort: '', className: 'text-center' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index" class="fs-12">
                <td>
                    {{ new Date(item?.created_at).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'long',
                        day: '2-digit',
                    }) }}
                </td>
                <td>{{ item?.invoice }}</td>
                <td>{{ item.user?.username }}</td>
                <td>
                    <div class="d-flex flex-column fs-12">
                        <span v-for="(product, index) in item?.details" :key="index">
                            {{ product?.product?.name }} : {{ product.quantity }} x {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(product?.price)
                    }}
                        </span>
                    </div>
                </td>
                <td class="text-end">
                    Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item?.nominal)
                    }}
                </td>

                <td class="text-center gap-2 d-flex justify-content-center">
                    <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                        data-bs-target="#modal-view-detail" @click="setProduct(item)">
                        <i class="ti ti-eye fs-16"></i>
                    </button>

                </td>
            </tr>
            <template #button>
                <div class="d-flex gap-2">
                    <VueDatePicker v-model="dateRange" range :enable-time-picker="false"
                        @update:model-value="filterDate" :auto-apply="true" placeholder="Pilih Rentang Tanggal" />
                    <select class="form-select" data-placeholder="Pilih Outlet"
                        @change="filterOutlet" v-model="outlet">
                        <option value="">Pilih Outlet</option>
                        <option v-for="(outlet, index) in outlets" :key="index" :value="outlet.id">
                            {{ outlet.name }}
                        </option>
                    </select>
                    <button type="button" class="btn btn-success" @click="exportData">
                        Export
                    </button>
                </div>
            </template>
        </DataTable>
    </Parent>
</template>

<style scoped lang="css"></style>