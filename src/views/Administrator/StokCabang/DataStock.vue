<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import { onMounted, ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import ModalStockAlert from './ModalStockAlert.vue';
import useAPI from '../../../composables/api';
import { sessionStore } from '../../../stores/session';
const stock = ref<any>({
    id: 0,
    category_id: 0,
    name: '',
    barcode: '',
    unit_id: 0,
    price: 0,
    sale_price: 0,
});
const { meta, data, refresh, setSearch, search, setPage, setFilter, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['outlet-stock'], '/outlet-stock');

const session = sessionStore();


const clearProduct = () => {
    stock.value = {
        id: 0,
        category_id: 0,
        name: '',
        barcode: '',
        unit_id: 0,
        price: 0,
        sale_price: 0,
        stock_alert: 0,
    }
}

const setProduct = (item: any) => {
    stock.value = {
        id: item.inventory_id,
        category_id: item.category_id,
        name: item.name,
        barcode: item.barcode,
        unit_id: item.unit_id,
        price: item.price,
        sale_price: item.sale_price,
        stock_alert: item.stock,
    }
}

const { baseURL } = useAPI();
const exportStock = () => {
    const url = '/api/export-outlet-stock/' + outlet.value;
    window.open(`${baseURL}${url}`, '_blank');
}

const endpoint = ref<string>('');
const endpoint2 = ref<string>('');

const filterOutlet = () => {
    endpoint2.value = outlet.value;
    if (endpoint2.value === null) {
        setFilter('');
        refresh();
        return;
    }
    if (endpoint.value === null) {
        setFilter(`outlet_id=${outlet.value}`);
    } else {
        setFilter(`outlet_id=${outlet.value}&${endpoint.value}`);
    }
};


const outlet = ref<any>('');
const outlets = ref<any>([]);
const { getResource } = useAPI();
const getOutlet = async () => {
    const response = await getResource('/outlet?type=all', true);
    outlets.value = response.data.data;
}

onMounted(async () => {
    await getOutlet();
});

</script>

<template>
    <Parent>
        <BreadCrumb title="Stok Cabang" subtitle="Manajemen Stok Cabang">
            <div class="page-btn gap-2 d-flex">
                <button type="button" @click="exportStock" class="btn btn-success">
                    <i class="ti ti-file-type-xls"></i>
                    Export Data Stok
                </button>
            </div>
        </BreadCrumb>
        <div class="row">
            <div class="col-xl-12 col-sm-12 col-12 d-flex">
                <div class="card bg-secondary sale-widget flex-fill">
                    <div class="card-body d-flex align-items-center">
                        <span class="sale-icon bg-white text-secondary">
                            <i class="ti ti-repeat fs-24"></i>
                        </span>
                        <div class="ms-2">
                            <p class="text-white mb-1">Total Aset Warung</p>
                            <div class="d-inline-flex align-items-center flex-wrap gap-2">
                                <h4 class="text-white">Rp. {{ new Intl.NumberFormat('id-ID', {
                            style: 'decimal', currency: 'IDR'
                            }).format(meta?.hutang) }}</h4>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <ModalStockAlert :id="stock?.id?.toString()" :stock_alert="stock?.stock_alert?.toString()"
            :modal_id="'modal-stock-alert'" @refresh-value="clearProduct"></ModalStockAlert>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'outlet_name', label: 'Cabang/Kantin', sort: 'outlet_name' },
                { key: 'barcode', label: 'Barcode', sort: 'barcode' },
                { key: 'name', label: 'Nama Produk', sort: 'name' },
                { key: 'category', label: 'Kategori Produk', sort: 'category_name' },
                { key: 'unit', label: 'Satuan', sort: 'unit_name' },
                { key: 'price', label: 'Harga Beli', sort: 'price' },
                { key: 'sale_price', label: 'Harga Jual', sort: 'sale_price' },
                { key: 'stock', label: 'Stok Fisik', sort: 'stock' },
                { key: 'stock_system', label: 'Stok Sistem', sort: 'stock_system' },
                { key: 'action', label: 'Aksi', sort: '', className: 'text-center' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>{{ item.outlet_name }}</td>
                <td>{{ item.barcode }}</td>
                <td>{{ item.name }}</td>
                <td>{{ item.category_name }}</td>
                <td>{{ item.unit_name }}</td>
                <td>Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item.price) }}
                </td>
                <td>Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item.sale_price)
                    }}</td>
                <td>
                    {{ item.stock }}
                </td>
                <td>
                    {{ item.stock_system }}
                </td>
                <td class="text-center gap-2 d-flex justify-content-center" v-if="session.user?.username === 'Super Administrator'">
                    <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                        data-bs-target="#modal-stock-alert" @click="setProduct(item)">
                        <i class="ti ti-edit fs-16"></i>
                    </button>
                </td>
                <td v-else class="text-center gap-2 d-flex justify-content-center">
                    <button type="button" class="btn btn-light p-2" disabled>
                        <i class="ti ti-edit fs-16"></i>
                    </button>

                </td>
            </tr>
            <template #button>
                <div class="d-flex gap-2">
                    
                    <select class="form-select" data-placeholder="Pilih Outlet" @change="filterOutlet" v-model="outlet">
                        <option value="">Pilih Outlet</option>
                        <option v-for="(outlet, index) in outlets" :key="index" :value="outlet.id">
                            {{ outlet.name }}
                        </option>
                    </select>
                </div>
            </template>
        </DataTable>
    </Parent>
</template>
