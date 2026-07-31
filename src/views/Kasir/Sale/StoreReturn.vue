<script setup lang="ts">
import useAPI from '../../../composables/api';
import toast from '../../../helpers/notify';
import { sessionStore } from '../../../stores/session';
import Parent from '../../Layout/Parent.vue';
import { ref } from 'vue';

// Data untuk form
const session = sessionStore();
const kasir = ref(session.user?.username);
const kodePembelian = ref('');
const dataFound = ref(false);
const isLoading = ref(false);

// Data pembelian
const dataPembelian = ref({
    id: 0,
    nomorTransaksi: '',
    tanggal: '',
    totalBayar: 0,
    items: [] as {
        kodeBarang: string;
        namaBarang: string;
        harga: number;
        qty: number;
        subtotal: number;
        qtyRetur: number;
        qtyAvailable: number;
    }[]
});

// Data untuk retur
const alasanRetur = ref('');

const { getResource, postResource } = useAPI();

const cariDataPembelian = async () => {
    if (!kodePembelian.value) {
        alert('Kode pembelian harus diisi!');
        return;
    }

    isLoading.value = true;
    const response = await getResource('/outlet-sales/' + kodePembelian.value);
    if (response?.status) {
        dataPembelian.value = response.data;
        dataPembelian.value.nomorTransaksi = response.data.invoice;
        dataPembelian.value.tanggal = response.data.created_at.split('T')[0];
        dataPembelian.value.totalBayar = response.data.nominal;
        dataPembelian.value.items = response.data.details.map((item: any) => ({
            kodeBarang: item.product.id,
            namaBarang: item.product.name,
            harga: item.price,
            qty: item.quantity,
            subtotal: item.sub_total,
            qtyRetur: 0,
            qtyAvailable: Number(item.available_return_quantity ?? item.quantity)
        }));
        dataFound.value = true;
        isLoading.value = false;
    }
};

// Function untuk menghitung total retur
const hitungTotalRetur = () => {
    return dataPembelian.value.items.reduce((total, item) => {
        return total + (item.harga * item.qtyRetur);
    }, 0);
};

// Function untuk submit form retur
const submitRetur = async () => {
    if (dataPembelian.value.items.every(item => item.qtyAvailable <= 0)) {
        toast.error('Transaksi ini sudah tidak memiliki sisa barang yang bisa diretur!');
        return;
    }

    if (!alasanRetur.value) {
        toast.error('Alasan retur harus diisi!');
        return;
    }

    const totalQtyRetur = dataPembelian.value.items.reduce((sum, item) => sum + item.qtyRetur, 0);

    if (totalQtyRetur <= 0) {
        toast.error('Minimal satu barang harus diretur!');
        return;
    }

    // Data yang akan dikirim ke API
    const dataRetur = {
       outlet_id: session.active_outlet?.id,
       outlet_sales_id: dataPembelian.value.id,
       nominal: hitungTotalRetur(),
       notes: alasanRetur.value,
       nominal_used: 0,
       details: dataPembelian.value.items.filter(item => item.qtyRetur > 0).map(item => ({
            product_id: item.kodeBarang,
            quantity: item.qtyRetur,
            price: item.harga,
            sub_total: item.harga * item.qtyRetur
        }))
    };

    const response = await postResource('/outlet-sale-return', dataRetur, true);
    if (response?.status) {
        toast.success('Retur berhasil dikirim!');
        resetForm();
    }
};

// Function untuk reset form
const resetForm = () => {
    kodePembelian.value = '';
    dataFound.value = false;
    alasanRetur.value = '';
    dataPembelian.value.items.forEach(item => {
        item.qtyRetur = 0;
    });
};

const validateQty = (item: any) => {
    if (item.qtyRetur > item.qtyAvailable) {
        item.qtyRetur = item.qtyAvailable;
        toast.error('Jumlah retur tidak boleh lebih dari sisa retur!');
    }
};

</script>

<template>
    <Parent>
        <div class="card">
            <div class="card-header">
                <h5 class="mb-0">Form Retur Penjualan</h5>
            </div>
            <div class="card-body">
                <!-- Input Kasir dan Kode Pembelian -->
                <div class="row mb-3">
                    <div class="col-md-6">
                        <label for="kasir" class="form-label">Kasir: </label>
                        <input type="text" id="kasir" class="form-control" v-model="kasir" />
                    </div>
                    <div class="col-md-6">
                        <label for="kodePembelian" class="form-label">Kode Pembelian: </label>
                        <div class="input-group">
                            <input type="text" id="kodePembelian" class="form-control" v-model="kodePembelian"
                                placeholder="Masukkan kode pembelian" />
                            <button class="btn btn-primary" @click="cariDataPembelian" :disabled="isLoading">
                                <span v-if="isLoading">
                                    <span class="spinner-border spinner-border-sm" role="status"
                                        aria-hidden="true"></span>
                                    Loading...
                                </span>
                                <span v-else>Cari</span>
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Data Pembelian -->
                <div v-if="dataFound" class="mt-4">
                    <div class="alert alert-success">
                        Data pembelian ditemukan!
                    </div>

                    <div class="row mb-3">
                        <div class="col-md-3">
                            <div class="mb-3">
                                <label class="form-label fw-bold">Nomor Transaksi:</label>
                                <div>{{ dataPembelian.nomorTransaksi }}</div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="mb-3">
                                <label class="form-label fw-bold">Tanggal:</label>
                                <div>{{ dataPembelian.tanggal }}</div>
                            </div>
                        </div>
                        
                        <div class="col-md-3">
                            <div class="mb-3">
                                <label class="form-label fw-bold">Total Bayar:</label>
                                <div>Rp {{ dataPembelian.totalBayar.toLocaleString() }}</div>
                            </div>
                        </div>
                    </div>

                    <h6 class="fw-bold mt-4">Detail Barang</h6>
                    <div class="table-responsive">
                        <table class="table table-bordered">
                            <thead class="table-primary">
                                <tr>
                                    <th>Nama Barang</th>
                                    <th>Harga</th>
                                    <th>Qty</th>
                                    <th>Subtotal</th>
                                    <th>Qty Retur</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="(item, index) in dataPembelian.items" :key="index">
                                    <td>{{ item.namaBarang }}</td>
                                    <td>Rp {{ item.harga.toLocaleString() }}</td>
                                    <td>{{ item.qty }}</td>
                                    <td>Rp {{ item.subtotal.toLocaleString() }}</td>
                                    <td>
                                        <input type="number" class="form-control" v-model="item.qtyRetur" min="0"
                                            :max="item.qtyAvailable" :disabled="item.qtyAvailable <= 0" @input="validateQty(item)"/>
                                    </td>
                                </tr>
                            </tbody>
                            <tfoot>
                                <tr>
                                    <td colspan="4" class="text-end fw-bold">Total Retur:</td>
                                    <td colspan="2" class="fw-bold">Rp {{ hitungTotalRetur().toLocaleString() }}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>

                    <!-- Alasan Retur -->
                    <div class="mt-3">
                        <label for="alasanRetur" class="form-label">Alasan Retur:</label>
                        <textarea id="alasanRetur" class="form-control" rows="3" v-model="alasanRetur"
                            placeholder="Masukkan alasan retur"></textarea>
                    </div>

                    <!-- Tombol Submit dan Reset -->
                    <div class="mt-4 d-flex gap-2">
                        <button class="btn btn-primary" @click="submitRetur">Submit Retur</button>
                        <button class="btn btn-secondary" @click="resetForm">Reset</button>
                    </div>
                </div>
            </div>
        </div>
    </Parent>
</template>
