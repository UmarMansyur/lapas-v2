<template>
    <Parent>
        <BreadCrumb title="Data Pembelian" subtitle="Manajemen Data Pembelian">
            <div class="page-btn gap-2 d-flex">
                <button type="button" @click="$router.go(-1)" class="btn btn-outline-secondary">
                    <i class="ti ti-arrow-left me-1"></i>
                    Kembali
                </button>
            </div>
        </BreadCrumb>

        <div class="card shadow-sm border-0 rounded-4">
            <div class="card-header  py-3 border-bottom">
                <h5 class="card-title mb-0 fw-bold">
                    <i class="ti ti-file-invoice me-2 text-primary"></i>
                    Detail Pembelian
                </h5>
                <p class="card-subtitle mt-2 text-muted">Silakan periksa detail pembelian di bawah ini.</p>
            </div>

            <div class="card-body p-4">
                <!-- Informasi Pembeli -->
                <div class="row d-flex align-items-center mb-4">
                    <div class="col-md-2 fw-semibold text-muted">
                        No. Invoice
                    </div>
                    <div class="col-md-6">
                        <div class="input-group">
                            <input type="text" class="form-control rounded-start" placeholder="No. Invoice"
                                aria-label="No. Invoice" aria-describedby="basic-addon1" v-model="invoice_number" :disabled="id !== ''">
                            <button class="btn btn-primary rounded-end" type="button" id="basic-addon1"
                                @click="searchInvoice" v-if="id === ''">
                                <i class="ti ti-search"></i>
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Informasi Supplier -->
                <div class="border-start border-4 border-primary ps-3 mb-4">
                    <h4 class="fs-18 mb-3 fw-bold text-primary">
                        <i class="ti ti-building-store me-2"></i>
                        Informasi Supplier
                    </h4>
                </div>

                <div class="row mb-4  p-3 rounded-3">
                    <div class="col-md-5">
                        <div class="row d-flex align-items-center mb-3">
                            <div class="col-md-4 fw-semibold text-muted">
                                Nama Perusahaan
                            </div>
                            <div class="col-md-8">
                                <div class="input-group">
                                    <span class="input-group-text bg-white border-end-0">
                                        <i class="ti ti-building"></i>
                                    </span>
                                    <input type="text" class="form-control border-start-0" placeholder="Nama Perusahaan"
                                        aria-label="Nama Perusahaan" disabled :value="purchase?.outlet_supplier?.company_name">
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-2"></div>
                    <div class="col-md-5">
                        <div class="row d-flex align-items-center mb-3">
                            <div class="col-md-4 fw-semibold text-muted">
                                Nama Supplier
                            </div>
                            <div class="col-md-8">
                                <div class="input-group">
                                    <span class="input-group-text bg-white border-end-0">
                                        <i class="ti ti-user"></i>
                                    </span>
                                    <input type="text" class="form-control border-start-0" placeholder="Nama Supplier"
                                        aria-label="Nama Supplier" disabled :value="purchase?.outlet_supplier?.name">
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="col-md-5">
                        <div class="row d-flex align-items-center mb-3">
                            <div class="col-md-4 fw-semibold text-muted">
                                Email
                            </div>
                            <div class="col-md-8">
                                <div class="input-group">
                                    <span class="input-group-text bg-white border-end-0">
                                        <i class="ti ti-mail"></i>
                                    </span>
                                    <input type="text" class="form-control border-start-0" placeholder="Email"
                                        aria-label="Email" disabled :value="purchase?.outlet_supplier?.email">
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-2"></div>
                    <div class="col-md-5">
                        <div class="row d-flex align-items-center mb-3">
                            <div class="col-md-4 fw-semibold text-muted">
                                No. Telepon
                            </div>
                            <div class="col-md-8">
                                <div class="input-group">
                                    <span class="input-group-text bg-white border-end-0">
                                        <i class="ti ti-phone"></i>
                                    </span>
                                    <input type="text" class="form-control border-start-0" placeholder="No. Telepon"
                                        aria-label="No. Telepon" disabled :value="purchase?.outlet_supplier?.phone">
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-5">
                        <div class="row d-flex align-items-center">
                            <div class="col-md-4 fw-semibold text-muted">
                                Alamat
                            </div>
                            <div class="col-md-8">
                                <div class="input-group">
                                    <span class="input-group-text bg-white border-end-0">
                                        <i class="ti ti-map-pin"></i>
                                    </span>
                                    <textarea class="form-control border-start-0" rows="3" placeholder="Alamat"
                                        disabled>{{ purchase?.outlet_supplier?.address }}</textarea>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Penanggung Jawab -->
                <div class="border-start border-4 border-primary ps-3 mb-4">
                    <h4 class="fs-18 mb-3 fw-bold text-primary">
                        <i class="ti ti-id-badge me-2"></i>
                        Penanggung Jawab
                    </h4>
                </div>

                <div class="row mb-4  p-3 rounded-3">
                    <div class="col-md-5">
                        <div class="row d-flex align-items-center mb-3">
                            <div class="col-md-4 fw-semibold text-muted">
                                Nama
                            </div>
                            <div class="col-md-8">
                                <div class="input-group">
                                    <span class="input-group-text bg-white border-end-0">
                                        <i class="ti ti-user-circle"></i>
                                    </span>
                                    <input type="text" class="form-control border-start-0"
                                        placeholder="Nama Penanggung Jawab" aria-label="Nama Penanggung Jawab" disabled
                                        :value="purchase?.user?.username">
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-2"></div>
                    <div class="col-md-5">
                        <div class="row d-flex align-items-center mb-3">
                            <div class="col-md-4 fw-semibold text-muted">
                                Email
                            </div>
                            <div class="col-md-8">
                                <div class="input-group">
                                    <span class="input-group-text bg-white border-end-0">
                                        <i class="ti ti-mail"></i>
                                    </span>
                                    <input type="text" class="form-control border-start-0" placeholder="Email"
                                        aria-label="Email" disabled :value="purchase?.user?.email">
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="col-md-5">
                        <div class="row d-flex align-items-center mb-3">
                            <div class="col-md-4 fw-semibold text-muted">
                                No. Telepon
                            </div>
                            <div class="col-md-8">
                                <div class="input-group">
                                    <span class="input-group-text bg-white border-end-0">
                                        <i class="ti ti-phone"></i>
                                    </span>
                                    <input type="text" class="form-control border-start-0" placeholder="No. Telepon"
                                        aria-label="No. Telepon" disabled :value="purchase?.user?.phone">
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-2"></div>
                    <div class="col-md-5">
                        <div class="row d-flex align-items-center">
                            <div class="col-md-4 fw-semibold text-muted">
                                Alamat
                            </div>
                            <div class="col-md-8">
                                <div class="input-group">
                                    <span class="input-group-text bg-white border-end-0">
                                        <i class="ti ti-map-pin"></i>
                                    </span>
                                    <textarea class="form-control border-start-0" rows="3" placeholder="Alamat"
                                        disabled>{{ purchase?.user?.address }}</textarea>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Detail Pembelian -->
                <div class="border-start border-4 border-primary ps-3 mb-4">
                    <h4 class="fs-18 mb-3 fw-bold text-primary">
                        <i class="ti ti-shopping-cart me-2"></i>
                        Detail Pembelian
                    </h4>
                </div>

                <div class="table-responsive mb-4 rounded-2">
                    <table class="table table-hover border">
                        <thead class="">
                            <tr>
                                <th scope="col" class="text-center">#</th>
                                <th scope="col">Nama Barang</th>
                                <th scope="col" class="text-center">Jumlah</th>
                                <th scope="col" class="text-end">Harga</th>
                                <th scope="col" class="text-end">Total</th>
                                <th scope="col" class="text-center">Jumlah Retur</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="(item, index) in purchase?.detail" :key="index">
                                <td class="text-center">{{ Number(index) + 1 }}</td>
                                <td>{{ item.product?.name }}</td>
                                <td class="text-center">{{ splitNumber(item.quantity) }}</td>
                                <td class="text-end">Rp {{ splitNumber(item.price) }}</td>
                                <td class="text-end">Rp {{ splitNumber(item.total) }}</td>
                                <td>
                                    <div class="input-group">
                                        <input type="number" class="form-control text-center" placeholder="0"
                                            aria-label="Jumlah Retur" @input="handleChangeRetur(item, $event?.target)"
                                            min="0" :max="item.available_return_quantity ?? item.quantity" :step="1"
                                            :disabled="Number(item.available_return_quantity ?? item.quantity) <= 0" :id="'input-product-return'+item.product_id">
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div class="row d-flex justify-content-center mb-4">
                    <div class="col-md-12">
                        <!-- tampilkan total refund dan total yang harus dikembalikan -->
                        <div class="total-refund bg-secondary p-3 rounded-2 d-flex justify-content-between">
                            <h5 class="text-white fs-20">Total Retur: Rp. {{ splitNumber(computedTotalRetur.toString())
                            }}</h5>
                        </div>
                    </div>
                </div>

                <div class="border-start border-4 border-primary ps-3 mb-4">
                    <h4 class="fs-18 mb-3 fw-bold text-primary">
                        <i class="ti ti-file-invoice me-2"></i>
                        Catatan Retur Pembelian
                    </h4>
                </div>

                <div class="row">
                    <div class="col-md-12">
                        <label for="catatan" class="form-label">Catatan: <span class="text-danger">*</span></label>
                        <div class="input-group">
                            <textarea class="form-control" rows="3" placeholder="Masukkan catatan di sini..." required
                                v-model="notes"></textarea>
                        </div>
                    </div>
                </div>



                <div class="mt-4 row">
                    <div class="col-md-12 d-flex justify-content-between">
                        <button type="button" class="btn btn-outline-secondary px-4">
                            <i class="ti ti-arrow-left me-1"></i>
                            Kembali
                        </button>
                        <button type="button" class="btn btn-primary px-4" @click="saveRetur">
                            <i class="ti ti-device-floppy me-1"></i>
                            Simpan
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </Parent>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import Parent from '../../Layout/Parent.vue';
import useAPI from '../../../composables/api';
import {splitNumber } from '../../../helpers/function';
import toast from '../../../helpers/notify';
import router from '../../../router';
import { sessionStore } from '../../../stores/session';


const invoice_number = ref<string>('');
const purchase = ref<any>();
const notes = ref<string>('');

const { getResource, postResource, putResource } = useAPI();

const detailReturn = ref<any[]>([]);
const totalReturn = ref<number>(0);

const computedTotalRetur = computed(() => {
    let total = 0;
    detailReturn.value?.forEach((item: any) => {
        total += item.total;
    });
    totalReturn.value = total;
    return totalReturn.value;
});

const handleChangeRetur = (item: any, event: any) => {
    const quantity = Number(event?.value ?? 0);
    const maxReturn = Number(item.available_return_quantity ?? item.quantity);
    const exist = detailReturn.value.find((i) => i.product_id === item.product_id);
    if (quantity > maxReturn) {
        toast.error('Jumlah retur tidak boleh lebih dari sisa retur');
        event.value = 0;
        return;
    }
    if (quantity <= 0) {
        if (exist) {
            detailReturn.value = detailReturn.value.filter((i) => i.product_id !== item.product_id);
        }
        return;
    }

    if (exist) {
        exist.quantity = quantity;
        exist.total = (quantity * item.price);
    } else {
        detailReturn.value.push({
            product_id: item.product_id,
            quantity: quantity,
            price: item.price,
            total: (quantity * item.price),
        });  
    }
}



const searchInvoice = async () => {
    const response = await getResource('/outlet-purchase/' + invoice_number.value, true);
    if (response && response.data) {
        purchase.value = response.data;
    }
}

async function clearData() {
    detailReturn.value = [];
    totalReturn.value = 0;
    invoice_number.value = '';
    purchase.value = null;
    notes.value = '';
    sessionStorage.removeItem('purchase_return');
}


const session = sessionStore();
const saveRetur = async () => {
    const quantity = detailReturn.value.reduce((acc, item) => acc + item.quantity, 0);
    if (quantity === 0) {
        toast.error('Jumlah retur tidak boleh kosong!');
        return;
    }
    const body = {
        outlet_id: session.active_outlet?.id,
        purchase_id: purchase.value.id,
        nominal: computedTotalRetur.value,
        quantity: quantity,
        note: notes.value,
        details: detailReturn.value.filter((item) => Number(item.quantity) > 0).map((item) => {
            return {
                product_id: item.product_id,
                quantity: Number(item.quantity),
                price: item.price,
                total: (item.quantity * item.price)
            }
        })
    }

    let response: any;
    if(id.value) {
        response = await putResource('/outlet-purchase-return/' + id.value, body, true);
    } else {
        response = await postResource('/outlet-purchase-return', body, true);
    }
    if (response?.status == true) {
        toast.success('Retur pembelian berhasil disimpan!');
        await clearData();
        setTimeout(() => {
            router.push({
                name: 'Outlet Purchase Return'
            });
        }, 1000);
    }
}



const id = ref<string>('');





</script>
