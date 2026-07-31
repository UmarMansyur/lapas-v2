<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import ModalSpecial from './ModalSpecial.vue';
import usePagination from '../../../composables/pagination';
import DeleteButton from '../../../components/DeleteButton.vue';
import { onMounted, ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import { loadSelect2 } from '../../../helpers/function';
const specialOrder = ref<any>({});
const { data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['special-order'], '/special-order');

const setSpecial = (item: any) => {
    specialOrder.value = {
        id: item.id.toString(),
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.price,
        product_name: item.product.name,
    }
}

const clearSpecial = () => {
    specialOrder.value = {
        name: '',
        id: '',
        product_id: '',
        quantity: '',
        price: ''
    }
}

onMounted(() => {
  loadSelect2('product', 'product', 'Pilih Produk');
    
});
</script>

<template>
    <Parent>
        <BreadCrumb title="Produk Kantin" subtitle="Manajemen Produk Kantin">
            <div class="page-btn gap-2 d-flex">
                <button type="button" data-bs-toggle="modal" data-bs-target="#modal-special-order"
                    class="btn btn-primary" @click="clearSpecial">
                    <i class="ti ti-circle-plus me-1"></i>
                    Tambah Produk Kantin
                </button>
            </div>
        </BreadCrumb>
        <ModalSpecial :data="specialOrder" @refresh-value="clearSpecial"></ModalSpecial>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'created_at', label: 'Tanggal', sort: 'created_at' },
                { key: 'invoice', label: 'No. Invoice', sort: 'invoice' },
                { key: 'name', label: 'Nama Produk', sort: 'product_name' },
                { key: 'quantity', label: 'Jumlah', sort: 'quantity' },
                { key: 'price', label: 'Harga', sort: 'price' },
                { key: 'total', label: 'Total', sort: 'total' },
                { key: 'return_quantity', label: 'Jumlah Retur', sort: 'return_amount' },
                { key: 'return_total', label: 'Total Retur', sort: 'return_total' },
                { key: 'action', label: 'Aksi', sort: '', className: 'text-center' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>
                    {{ new Date(item.created_at).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'long',
                        day: '2-digit'
                    }) }}
                </td>
                <td>{{ item.invoice }}</td>
                <td>{{ item.product?.name }}</td>
                <td>{{ item.quantity }}</td>
                <td>Rp {{ item.price.toLocaleString() }}</td>
                <td>Rp {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal',
                    currency: 'IDR'
                }).format(item.price * item.quantity) }}</td>
                <td>{{ item.return_amount }}</td>
                <td>Rp {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal',
                    currency: 'IDR'
                }).format(item.total_return) }}</td>

                <td class="text-center gap-2">
                    <div v-if="item.is_saved == 0" class="d-flex justify-content-center gap-2">
                        <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                            data-bs-target="#modal-special-order" @click="setSpecial(item)">
                            <i class="ti ti-edit fs-16"></i>
                        </button>
                        <DeleteButton :endpoint="`/special-order/${item.id}`" queryKey="special-order"></DeleteButton>
                    </div>
                    <div v-else class="d-flex justify-content-center gap-2">
                        <!-- button disable -->
                         <button type="button" class="btn btn-white p-2" disabled>
                            <i class="ti ti-edit"></i>
                         </button>
                         <button type="button" class="btn btn-white p-2" disabled>
                             <i class="ti ti-trash"></i> 
                         </button>
                    </div>
                </td>
            </tr>
        </DataTable>
    </Parent>
</template>

<style scoped lang="css"></style>