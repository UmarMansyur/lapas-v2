<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import Parent from '../../Layout/Parent.vue';
import { useRoute } from 'vue-router';
import useAPI from '../../../composables/api';
import { sessionStore } from '../../../stores/session';
import FingerprintSDK from '../../../helpers/FingerPrintSdk';
import toast from '../../../helpers/notify';
import { convertToNumber, toIDR, validateInput } from '../../../helpers/function';
import router from '../../../router';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import axios from 'axios';
import Sweet from '../../../helpers/SweetAlert2';
const saldo = ref<any>();
const data = ref<any>({
    voucher: '',
    description: '',
    transactionType: '',
    transactionDate: '',
    nominal: 0,
    danaMasuk: 0,
    jumlahPenarikan: 0
});

const { getResource, baseURL, printerURL, postResource } = useAPI();

const loadData = async () => {
    const params = useRoute().params;
    const response = await getResource(`/posted-transaction/${params.id}`, true);
    data.value = response.data.data;
    saldo.value = response.data.saldo;
}


const fingerprint = ref<any>(null);
const session = sessionStore();

onMounted(async () => {
    await loadData();
    if (fingerprint.value === null) {
        fingerprint.value = new FingerprintSDK();
        await fingerprint.value.startCapture();
        // Asumsikan: data.value.nominal adalah total saldo yang tersedia
        let pajak = 0.05;
        let saldo = data.value.nominal;

        maksimalPencairan.value = saldo / (1 + pajak);
        maksimalPencairan.value = Math.floor(maksimalPencairan.value / 5000) * 5000;


    }
});


const isScanning = ref(false);
watch(session, (value) => {
    if (value && !isScanning.value) {
        handleAuthentication();
    }
})

const userData = ref<any>(null);

const handleAuthentication = async () => {
    isScanning.value = true;
    if (session.getFingerprint === null) {
        return;
    }
    if (session.getFingerprint === '') {
        cancel();
        return;
    }
    const response = await postResource('/scan-fingerprint', { fingerprint: session.getFingerprint }, true);
    if (response?.status === true) {
        userData.value = response.data;
        userData.value.photo = baseURL + '/storage/' + userData.value.photo;
        toast.success('Autentikasi berhasil!');

    } else {
        toast.error('Data sidik jari tidak ditemukan!');
        cancel();
        return;
    }
};

const adminPenarikan = ref<any>(0);
const nominalPembulatan = ref<any>(0);
const jumlahPenarikan = ref<any>(0);
const jumlahPencairan = ref<any>(0);
const jumlahTopUp = ref<any>(0);
const maksimalPencairan = ref<any>(0);
const sisaPenarikan = ref<any>(0);

const handleCalculate = (e: Event) => {
    validateInput(e);
    jumlahPencairan.value = convertToNumber(jumlahPencairan.value);
    if (isNaN(Number(jumlahPencairan.value))) {
        jumlahPencairan.value = 0;
    }
    if (isNaN(Number(jumlahTopUp.value))) {
        jumlahTopUp.value = 0;
    }
    adminPenarikan.value = (jumlahPencairan.value * 5) / 100;
    nominalPembulatan.value = (Number(jumlahPencairan.value) - adminPenarikan.value) % 5000;
    jumlahPenarikan.value = jumlahPencairan.value + (adminPenarikan.value + nominalPembulatan.value);
    sisaPenarikan.value = Number(data.value.nominal) - jumlahPenarikan.value;
    if(sisaPenarikan.value < 0) {
        sisaPenarikan.value = 0;
        jumlahPenarikan.value = 0;
        jumlahPencairan.value = 0;
        adminPenarikan.value = 0;
        nominalPembulatan.value = 0;
        toast.error('Sisa penarikan tidak boleh kurang dari nol!');
    }
}


const cancel = async () => {
    if (fingerprint.value) {
        fingerprint.value.stopCapture();
        fingerprint.value = null;
    }
    userData.value = null;
}

const inputPencairan = computed({
    get: () => jumlahPencairan.value,
    set: (value: any) => {
        jumlahPencairan.value = toIDR(value);
    },
});

const initiateFingerprint = async () => {
    isScanning.value = false;
    if (fingerprint.value !== null) {
        await fingerprint.value.startCapture();
    } else {
        fingerprint.value = new FingerprintSDK();
        await fingerprint.value.startCapture();
    }
}

onUnmounted(() => {
    if (fingerprint.value) {
        fingerprint.value.stopCapture();
        fingerprint.value = null;
        session.setFingerprint('');
    }
});

const isPrint = ref(false);


const trySave = async () => {
    if(jumlahPencairan.value == 0) {
        Sweet.confirm("Transaksi ini ditarik Rp. 0. Apakah anda yakin ingin melanjutkan?", saveLogic);
    } else {
        await saveLogic();
    }
}

const saveLogic = async () => {
    if (!userData.value) {
        toast.error('Silahkan scan sidik jari anda!');
        return;
    }
    if (jumlahPencairan.value > data.value.nominal) {
        toast.error('Jumlah pencairan tidak boleh lebih dari nominal!');
        return;
    }
    // 'prisoner_id' => 'required|integer',
    //             'nominal' => 'required|numeric',
    //             'voucher_number' => 'required|string|max:255',
    //             'nominal_pembulatan' => 'nullable|numeric',
    const body = {
        prisoner_id: userData.value.id,
        nominal: convertToNumber(jumlahPencairan.value) + convertToNumber(adminPenarikan.value),
        voucher_number: data.value.voucher_number,
        nominal_pembulatan: nominalPembulatan.value,
        admin_fee: adminPenarikan.value,
    };
    const response = await postResource(`/posted-transaction/${data.value.id}/save`, body, true);
    if (response.status === true) {
        if (isPrint.value === true) {
            await axios.post(printerURL + '/withdraw.php', {
                registration_number: response.data.registration_number,
                name: response.data.name,
                biaya_admin: adminPenarikan.value,
                nominal_pembulatan: nominalPembulatan.value,
                nominal: jumlahPencairan.value,
                cashier: session.user?.username
            });
        }
        toast.success('Transaksi berhasil!');
        setTimeout(() => {
            router.push('/post-transaction');
        }, 2000);
    } else {
        toast.error('Transaksi gagal!');
    }
    session.setFingerprint('');
    userData.value = null;
    if (fingerprint.value) {
        fingerprint.value.stopCapture();
        fingerprint.value = null;
    }
    data.value = {
        voucher: '',
        description: '',
        transactionType: '',
        transactionDate: '',
        nominal: 0,
        danaMasuk: 0,
        jumlahPenarikan: 0
    };
    saldo.value = 0;
    adminPenarikan.value = 0;
    nominalPembulatan.value = 0;
    jumlahPenarikan.value = 0;
    jumlahPencairan.value = 0;
    jumlahTopUp.value = 0;
    inputPencairan.value = 0;
    isScanning.value = false;
}


</script>

<template>
    <Parent>
        <BreadCrumb title="Debit Transaksi" subtitle="Manajemen Debit Transaksi">
            <div class="page-btn">
                <div class="btn btn-secondary" type="button" @click="$router.push('/post-transaction')">
                    <i class="ti ti-arrow-back"></i> Kembali
                </div>
            </div>
        </BreadCrumb>
        <div class="row">
            <div class="col-md-12">
                <div class="card">
                    <div class="card-body h-100">
                        <div class="row mb-3">
                            <div class="col-md-3">
                                <label for="voucher" class="col-form-label ">No. Voucher:</label>
                            </div>
                            <div class="col-md-9">
                                <input type="text" class="form-control" id="voucher" v-model="data.voucher_number"
                                    readonly disabled />
                            </div>
                        </div>
                        <div class="row mb-3">
                            <div class="col-md-3">
                                <label for="description" class="col-form-label">Deskripsi Transaksi:</label>
                            </div>
                            <div class="col-md-9">
                                <textarea type="text" class="form-control" id="description" rows="3"
                                    v-model="data.description" disabled></textarea>
                            </div>
                        </div>
                        <div class="row mb-3">
                            <div class="col-md-3">
                                <label for="description" class="col-form-label">Jenis Transaksi:</label>
                            </div>
                            <div class="col-md-9">
                                <input type="text" class="form-control" id="description" value="Dana Masuk" disabled />
                            </div>
                        </div>
                        <div class="row mb-3">
                            <div class="col-md-3">
                                <label for="tanggal" class="col-form-label">Tanggal Transaksi:</label>
                            </div>
                            <div class="col-md-9">
                                <input type="text" class="form-control" id="tanggal"
                                    :value="new Date().toLocaleDateString('id-ID')" readonly disabled />
                            </div>
                        </div>
                        <div class="row mb-3">
                            <div class="col-md-3">
                                <label for="nominal" class="col-form-label">Nominal Transaksi:</label>
                            </div>
                            <div class="col-md-9">
                                <input type="text" class="form-control" id="nominal"
                                    :value="new Number(data.nominal).toLocaleString('id-ID')" readonly disabled />
                            </div>
                        </div>
                        <div class="row">
                            <div class="col-md-4">
                                <div class="mb-3">
                                    <div class="rounded-3 p-3 d-flex justify-content-center align-items-center flex-column"
                                        v-if="!userData">
                                        <img src="/assets/img/fingerprint.svg" class="img-thumbnail" alt="..."
                                            width="300px" />
                                        <div class="text-center mt-3">
                                            <h5 class="text-center">Scan Sidik Jari</h5>
                                            <p class="text-center">Silahkan scan sidik jari anda untuk melanjutkan
                                                transaksi</p>
                                            <div class="d-flex justify-content-center">
                                                <button type="button" class="btn btn-primary"
                                                    @click="initiateFingerprint">
                                                    <i class="ti ti-fingerprint"></i> Scan Sidik Jari
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="rounded-3 p-3 d-flex justify-content-center align-items-center flex-column"
                                        v-else>
                                        <div style="width: 300px; height: 300px; overflow: hidden;"
                                            class="rounded-3 p-3 border border-2 border-primary d-flex justify-content-center align-items-center flex-column">
                                            <img :src="userData.photo" alt="..." width="300px" />
                                        </div>
                                        <div class="text-center mt-3">
                                            <h5 class="text-center fs-14">Selamat Datang {{ userData.name }}</h5>
                                            <p class="text-center fs-12">Silahkan lanjutkan transaksi</p>
                                            <div class="d-flex justify-content-center">
                                                <button type="button" class="btn btn-danger" @click="cancel">
                                                    <i class="ti ti-x"></i> Batalkan
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                </div>
                            </div>
                            <div class="col-md-8">
                                <div class="row mb-3">
                                    <div class="col-md-3">
                                        <label for="tanggal" class="col-form-label ">Tanggal:</label>
                                    </div>
                                    <div class="col-md-9">
                                        <input type="text" class="form-control" id="voucher" readonly disabled
                                            :value="new Date().toLocaleDateString('id-ID')" />
                                    </div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-md-3">
                                        <label for="nominal" class="col-form-label">Dana Masuk:</label>
                                    </div>
                                    <div class="col-md-9">
                                        <div class="input-group">
                                            <span class="input-group-text">Rp.</span>
                                            <input type="text" class="form-control" id="nominal"
                                                :value="new Number(data.nominal).toLocaleString('id-ID')" readonly
                                                disabled />

                                        </div>
                                    </div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-md-3">
                                        <label for="nominal" class="col-form-label">Maksimal Penarikan:</label>
                                    </div>
                                    <div class="col-md-9">
                                        <div class="input-group">
                                            <span class="input-group-text">Rp.</span>
                                            <input type="text" class="form-control" id="nominal"
                                                :value="new Number(maksimalPencairan).toLocaleString('id-ID')" readonly
                                                disabled />

                                        </div>
                                    </div>
                                </div>
                                <hr class="dash" />
                                <div class="row mb-3">
                                    <div class="col-md-3">
                                        <label for="jumlah-pencairan" class="col-form-label">Nominal Pencairan: <span
                                                class="text-danger">*</span></label>
                                    </div>
                                    <div class="col-md-9">
                                        <div class="input-group">
                                            <span class="input-group-text">Rp.</span>
                                            <input type="text" class="form-control" id="jumlah-pencairan"
                                                v-model="inputPencairan" @input="handleCalculate" required />
                                        </div>
                                    </div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-md-3">
                                        <label for="jumlah-pencairan" class="col-form-label">Biaya Layanan(5%):</label>
                                    </div>
                                    <div class="col-md-9">
                                        <div class="input-group">
                                            <span class="input-group-text">Rp.</span>
                                            <input type="text" class="form-control" id="biaya-layanan" readonly disabled
                                                :value="new Number(adminPenarikan).toLocaleString('id-ID')" />
                                        </div>
                                    </div>
                                </div>
                                <!-- <div class="row mb-3">
                                    <div class="col-md-3">
                                        <label for="jumlah-pencairan" class="col-form-label">Nominal Pembulatan:</label>
                                    </div>
                                    <div class="col-md-9">
                                        <div class="input-group">
                                            <span class="input-group-text">Rp.</span>
                                            <input type="text" class="form-control" id="biaya-layanan" readonly disabled
                                                :value="new Number(nominalPembulatan).toLocaleString('id-ID')" />
                                        </div>
                                    </div>
                                </div> -->
                                <div class="row mb-3">
                                    <div class="col-md-3">
                                        <label for="jumlah-pencairan" class="col-form-label">Jumlah Total
                                            Penarikan:</label>
                                    </div>
                                    <div class="col-md-9">
                                        <div class="input-group">
                                            <span class="input-group-text">Rp.</span>
                                            <input type="text" class="form-control" id="jumlah-pencairan"
                                                :value="new Number(jumlahPenarikan).toLocaleString('id-ID')"
                                                @input="handleCalculate" inputmode="numeric" pattern="\d*" disabled />
                                        </div>
                                    </div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-md-3">
                                        <label for="jumlah-pencairan" class="col-form-label">Jumlah Diterima:</label>
                                    </div>
                                    <div class="col-md-9">
                                        <div class="input-group">
                                            <span class="input-group-text">Rp.</span>
                                            <input type="text" class="form-control" id="jumlah-pencairan"
                                                :value="new Number(jumlahPencairan).toLocaleString('id-ID')"
                                                @input="handleCalculate" inputmode="numeric" pattern="\d*" disabled />
                                        </div>
                                    </div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-md-3">
                                        <label for="jumlah-pencairan" class="col-form-label">Sisa Penarikan:</label>
                                    </div>
                                    <div class="col-md-9">
                                        <div class="input-group">
                                            <span class="input-group-text">Rp.</span>
                                            <input type="text" class="form-control" id="jumlah-pencairan"
                                                :value="new Number(sisaPenarikan).toLocaleString('id-ID')"
                                                @input="handleCalculate" inputmode="numeric" pattern="\d*" disabled />
                                        </div>
                                        <small>Setiap transaksi yang memiliki sisa penarikan akan diakumulasikan
                                            ke dalam saldo penarik</small>
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="col-md-12">
                                        <!-- Toogle cetak sruk -->
                                        <div class="form-check form-switch mb-3 d-flex justify-content-end">
                                            <input class="form-check input-switch" type="checkbox"
                                                id="flexSwitchCheckDefault" v-model="isPrint" />
                                            <label class="form-check-label" for="flexSwitchCheckDefault">Cetak
                                                Struk</label>
                                        </div>
                                    </div>
                                    <div class="col-md-12">
                                        <div
                                            class="bg bg-info d-flex justify-content-between gap-1 flex-column py-3 rounded px-2">
                                            <div class="d-flex justify-content-between gap-3">
                                                <h6 class="text-white fs-20">Saldo Akhir Post Transaksi:</h6> <span
                                                    class="pf pf-gratipay-sign">
                                                    Rp. {{ new
                                                        Intl.NumberFormat('id-ID', {
                                                            style: 'decimal',
                                                            currency: 'IDR'
                                                        }).format(saldo) }}
                                                </span>
                                            </div>
                                        </div>
                                        <div class="row">

                                            <div class="col-md-12 mt-3 d-flex justify-content-end">
                                                <div class="d-flex">
                                                    <button type="button" class="btn btn-light me-2">
                                                        <i class="ti ti-x"></i> <span>Batal</span>
                                                    </button>
                                                    <button type="button" class="btn btn-primary"
                                                        :disabled="!userData || jumlahPencairan > data.nominal"
                                                        @click="trySave">
                                                        <i class="ti ti-send"></i> <span>Simpan</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </Parent>
</template>