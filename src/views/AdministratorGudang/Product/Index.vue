<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import ModalCategory from './ModalProduct.vue';
import usePagination from '../../../composables/pagination';
import DeleteButton from '../../../components/DeleteButton.vue';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import type { Product } from '../../../types/type';
import ModalBarcode from './ModalBarcode.vue';
import useAPI from '../../../composables/api';
import toast from '../../../helpers/notify';
import { getStoredActiveRole } from '../../../helpers/roleAccess';
import { useQueryClient } from '@tanstack/vue-query';

const product = ref<Product>({
    id: 0,
    category_id: 0,
    name: '',
    barcode: '',
    unit_id: 0,
    price: 0,
    sale_price: 0,
    is_cashback: true,
    is_active: true,
});
const { meta, data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['product'], '/product');

const setProduct = (item: Product) => {
    product.value = {
        id: item.id,
        category_id: item.category_id,
        name: item.name,
        barcode: item.barcode,
        unit_id: item.unit_id,
        price: item.price,
        sale_price: item.sale_price,
        is_cashback: item.is_cashback ? true : false,
        is_active: item.is_active !== undefined ? item.is_active : true,
    }
}

const clearProduct = () => {
    product.value = {
        id: 0,
        category_id: 0,
        name: '',
        barcode: '',
        unit_id: 0,
        price: 0,
        sale_price: 0,
        is_cashback: true,
        is_active: true,
    }
}

const barcode = ref<any>({ product_id: 0, barcode_id: 0, barcode: '' });

const setBarcode = (v: any) => {
    barcode.value = v;
}

const { baseURL, postResource } = useAPI();
const queryClient = useQueryClient();
const importInput = ref<HTMLInputElement | null>(null);
const isImporting = ref(false);
const isDownloadingTemplate = ref(false);

const authHeaders = () => {
    const headers: Record<string, string> = {};
    const token = localStorage.getItem('token');
    const activeRole = getStoredActiveRole();

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    if (activeRole?.id) {
        headers['X-Active-Role-ID'] = activeRole.id.toString();
    }

    return headers;
}

const downloadImportTemplate = async () => {
    isDownloadingTemplate.value = true;

    try {
        const response = await fetch(`${baseURL}/api/product/import/template`, {
            headers: authHeaders(),
        });

        if (!response.ok) {
            const error = await response.json().catch(() => null);
            throw new Error(error?.message || 'Template gagal diunduh.');
        }

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'template-import-produk.xlsx';
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    } catch (error: any) {
        toast.error(error.message || 'Template gagal diunduh.');
    } finally {
        isDownloadingTemplate.value = false;
    }
}

const selectImportFile = () => {
    importInput.value?.click();
}

const importProducts = async (event: Event) => {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
        return;
    }

    isImporting.value = true;

    try {
        const response = await postResource('/product/import', { file }, true, true);

        if (response?.status === true) {
            toast.success(response.message);
            await queryClient.invalidateQueries({ queryKey: ['product'] });
        }
    } finally {
        isImporting.value = false;
        input.value = '';
    }
}

</script>

<template>
    <Parent>
        <BreadCrumb title="Data Produk" subtitle="Manajemen Data Produk">
            <div class="page-btn gap-2 d-flex flex-wrap">
                <button type="button" class="btn btn-outline-primary" @click="downloadImportTemplate"
                    :disabled="isDownloadingTemplate">
                    <span v-if="isDownloadingTemplate" class="spinner-border spinner-border-sm me-1"></span>
                    <i v-else class="ti ti-download me-1"></i>
                    Download Template
                </button>
                <button type="button" class="btn btn-success" @click="selectImportFile" :disabled="isImporting">
                    <span v-if="isImporting" class="spinner-border spinner-border-sm me-1"></span>
                    <i v-else class="ti ti-file-spreadsheet me-1"></i>
                    Import Excel
                </button>
                <input ref="importInput" type="file" class="d-none" accept=".xlsx,.xls"
                    @change="importProducts">
                <button type="button" data-bs-toggle="modal" data-bs-target="#modal-product" class="btn btn-primary"
                    @click="clearProduct">
                    <i class="ti ti-circle-plus me-1"></i>
                    Tambah Data Produk
                </button>
                <ModalCategory :name="product?.name" :id="product?.id" :barcode="product?.barcode"
                    :unit_id="Number(product?.unit_id)" :price="Number(product?.price)" :sale_price="Number(product?.sale_price)"
                    :category_id="product?.category_id" :is_cashback="product?.is_cashback" :is_active="product?.is_active"
                    @refresh-value="clearProduct" :categories="meta?.categories" :units="meta?.units"></ModalCategory>
                    <ModalBarcode :barcode_id="Number(barcode?.barcode_id)" :product_id="Number(barcode?.product_id)" :barcode="barcode?.barcode" @refresh-value="clearProduct"></ModalBarcode>

            </div>
        </BreadCrumb>
        <div class="alert alert-danger">
            <strong>Perhatian!</strong> Data produk yang dihapus tidak dapat dikembalikan dan akan menghapus stok produk yang ada.
        </div>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'barcode', label: 'Barcode', sort: 'barcode' },
                { key: 'name', label: 'Nama Produk', sort: 'name' },
                { key: 'category', label: 'Kategori Produk', sort: 'category_name' },
                { key: 'unit', label: 'Satuan', sort: 'unit_name' },
                { key: 'price', label: 'Harga Beli', sort: 'price' },
                { key: 'sale_price', label: 'Harga Jual', sort: 'sale_price' },
                { key: 'is_active', label: 'Status', sort: 'is_active' },
                { key: 'is_cashback', label: 'Cashback', sort: '' },
                { key: 'action', label: 'Aksi', sort: '', className: 'text-center' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>
                    <span class="d-flex align-items-center gap-2" v-for="i in item.barcodes" :key="i.id" v-if="item.barcodes && item.barcodes.length > 0">
                        {{ i.barcode }}
                        <button class="btn btn-sm btn-light p-1" @click="setBarcode({product_id: item.id, barcode_id: i.id, barcode: i.barcode})" data-bs-toggle="modal"
                            data-bs-target="#modal-barcode">
                            <i class="ti ti-edit fs-16"></i>
                        </button>
                        <DeleteButton :endpoint="`/product/${item.id}/delete-barcode/${i.id}`" query-key="product" :btnClass="'btn btn-sm btn-light p-1'"/>
                    </span>
                    <div v-else>
                        Belum ada barcode
                    </div>
                    <button class="btn btn-sm btn-primary mt-2" @click="setBarcode({product_id: item.id, barcode_id: 0, barcode: ''})" data-bs-toggle="modal" data-bs-target="#modal-barcode">
                        <i class="ti ti-plus fs-16"></i> Tambah
                    </button>
                </td>
                <td>{{ item.name }}</td>
                <td>{{ item.category_name }}</td>
                <td>{{ item.unit_name }}</td>
                <td>Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item.price) }}</td>
                <td>Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item.sale_price) }}</td>
                <td>
                    <span v-if="item.is_active" class="badge bg-success">Aktif</span>
                    <span v-else class="badge bg-danger">Non-aktif</span>
                </td>
                <td>{{ item.is_cashback ? 'Ya' : 'Tidak' }}</td>
                <td class="text-center gap-2 d-flex justify-content-center">
                    <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                        data-bs-target="#modal-product" @click="setProduct(item)">
                        <i class="ti ti-edit fs-16"></i>
                    </button>
                    <DeleteButton :endpoint="`/product/${item.id}`" queryKey="product"></DeleteButton>
                </td>
            </tr>

        </DataTable>
    </Parent>
</template>
