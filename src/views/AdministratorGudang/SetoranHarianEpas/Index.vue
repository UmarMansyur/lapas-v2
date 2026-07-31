<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import DataTable from '../../../components/DataTable.vue';
import Modal from '../../../components/Modal.vue';
import { sessionStore } from '../../../stores/session';
import * as yup from 'yup';
import { useField, useForm } from 'vee-validate';
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { convertToNumber, toIDR } from '../../../helpers/function';
import useAPI from '../../../composables/api';
import toast from '../../../helpers/notify';
import { useQueryClient } from '@tanstack/vue-query';
import FingerprintSDK from '../../../helpers/FingerPrintSdk';
import DailyStockSnapshotCard from '../../../components/DailyStockSnapshotCard.vue';

const { meta, data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['setoran-cabang-finger'], '/setoran-cabang-finger');

const session = sessionStore();

const schema = yup.object().shape({
    outlet_id: yup.number().required(),
    nominal: yup.string().required(),
});

const { meta: metaForm } = useForm({
    initialValues: {
        outlet_id: '',
        nominal: '',
    },
    validationSchema: schema,
});

const { value: outlet_id } = useField<number>('outlet_id');
const { value: nominal } = useField<string>('nominal');

const inputNominal = computed({
  get: () => nominal.value,
  set: (value: any) => {
    nominal.value = toIDR(value);
  },
});

const { postResource } = useAPI();

const queryClient = useQueryClient();
const stockSnapshot = ref({
    ready: false,
    existing: false,
    loading: false,
    detailCount: 0,
    totalStock: 0,
    totalAsset: 0,
});

// ============================
// Fingerprint Karyawan Logic
// ============================
const fingerprint = ref<any>(null);
const isKaryawanAuthenticating = ref(false);
const isKaryawanAuthenticated = ref(false);
const isScanning = ref(false);
const karyawanData = ref<any>(null);

const verifyNip = ref('');
const verifyPassword = ref('');
const isVerifyingPassword = ref(false);

onMounted(() => {
    if (fingerprint.value === null) {
        fingerprint.value = new FingerprintSDK();
    }
});

onUnmounted(async () => {
    await fingerprint.value?.stopCapture();
    fingerprint.value = null;
});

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

const handlePasswordAuthentication = async () => {
    isVerifyingPassword.value = true;
    const response = await postResource('/verify-supervisor-auth', {
        type: 'password',
        nip: verifyNip.value,
        password: verifyPassword.value
    }, true);
    isVerifyingPassword.value = false;

    if (response?.status) {
        isKaryawanAuthenticated.value = true;
        karyawanData.value = response.data;
        verifyPassword.value = '';
        toast.success('Karyawan terverifikasi: ' + (karyawanData.value?.nama || '-'));
    } else {
        toast.error(response?.message || 'NIP atau kata sandi salah!');
    }
};

const resetKaryawan = async () => {
    isKaryawanAuthenticated.value = false;
    isKaryawanAuthenticating.value = false;
    karyawanData.value = null;
    verifyPassword.value = '';
    await fingerprint.value?.stopCapture();
    session.clearFingerprint();
};

// ============================
// Open Modal / Save Logic
// ============================
const openVerifyModal = () => {
    if (!stockSnapshot.value.ready) {
        toast.error('Snapshot stok outlet belum siap. Periksa kembali inventory cabang.');
        return;
    }

    // Reset fingerprint state ketika modal dibuka
    resetKaryawan();
    // Trigger bootstrap modal
    const modalEl = document.getElementById('modal-verify-karyawan');
    if (modalEl) {
        // @ts-ignore
        const modal = new bootstrap.Modal(modalEl);
        modal.show();
    }
};

const isSaving = ref(false);

const trySave = async () => {
    if (!isKaryawanAuthenticated.value || !karyawanData.value) {
        toast.error('Verifikasi karyawan terlebih dahulu!');
        return;
    }

    isSaving.value = true;
    const response = await postResource('/setoran-cabang-finger', {
        outlet_id: outlet_id.value,
        nominal: convertToNumber(nominal.value),
        karyawan_id: karyawanData.value.id,
    }, true);
    isSaving.value = false;

    if(response?.status === true) {
        toast.success(
            response.stock_report?.was_created
                ? 'Setoran finger dan snapshot stok harian berhasil disimpan'
                : 'Setoran finger berhasil; snapshot stok hari ini sudah tersimpan'
        );
        queryClient.invalidateQueries({ queryKey: ['setoran-cabang-finger'] });
        outlet_id.value = 0;
        nominal.value = '';
        await resetKaryawan();
        // Close modal
        const modalEl = document.getElementById('modal-verify-karyawan');
        if (modalEl) {
            // @ts-ignore
            const modal = bootstrap.Modal.getInstance(modalEl);
            modal?.hide();
        }
    }
}

// ============================
// Saldo Computation
// ============================
const kasCabang = ref(0);
const hutangCabang = ref(0);

const getSaldo = computed(() => {
    const outlet = meta.value.outlets?.find((outlet: any) => outlet.id === outlet_id.value);
    if (outlet) {
        kasCabang.value = outlet.outlet_balances.find((item: any) => item.account_id === 4)?.nominal || 0;
        hutangCabang.value = outlet.outlet_balances.find((item: any) => item.account_id === 3)?.nominal || 0;
    }
    return {
        kasCabang: kasCabang.value,
        hutangCabang: hutangCabang.value,
    }
});

const isDisabled = ref(true);
const calculateTotal = () => {
    kasCabang.value = getSaldo.value.kasCabang || 0;
    hutangCabang.value = getSaldo.value.hutangCabang || 0;
    const nominalValue = convertToNumber(nominal.value) || 0;
    kasCabang.value -= nominalValue;
    hutangCabang.value -= nominalValue;
    // jika kas minus atau hutang minus maka disable button
    isDisabled.value = kasCabang.value < 0;
    hutangCabang.value = hutangCabang.value < 0 ? 0 : hutangCabang.value;
}

// watch outlet_id and nominal
watch([outlet_id, nominal], () => {
    kasCabang.value = getSaldo.value.kasCabang || 0;
    hutangCabang.value = getSaldo.value.hutangCabang || 0;
    const nominalValue = convertToNumber(nominal.value) || 0;
    kasCabang.value -= nominalValue;
    hutangCabang.value -= nominalValue;
    // jika kas minus atau hutang minus maka disable button
    isDisabled.value = kasCabang.value < 0;
    hutangCabang.value = hutangCabang.value < 0 ? 0 : hutangCabang.value;
});

</script>

<template>
    <Parent>
        <BreadCrumb title="Setoran Harian Cabang Finger" subtitle="Data Setoran Harian Cabang Finger"></BreadCrumb>

        <!-- Modal Verifikasi Karyawan -->
        <Modal modal_id="modal-verify-karyawan" title="Verifikasi Karyawan" modalClass="modal-md" :static="true">
            <div class="modal-body">
                <ul class="nav nav-pills mb-3 d-flex justify-content-center" id="pills-tab-epas" role="tablist">
                    <li class="nav-item" role="presentation">
                        <button class="nav-link active" id="pills-fingerprint-epas-tab" data-bs-toggle="pill" data-bs-target="#pills-fingerprint-epas" type="button" role="tab" @click="initiateKaryawanFingerprint">Sidik Jari</button>
                    </li>
                    <li class="nav-item" role="presentation">
                        <button class="nav-link" id="pills-password-epas-tab" data-bs-toggle="pill" data-bs-target="#pills-password-epas" type="button" role="tab" @click="cancelScan">Kata Sandi</button>
                    </li>
                </ul>

                <div class="tab-content" id="pills-tabContentEpas">
                    <!-- Fingerprint Tab -->
                    <div class="tab-pane fade show active" id="pills-fingerprint-epas" role="tabpanel">
                        <div class="text-center mb-4">
                            <div class="bg-light rounded-circle d-inline-flex justify-content-center align-items-center mb-3"
                                 style="width: 80px; height: 80px;">
                                <i class="fas fa-fingerprint fa-3x" 
                                   :class="isKaryawanAuthenticated ? 'text-success' : isKaryawanAuthenticating ? 'text-primary fingerprint-animation' : 'text-muted'"></i>
                            </div>
                            <h6 class="mb-1">Verifikasi Identitas Penyetor</h6>
                            <p class="text-muted small mb-0">
                                Scan sidik jari karyawan yang melakukan setoran untuk verifikasi.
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
                    </div>

                    <!-- Password Tab -->
                    <div class="tab-pane fade" id="pills-password-epas" role="tabpanel">
                        <div class="mb-3">
                            <label class="form-label">NIP Karyawan</label>
                            <input type="text" class="form-control" v-model="verifyNip" placeholder="Masukkan NIP" />
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Kata Sandi</label>
                            <input type="password" class="form-control" v-model="verifyPassword" placeholder="Masukkan Kata Sandi" @keyup.enter="handlePasswordAuthentication" />
                        </div>
                        <div class="text-center">
                            <button class="btn btn-primary px-4" @click="handlePasswordAuthentication" :disabled="!verifyNip || !verifyPassword || isVerifyingPassword">
                                <span v-if="isVerifyingPassword" class="spinner-border spinner-border-sm me-2"></span>
                                <i v-else class="ti ti-check me-2"></i> Verifikasi
                            </button>
                        </div>
                    </div>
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
                        <div class="d-flex justify-content-between mb-2">
                            <span class="text-muted">NIP</span>
                            <span class="fw-semibold">{{ karyawanData?.nip || '-' }}</span>
                        </div>
                    </div>
                    <button class="btn btn-outline-secondary btn-sm mt-3" @click="resetKaryawan">
                        <i class="ti ti-refresh me-1"></i>Ulangi Verifikasi
                    </button>
                </div>

                <!-- Ringkasan setoran -->
                <div class="mt-4 p-3 bg-light rounded" v-if="isKaryawanAuthenticated">
                    <h6 class="mb-3">Ringkasan Setoran</h6>
                    <div class="d-flex justify-content-between mb-2">
                        <span class="text-muted">Cabang</span>
                        <span class="fw-semibold">{{ meta.outlets?.find((o: any) => o.id === outlet_id)?.name || '-' }}</span>
                    </div>
                    <div class="d-flex justify-content-between mb-2">
                        <span class="text-muted">Nominal Setoran</span>
                        <span class="fw-semibold">Rp. {{ toIDR(convertToNumber(nominal)) }}</span>
                    </div>
                    <div class="d-flex justify-content-between mb-2">
                        <span class="text-muted">Snapshot Stok</span>
                        <span class="fw-semibold">{{ stockSnapshot.detailCount }} produk</span>
                    </div>
                    <div class="d-flex justify-content-between mb-2">
                        <span class="text-muted">Total Aset Stok</span>
                        <span class="fw-semibold">
                            Rp. {{ new Intl.NumberFormat('id-ID').format(stockSnapshot.totalAsset) }}
                        </span>
                    </div>
                    <div class="d-flex justify-content-between">
                        <span class="text-muted">Penerima</span>
                        <span class="fw-semibold">{{ session.user?.username }}</span>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" @click="resetKaryawan">
                    <i class="ti ti-x me-1"></i>Batal
                </button>
                <button type="button" class="btn btn-primary" @click="trySave" 
                        :disabled="!isKaryawanAuthenticated || isSaving">
                    <span v-if="isSaving" class="spinner-border spinner-border-sm me-2"></span>
                    <i v-else class="ti ti-device-floppy me-1"></i>
                    {{ isSaving ? 'Menyimpan...' : 'Simpan Setoran' }}
                </button>
            </div>
        </Modal>

        <div class="card">
            <div class="card-body">
                <div class="row">
                    <div class="col-md-6 mb-3">
                        <label for="date" class="form-label">Tanggal Setoran</label>
                        <input type="date" id="date" class="form-control" :value="new Date().toISOString().substr(0, 10)" disabled/>
                    </div>
                    <div class="col-md-6 mb-3">
                        <label for="date" class="form-label">Penerima</label>
                        <input type="text" id="date" class="form-control" placeholder="Penerima" disabled :value="session.user?.username"/>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6 mb-3">
                        <label for="outlet" class="form-label">Pilih Cabang</label>
                        <select id="outlet" class="form-select" v-model="outlet_id">
                            <option value="" disabled>Pilih Cabang</option>
                            <option v-for="outlet in meta.outlets" :key="outlet.id" :value="outlet.id">
                                {{ outlet.name }}
                            </option>
                        </select>
                    </div>
                    <div class="col-md-6 mb-3">
                        <label for="nominal" class="form-label">Jumlah Setoran</label>
                        <input type="text" id="nominal" class="form-control" placeholder="Jumlah Setoran" v-model="inputNominal" @input="calculateTotal" @change="calculateTotal"/>
                    </div>
                    <div class="col-md-12">
                        <div class="bg-secondary p-3 rounded">
                            <div class="d-flex justify-content-between align-items-center">
                                <div>
                                    <h5 class="mb-0 fs-20 mb-3 text-white ">Hutang Usaha</h5>
                                    <p class="mb-0 fs-19 fw-semibold">
                                        Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(hutangCabang) }}
                                    </p>
                                </div>
                                <div>
                                    <h5 class="mb-0 fs-20 mb-3 text-white">Sisa Kas Cabang</h5>
                                    <p class="mb-0 fs-19 fw-semibold">Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(kasCabang) }}</p>
                                </div>
                                <div>
                                    <button
                                        type="button"
                                        class="btn btn-primary"
                                        @click="openVerifyModal"
                                        :disabled="isDisabled || isLoading || !metaForm.valid || !stockSnapshot.ready || stockSnapshot.loading"
                                    >
                                        <i class="ti ti-fingerprint me-1"></i>
                                        Tambah Setoran
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <DailyStockSnapshotCard
            :outlet-id="outlet_id"
            @state-change="stockSnapshot = $event"
        />
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'created_at', label: 'Tanggal Setoran', sort: 'created_at' },
                { key: 'username', label: 'Penerima', sort: 'username' },
                { key: 'outlet_name', label: 'Cabang', sort: 'outlet_name' },
                { key: 'piutang', label: 'Hutang', sort: 'piutang' },
                { key: 'nominal', label: 'Total Setoran', sort: 'nominal' },
                { key: 'sisa_piutang', label: 'Sisa Hutang', sort: 'sisa_piutang' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>
                    {{ new Date(item.created_at).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'long',
                        day: '2-digit',
                    }) }}
                </td>
                <td>{{ item.username }}</td>
                <td>{{ item.outlet_name }}</td>
                <td v-if="item.piutang === null || item.piutang === 0">-</td>
                <td v-else>Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item.piutang || 0) }}</td>
                <td>Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item.nominal || 0) }}</td>
                <td v-if="item.sisa_piutang === null || item.sisa_piutang === 0">-</td>
                <td v-else>Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item.sisa_piutang || 0) }}</td>
            </tr>
        </DataTable>
    </Parent>
</template>

<style scoped>
.fingerprint-animation {
    animation: pulse 1.5s infinite;
}

@keyframes pulse {
    0% { opacity: 0.6; }
    50% { opacity: 1; }
    100% { opacity: 0.6; }
}
</style>
