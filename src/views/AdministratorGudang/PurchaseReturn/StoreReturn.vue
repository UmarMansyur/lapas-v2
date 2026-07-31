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
                                        aria-label="Nama Perusahaan" disabled :value="purchase?.supplier?.company_name">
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
                                        aria-label="Nama Supplier" disabled :value="purchase?.supplier?.name">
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
                                        aria-label="Email" disabled :value="purchase?.supplier?.email">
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
                                        aria-label="No. Telepon" disabled :value="purchase?.supplier?.phone">
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="col-md-5">
                        <div class="row mb-3">
                            <div class="col-md-4 fw-semibold text-muted">
                                Tipe
                            </div>
                            <div class="col-md-8">
                                <div class="input-group">
                                    <span class="input-group-text bg-white border-end-0">
                                        <i class="ti ti-tags"></i>
                                    </span>
                                    <input type="text" class="form-control border-start-0"
                                        placeholder="Jenis Perusahaan" aria-label="Jenis Perusahaan" disabled
                                        :value="typeSupplier(purchase?.supplier?.type)">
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
                                        disabled>{{ purchase?.supplier?.address }}</textarea>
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
                                <th scope="col" class="text-end">Harga Satuan</th>
                                <th scope="col" class="text-end">Diskon</th>
                                <th scope="col" class="text-end">Sub Total</th>
                                <th scope="col" class="text-end">Total</th>
                                <th scope="col" class="text-center">Jumlah Retur</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="(item, index) in purchase?.details" :key="index">
                                <td class="text-center">{{ Number(index) + 1 }}</td>
                                <td>{{ item.product?.name }}</td>
                                <td class="text-center">{{ splitNumber(item.quantity) }}</td>
                                <td class="text-end">Rp {{ splitNumber(item.price) }}</td>
                                <td class="text-end">Rp {{ splitNumber(item.discount) }}</td>
                                <td class="text-end">Rp {{ splitNumber(item.sub_total) }}</td>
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

        <!-- Modal Verifikasi Karyawan -->
        <Modal modal_id="modal-verify-karyawan-return" title="Verifikasi Karyawan — Konfirmasi Retur" modalClass="modal-md" :static="true">
            <div class="modal-body">
                <div class="text-center mb-4">
                    <div class="bg-light rounded-circle d-inline-flex justify-content-center align-items-center mb-3"
                         style="width: 80px; height: 80px;">
                        <i class="fas fa-fingerprint fa-3x"
                           :class="isKaryawanAuthenticated ? 'text-success' : isKaryawanAuthenticating ? 'text-primary fingerprint-animation' : 'text-muted'"></i>
                    </div>
                    <h6 class="mb-1">Verifikasi Identitas Penanggung Jawab</h6>
                    <p v-if="draftReturn" class="badge bg-warning text-dark mb-1">Draft: {{ draftReturn.invoice_return }}</p>
                    <p class="text-muted small mb-0">
                        Scan sidik jari karyawan untuk memproses retur. Stok akan diupdate setelah verifikasi.
                    </p>
                </div>

                <!-- Belum scan -->
                <div v-if="!isKaryawanAuthenticated && !isKaryawanAuthenticating" class="text-center">
                    <button class="btn btn-primary px-4" @click="initiateKaryawanFingerprint">
                        <i class="ti ti-fingerprint me-2"></i>
                        Mulai Scan Sidik Jari
                    </button>
                </div>

                <!-- Sedang scanning -->
                <div v-if="isKaryawanAuthenticating && !isKaryawanAuthenticated" class="text-center">
                    <div class="alert alert-primary py-3">
                        <div class="mb-2">
                            <span class="spinner-border spinner-border-sm me-2"></span>
                            Menunggu sidik jari...
                        </div>
                        <p class="mb-0 small">Letakkan jari Anda pada sensor sidik jari</p>
                    </div>
                    <button class="btn btn-outline-secondary btn-sm" @click="cancelScan">
                        <i class="ti ti-x me-1"></i>Batalkan
                    </button>
                </div>

                <!-- Terverifikasi -->
                <div v-if="isKaryawanAuthenticated && karyawanData" class="text-center">
                    <div class="alert alert-success py-3 mb-3">
                        <i class="fas fa-check-circle me-2"></i>
                        <strong>Karyawan Terverifikasi</strong>
                    </div>
                    <div class="bg-light rounded p-3 text-start">
                        <div class="d-flex justify-content-between mb-2">
                            <span class="text-muted">Nama</span>
                            <span class="fw-semibold">{{ karyawanData?.nama || '-' }}</span>
                        </div>
                        <div class="d-flex justify-content-between">
                            <span class="text-muted">NIP</span>
                            <span class="fw-semibold">{{ karyawanData?.nip || '-' }}</span>
                        </div>
                    </div>
                    <button class="btn btn-outline-secondary btn-sm mt-3" @click="resetKaryawan">
                        <i class="ti ti-refresh me-1"></i>Ulangi Verifikasi
                    </button>
                </div>

                <!-- Ringkasan -->
                <div class="mt-4 p-3 bg-light rounded" v-if="draftReturn">
                    <h6 class="mb-3">Ringkasan Retur</h6>
                    <div class="d-flex justify-content-between mb-2">
                        <span class="text-muted">Invoice Retur</span>
                        <span class="fw-semibold font-monospace">{{ draftReturn.invoice_return }}</span>
                    </div>
                    <div class="d-flex justify-content-between mb-2">
                        <span class="text-muted">Total</span>
                        <span class="fw-semibold">Rp {{ new Intl.NumberFormat('id-ID').format(draftReturn.nominal) }}</span>
                    </div>
                    <div class="mt-2 alert alert-warning py-2 mb-0 small">
                        <i class="ti ti-alert-triangle me-1"></i>
                        Stok <strong>belum berubah</strong>. Akan diproses setelah karyawan scan sidik jari.
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" @click="resetKaryawan">
                    <i class="ti ti-x me-1"></i>Simpan sebagai Draft
                </button>
                <button type="button" class="btn btn-primary" @click="verifyReturn"
                        :disabled="!isKaryawanAuthenticated || isVerifying">
                    <span v-if="isVerifying" class="spinner-border spinner-border-sm me-2"></span>
                    <i v-else class="ti ti-send me-1"></i>
                    Verifikasi & Proses
                </button>
            </div>
        </Modal>

    </Parent>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, nextTick, watch } from 'vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import Parent from '../../Layout/Parent.vue';
import Modal from '../../../components/Modal.vue';
import useAPI from '../../../composables/api';
import { typeSupplier, splitNumber } from '../../../helpers/function';
import toast from '../../../helpers/notify';
import router from '../../../router';
import FingerprintSDK from '../../../helpers/FingerPrintSdk';
import { sessionStore } from '../../../stores/session';

const session = sessionStore();


const invoice_number = ref<string>('');
const purchase = ref<any>();
const notes = ref<string>('');

const { getResource, postResource, putResource, patchResource } = useAPI();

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

    const discount = item.quantity > 0 ? (Number(item.discount) / Number(item.quantity)) * quantity : 0;
    const total = (quantity * item.price) - discount;

    if (exist) {
        exist.quantity = quantity;
        exist.discount = discount;
        exist.total = total;
    } else {
        detailReturn.value.push({
            product_id: item.product_id,
            quantity: Number(quantity),
            price: item.price,
            discount: discount,
            sub_total: item.sub_total,
            total: total,
        });
    }
}



const searchInvoice = async () => {
    const response = await getResource('/purchase/' + invoice_number.value, true);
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


const saveRetur = async () => {
    const body = {
        purchase_id: purchase.value.id,
        nominal: computedTotalRetur.value,
        quantity: detailReturn.value.reduce((acc, item) => acc + item.quantity, 0),
        note: notes.value,
        details: detailReturn.value.filter((item) => item.quantity > 0).map((item) => {
            return {
                id: item.product_id,
                quantity: item.quantity,
                price: item.price,
                discount: item.discount,
                sub_total: item.sub_total,
                total: (item.quantity * item.price) - item.discount
            }
        })
    }

    let response: any;
    if(id.value) {
        response = await putResource('/purchase-return/' + id.value, body, true);
    } else {
        response = await postResource('/purchase-return', body, true);
    }
    if (response?.status == true) {
        draftReturn.value = response.data;
        toast.success('Draft retur dibuat: ' + (draftReturn.value.invoice_return || ''));

        // Open fingerprint modal
        await resetKaryawan();
        const modalEl = document.getElementById('modal-verify-karyawan-return');
        if (modalEl) {
            const modal = new (window as any).bootstrap.Modal(modalEl);
            modal.show();
        }
    }
}

// ============================
// Fingerprint Karyawan Logic
// ============================
const fingerprint = ref<any>(null);
const isKaryawanAuthenticating = ref(false);
const isKaryawanAuthenticated = ref(false);
const isScanning = ref(false);
const karyawanData = ref<any>(null);
const draftReturn = ref<any>(null);
const isVerifying = ref(false);

watch(
    () => session.fingerprint,
    (value) => {
        if (value && !isScanning.value) {
            handleKaryawanAuthentication();
        }
    }
);

const initiateKaryawanFingerprint = async () => {
    isKaryawanAuthenticating.value = true;
    isScanning.value = false;
    isKaryawanAuthenticated.value = false;
    karyawanData.value = null;
    if (fingerprint.value !== null) {
        await fingerprint.value.startCapture();
    } else {
        fingerprint.value = new FingerprintSDK();
        await fingerprint.value.startCapture();
    }
};

const handleKaryawanAuthentication = async () => {
    isScanning.value = true;
    const response = await postResource('/scan-fingerprint-karyawan', {
        fingerprint: session.getFingerprint,
    }, true);

    if (response?.status === true) {
        isKaryawanAuthenticated.value = true;
        isKaryawanAuthenticating.value = false;
        karyawanData.value = response.data;
        toast.success('Karyawan terverifikasi: ' + (karyawanData.value?.nama || '-'));
    } else {
        toast.error('Sidik jari karyawan tidak dikenali!');
        resetKaryawan();
    }

    session.clearFingerprint();
    await fingerprint.value?.stopCapture();
    isScanning.value = false;
};

const cancelScan = async () => {
    await fingerprint.value?.stopCapture();
    isKaryawanAuthenticating.value = false;
    isScanning.value = false;
    session.clearFingerprint();
};

const resetKaryawan = async () => {
    isKaryawanAuthenticated.value = false;
    isKaryawanAuthenticating.value = false;
    karyawanData.value = null;
    await fingerprint.value?.stopCapture();
    session.clearFingerprint();
};

const verifyReturn = async () => {
    if (!isKaryawanAuthenticated.value || !karyawanData.value) {
        toast.error('Verifikasi karyawan terlebih dahulu!');
        return;
    }
    if (!draftReturn.value?.id) {
        toast.error('Draft retur tidak ditemukan');
        return;
    }

    isVerifying.value = true;
    const response = await patchResource(`/purchase-return/${draftReturn.value.id}/verify`, {
        karyawan_id: karyawanData.value.id,
    }, true);
    isVerifying.value = false;

    if (response?.status) {
        toast.success('Retur berhasil diverifikasi!');
        await clearData();
        draftReturn.value = null;
        await resetKaryawan();

        const modalEl = document.getElementById('modal-verify-karyawan-return');
        if (modalEl) {
            const modal = (window as any).bootstrap.Modal.getInstance(modalEl);
            modal?.hide();
        }

        router.push({ name: 'Purchase Return' });
    } else {
        toast.error(response?.message || 'Verifikasi gagal');
    }
}

const computedSessionStorage = computed(() => {
    const session = sessionStorage.getItem('purchase_return');
    if (session) {
        return JSON.parse(session);
    }
    return null;
});

const id = ref<string>('');

onMounted(() => {
    if (fingerprint.value === null) {
        fingerprint.value = new FingerprintSDK();
    }

    const session = computedSessionStorage.value;
    if (session) {
        id.value = session.id;
        purchase.value = session?.purchase;
        detailReturn.value = session?.details?.map((item: any) => {
            return {
                product_id: item.product_id,
                quantity: Number(item.quantity),
                price: item.price,
                discount: item.discount,
                sub_total: item.sub_total,
                total: item.total
            }
        });
        notes.value = session?.note;
        invoice_number.value = session?.purchase?.invoice_number;
        nextTick(() => {
            detailReturn.value?.map((item: any) => {
                const element = document.getElementById('input-product-return' + item.product_id);
                if (element) {
                    element.setAttribute('value', item.quantity);
                }
            })
        })
    }
}); 




</script>
