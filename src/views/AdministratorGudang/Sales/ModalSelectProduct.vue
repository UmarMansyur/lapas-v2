<script setup lang="ts">
import Modal from '../../../components/Modal.vue';
import usePagination2 from '../../../composables/pagination2';
import Pagination2 from '../../../components/Pagination2.vue';
const { page, totalPage, startData, endData, totalData, nextPage, prevPage, setPage, listButton, data, setSearch, search, isLoading } = usePagination2(['product'], '/product', 5);

const emit = defineEmits(['select-product']);

const handleSelect = (item: any) => {
    emit('select-product', item);
}

</script>

<template>
    <Modal modal_id="modal-select-product" title="Pilih Produk" modal-class="modal-xl">
        <div class="modal-body">
            <div class="row d-flex justify-content-center align-items-center">
                <div class="col-md-6">
                    <div class="input-group">
                        <input type="text" class="form-control" placeholder="Cari Produk" v-model="search" @change="setSearch(search)"/>
                        <button class="btn btn-primary" @click="setSearch(search)">
                            <i class="ti ti-search"></i>
                        </button>
                    </div>
                </div>
            </div>
            <div class="table-responsive mt-3">
                <table class="table table-bordered">
                    <thead>
                        <tr>
                            <th>Barcode</th>
                            <th>Nama Produk</th>
                            <th class="text-center">Satuan</th>
                            <th>Kategori</th>
                            <th class="text-end">Harga Beli</th>
                            <th class="text-end">Harga Jual</th>
                            <th class="text-center">Stok</th>
                            <th class="text-center">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(item, index) in data" :key="index" v-if="!isLoading">
                            <td>{{ item.barcode ? item.barcode : '-' }}</td>
                            <td>{{ item.name }}</td>
                            <td class="text-center">{{ item.unit_name }}</td>
                            <td>{{ item.category_name }}</td>
                            <td class="text-end">
                                Rp. {{ new Intl.NumberFormat('id-ID', {
                                    style: 'decimal',
                                    currency: 'IDR'
                                }).format(item.price) }}
                            </td>
                            <td class="text-end">
                                Rp. {{ new Intl.NumberFormat('id-ID', {
                                    style: 'decimal',
                                    currency: 'IDR'
                                }).format(item.sale_price) }}
                            </td>
                            <td class="text-center">
                               {{ new Intl.NumberFormat('id-ID', {
                                    style: 'decimal',
                                    currency: 'IDR'
                                }).format(item.stock) }} - {{ item.unit_name }}
                            </td>
                            <td class="text-center gap-2 d-flex justify-content-center">
                                <button type="button" class="btn btn-info btn-sm d-flex p-2" @click="handleSelect(item)" data-bs-dismiss="modal" aria-label="Close" :disabled="item.stock <= 0">
                                    <i class="ti ti-circle-dashed-check fs-16"></i>
                                </button>
                            </td>
                        </tr>
                        <tr v-if="isLoading">
                            <td colspan="8" class="text-center" style="height: 250px;">
                                <i class="ti ti-loader ti-spin fs-24"></i>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <Pagination2 
                :page="page"
                :totalPage="totalPage"
                :startData="startData"
                :endData="endData"
                :totalData="totalData"
                :nextPage="nextPage"
                :prevPage="prevPage"
                :setPage="setPage"
                :listButton="listButton"
            />
        </div>
    </Modal>
</template>

<style scoped>
.ti-loader.ti-spin {
    font-size: 50px;
    color: #007bff;
    animation: spin 1s linear infinite !important;
    display: inline-block;
}
@keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}
</style>