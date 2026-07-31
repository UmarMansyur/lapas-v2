<script setup lang="ts">
import Modal from '../../../components/Modal.vue';
import usePagination2 from '../../../composables/pagination2';
import Pagination2 from '../../../components/Pagination2.vue';
import { sessionStore } from '../../../stores/session';
const session = sessionStore();
const { page, totalPage, startData, endData, totalData, nextPage, prevPage, setPage, listButton, data, setSearch, search } = usePagination2(['product'], '/outlet-product?outlet_id=' + session.active_outlet?.id, 5);

const emit = defineEmits(['select-product']);

const handleSelect = (item: any) => {
    // Emit the selected product to the parent component
    emit('select-product', item);
}

</script>

<template>
    <Modal modal_id="modal-select-product" title="Pilih Produk" modal-class="modal-xl">

        <!-- Add your product selection content here -->
        <div class="modal-body">
            <div class="input-group">
                <input type="text" class="form-control" placeholder="Cari Produk" v-model="search" @change="setSearch(search)"/>
                <button class="btn btn-primary" @click="setSearch(search)">
                    <i class="ti ti-search"></i>
                </button>
            </div>
            <div class="table-responsive mt-3">
                <table class="table table-bordered">
                    <thead>
                        <tr>
                            <th>Barcode</th>
                            <th>Nama Produk</th>
                            <th class="text-center">Satuan</th>
                            <th>Kategori</th>
                            <th class="text-end">Harga</th>
                            <th class="text-center">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(item, index) in data" :key="index">
                            <td>{{ item.barcode }}</td>
                            <td>{{ item.name }}</td>
                            <td class="text-center">{{ item.unit_name }}</td>
                            <td>{{ item.category_name }}</td>
                            <td class="text-end">
                                Rp. {{ new Intl.NumberFormat('id-ID', {
                                    style: 'decimal',
                                    currency: 'IDR'
                                }).format(item.sale_price) }}
                            </td>
                            <td class="text-center gap-2 d-flex justify-content-center">
                                <button type="button" class="btn btn-info btn-sm d-flex p-2" @click="handleSelect(item)" data-bs-dismiss="modal" aria-label="Close">
                                    <i class="ti ti-circle-dashed-check fs-16"></i>
                                </button>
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