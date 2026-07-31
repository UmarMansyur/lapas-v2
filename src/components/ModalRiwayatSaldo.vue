<script setup lang="ts">
import Modal from '../components/Modal.vue';
import usePagination2 from '../composables/pagination2';
import Pagination2 from '../components/Pagination2.vue';

const props = defineProps({
    endpoint: {
        type: String,
        default: '/history-balance-prisoner'
    },
})

const { page, totalPage, startData, endData, totalData, nextPage, prevPage, setPage, listButton, data } = usePagination2([props.endpoint], props.endpoint, 5);
</script>

<template>
    <Modal modal_id="modal-riwayat" title="Riwayat Top Up & Withdraw" modal-class="modal-lg">
        <div class="modal-body">
            <div class="table-responsive">
                <table class="table table-bordered">
                    <thead>
                        <tr>
                            <th class="fs-12 text-start">Hari/Tanggal</th>
                            <th class="fs-12 text-start">Jam</th>
                            <th class="fs-12 text-start">Blok</th>
                            <th class="fs-12 text-start">Keterangan</th>
                            <th class="fs-12 text-end">Debit</th>
                            <th class="fs-12 text-end">Kredit</th>
                            <th class="fs-12 text-end">Saldo</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(item, index) in data" :key="index">
                            <td class="fs-12 text-start">{{ new Date(item.created_at).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) }}</td>
                            <td class="fs-12 text-start">{{ new Date(item.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) }}</td>
                            <td class="fs-12 text-start">{{ item.prisoner?.block?.name || '-' }}</td>
                            <td class="fs-12 text-start">{{ item.description }}</td>
                            <td class="fs-12 text-end">{{ item.type === 'debit' ? 'Rp. ' + new Intl.NumberFormat('id-ID', {
                                style: 'decimal',
                                currency: 'IDR'
                            }).format(item.nominal) : '-' }}</td>
                            <td class="fs-12 text-end">
                                {{ item.type === 'credit' ? 'Rp. ' + new Intl.NumberFormat('id-ID', {
                                    style: 'decimal',
                                    currency: 'IDR'
                                }).format(item.nominal) : '-' }}
                            </td>
                            <td class="fs-12 text-end"> Rp. 
                                {{ new Intl.NumberFormat('id-ID', {
                                    style: 'decimal',
                                    currency: 'IDR'
                                }).format(item.current_balance) }}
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