<template>
    <Modal modal_id="modal-view-detail" title="Detail Retur Pembelian" modalClass="modal-xl">
        <div class="modal-body">
            <div class="row mb-3">
                <div class="col-md-3">
                    <div class="mb-3">
                        <label class="form-label fw-bold">Nomor Retur:</label>
                        <div>{{ props.data?.invoice_return }}</div>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="mb-3">
                        <label class="form-label fw-bold">Tanggal:</label>
                        <div>{{ new Date(props.data?.created_at).toLocaleDateString() }}</div>
                    </div>
                </div>

                <div class="col-md-3">
                    <div class="mb-3">
                        <label class="form-label fw-bold">Total Retur:</label>
                        <div>Rp {{ props.data?.nominal?.toLocaleString() }}</div>
                    </div>
                </div>
            </div>

            <h6 class="fw-bold mt-4">Detail Barang</h6>
            <div class="table-responsive">
                <table class="table table-bordered">
                    <thead class="table-primary">
                        <tr>
                            <th>Kode Barang</th>
                            <th>Nama Barang</th>
                            <th>Harga</th>
                            <th>Qty</th>
                            <th>Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(item, index) in props.data?.details" :key="index">
                            <td>{{ item.product?.barcode ?? '-' }}</td>
                            <td>{{ item.product?.name }}</td>
                            <td>Rp {{ item.price.toLocaleString() }}</td>
                            <td>{{ item.quantity }}</td>
                            <td>Rp {{ item.sub_total.toLocaleString() }}</td>
                        </tr>
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colspan="4" class="text-end fw-bold">Total Retur:</td>
                            <td class="fw-bold">Rp {{ totalRetur?.toLocaleString() }}</td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            <!-- Alasan Retur -->
            <div class="mt-3">
                <label for="alasanRetur" class="form-label">Alasan Retur:</label>
                <textarea id="alasanRetur" class="form-control" rows="3" v-model="props.data.notes"
                    placeholder="Masukkan alasan retur" disabled></textarea>
            </div>
        </div>
        <div class="modal-footer d-flex justify-content-end">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close" id="modal-close">
                <i class="ti ti-x"></i> <span>Tutup</span>
            </button>
        </div>
    </Modal>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import Modal from '../../../components/Modal.vue';

const props = defineProps({
    title: {
        type: String,
        default: 'Detail Retur Pembelian'
    },
    modalClass: {
        type: String,
        default: 'modal-lg'
    },
    data: {
        type: Object,
        default: () => ({
            invoice_return: '',
            created_at: '',
            nominal: 0,
            notes: '',
            details: []
        })
    }
});

// Total dari seluruh subtotal item retur
const totalRetur = computed(() => {
    return props.data?.details?.reduce((sum: any, item: any) => sum + (item?.sub_total || 0), 0) || 0;
});
</script>
