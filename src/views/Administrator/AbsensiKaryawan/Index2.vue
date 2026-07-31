<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import ModalKaryawan from './ModalBlock.vue';
import { ref, onMounted } from 'vue';
import toast from '../../../helpers/notify';
import useAPI from '../../../composables/api';

const karyawan = ref<any>({});


const clearKaryawan = () => {
    karyawan.value = {
        nama: '',
        jenis_kelamin: '',
        tanggal_lahir: '',
        status: '',
        alamat: '',
        nip: '',
        id: ''
    };
}

const dateRange = ref<any>([]);
const attendanceData = ref<any>({});

const filterDate = () => {
    if (dateRange.value === null || dateRange.value.length === 0) {
        loadAttendanceData();
        return;
    }
    const startDate = dateRange.value[0].toLocaleDateString('en-CA');
    const endDate = dateRange.value[1].toLocaleDateString('en-CA');
    loadAttendanceData(startDate, endDate);
};

const { baseURL } = useAPI();

const loadAttendanceData = async (startDate?: string, endDate?: string) => {
    try {
        let url = `${baseURL}/api/kehadiran-karyawan-list`;
        if (startDate && endDate) {
            url += `?start_date=${startDate}&end_date=${endDate}`;
        }
        
        const response = await fetch(url);
        const result = await response.json();
        
        if (result.status) {
            attendanceData.value = result.data;
        }
    } catch (error) {
        console.error('Error loading attendance data:', error);
        toast.error('Gagal memuat data kehadiran');
    }
};

const exportData = () => {
    if (!dateRange.value || dateRange.value.length === 0) {
        toast.error('Silahkan pilih rentang tanggal terlebih dahulu!');
        return;
    }
    const startDate = dateRange.value[0].toLocaleDateString('en-CA');
    const endDate = dateRange.value[1].toLocaleDateString('en-CA');
    const params = new URLSearchParams({
        start_date: startDate,
        end_date: endDate
    });
    const url = new URL(`${baseURL}/api/kehadiran/export`);
    url.search = params.toString();
    window.open(url.toString(), '_blank');
};

const getStatusClass = (status: string) => {
    switch (status) {
        case 'Hadir':
            return 'badge bg-success';
        case 'Tidak Hadir':
            return 'badge bg-danger';
        case 'Tidak Lengkap':
            return 'badge bg-warning';
        default:
            return 'badge bg-secondary';
    }
};

const formatWorkingHours = (hours: number) => {
    if (hours === 0) return '-';
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h}j ${m}m`;
};

onMounted(() => {
    // Load initial data if needed
    loadAttendanceData();
});
</script>


<template>
    <Parent>
        <BreadCrumb title="Rekap Kehadiran" subtitle="Laporan & Evaluasi Kehadiran Karyawan">
            <div class="page-btn gap-2 d-flex">
                <RouterLink to="/karyawan/presence/add" class="btn btn-primary shadow-sm rounded-pill px-3">
                    <i class="ti ti-circle-plus me-1"></i>
                    Input Manual
                </RouterLink>
                <button type="button" class="btn btn-success shadow-sm rounded-pill px-3" @click="exportData">
                    <i class="ti ti-file-export me-1"></i>
                    Export Excel
                </button>
                <ModalKaryawan :nama="karyawan.nama" :jenis_kelamin="karyawan.jenis_kelamin"
                    :tanggal_lahir="karyawan.tanggal_lahir" :status="karyawan.status" :alamat="karyawan.alamat"
                    :nip="karyawan.nip" :id="karyawan.id" @refresh-value="clearKaryawan"></ModalKaryawan>
            </div>
        </BreadCrumb>

        <!-- Filter Bar -->
        <div class="row mb-4">
            <div class="col-12">
                <div class="card border-0 shadow-sm rounded-4">
                    <div class="card-body p-4">
                        <div class="row align-items-center">
                            <div class="col-md-auto mb-3 mb-md-0">
                                <div class="d-flex align-items-center">
                                    <div class="bg-primary-subtle text-primary rounded-circle d-flex align-items-center justify-content-center me-3" style="width: 48px; height: 48px;">
                                        <i class="ti ti-calendar-search fs-4"></i>
                                    </div>
                                    <div>
                                        <h6 class="mb-0 fw-bold">Filter Periode</h6>
                                        <p class="text-muted small mb-0">Tentukan rentang tanggal rekapitulasi</p>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-4 ms-auto mb-3 mb-md-0">
                                <VueDatePicker v-model="dateRange" 
                                    :range="true" 
                                    placeholder="Pilih rentang tanggal" 
                                    :enable-time-picker="false"
                                    autoApply
                                    @change="filterDate"
                                    class="modern-datepicker" />
                            </div>
                            <div class="col-md-auto d-flex gap-2">
                                <button type="button" class="btn btn-primary px-4 rounded-3" @click="filterDate">
                                    <i class="ti ti-search me-1"></i> Terapkan
                                </button>
                                <button type="button" class="btn btn-light px-3 rounded-3" @click="dateRange = []; filterDate();" data-bs-toggle="tooltip" title="Reset Filter">
                                    <i class="ti ti-refresh text-secondary"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Summary Cards -->
        <div class="row mb-4" v-if="attendanceData.data_kehadiran">
            <div class="col-md-3 mb-3 mb-md-0">
                <div class="card border-0 shadow-sm rounded-4 premium-card bg-gradient-primary text-white h-100 overflow-hidden relative">
                    <div class="card-body p-4 z-1">
                        <div class="d-flex justify-content-between align-items-start mb-3">
                            <div>
                                <p class="text-white-50 mb-1 fw-medium text-uppercase tracking-wider small">Total Karyawan</p>
                                <h2 class="fw-bolder mb-0 text-white">{{ attendanceData.karyawan_list?.length || 0 }}</h2>
                            </div>
                            <div class="bg-white bg-opacity-25 rounded-3 p-2">
                                <i class="ti ti-users fs-3"></i>
                            </div>
                        </div>
                        <div class="text-white-50 small mt-auto">
                            Tercatat pada periode ini
                        </div>
                    </div>
                    <div class="card-bg-icon"><i class="ti ti-users"></i></div>
                </div>
            </div>
            
            <div class="col-md-3 mb-3 mb-md-0">
                <div class="card border-0 shadow-sm rounded-4 premium-card bg-gradient-success text-white h-100 overflow-hidden relative">
                    <div class="card-body p-4 z-1">
                        <div class="d-flex justify-content-between align-items-start mb-3">
                            <div>
                                <p class="text-white-50 mb-1 fw-medium text-uppercase tracking-wider small">Total Hari Kerja</p>
                                <h2 class="fw-bolder mb-0 text-white">{{ attendanceData.total_days || 0 }}</h2>
                            </div>
                            <div class="bg-white bg-opacity-25 rounded-3 p-2">
                                <i class="ti ti-calendar fs-3"></i>
                            </div>
                        </div>
                        <div class="text-white-50 small mt-auto">
                            Hari aktif dalam rentang waktu
                        </div>
                    </div>
                    <div class="card-bg-icon"><i class="ti ti-calendar-time"></i></div>
                </div>
            </div>

            <div class="col-md-3 mb-3 mb-md-0">
                <div class="card border-0 shadow-sm rounded-4 premium-card bg-gradient-info text-white h-100 overflow-hidden relative">
                    <div class="card-body p-4 z-1">
                        <div class="d-flex justify-content-between align-items-start mb-3">
                            <div>
                                <p class="text-white-50 mb-1 fw-medium text-uppercase tracking-wider small">Periode Laporan</p>
                                <h5 class="fw-bold mb-0 text-white lh-base">
                                    {{ attendanceData.start_date_formatted?.substring(0, 5) || '-' }} s/d {{ attendanceData.end_date_formatted?.substring(0, 5) || '-' }}
                                </h5>
                            </div>
                            <div class="bg-white bg-opacity-25 rounded-3 p-2">
                                <i class="ti ti-report fs-3"></i>
                            </div>
                        </div>
                        <div class="text-white-50 small mt-auto text-truncate" :title="`${attendanceData.start_date_formatted} - ${attendanceData.end_date_formatted}`">
                            {{ attendanceData.start_date_formatted }} - {{ attendanceData.end_date_formatted }}
                        </div>
                    </div>
                    <div class="card-bg-icon"><i class="ti ti-calendar-event"></i></div>
                </div>
            </div>

            <div class="col-md-3 mb-3 mb-md-0">
                <div class="card border-0 shadow-sm rounded-4 premium-card bg-gradient-warning text-white h-100 overflow-hidden relative">
                    <div class="card-body p-4 z-1">
                        <div class="d-flex justify-content-between align-items-start mb-3">
                            <div>
                                <p class="text-white-50 mb-1 fw-medium text-uppercase tracking-wider small">Total Absensi</p>
                                <h2 class="fw-bolder mb-0 text-white">
                                    {{ attendanceData.data_kehadiran?.reduce((sum: any, emp: any) => sum + emp.total_hadir, 0) || 0 }}
                                </h2>
                            </div>
                            <div class="bg-white bg-opacity-25 rounded-3 p-2">
                                <i class="ti ti-fingerprint fs-3"></i>
                            </div>
                        </div>
                        <div class="text-white-50 small mt-auto">
                            Akumulasi kehadiran semua karyawan
                        </div>
                    </div>
                    <div class="card-bg-icon"><i class="ti ti-scan"></i></div>
                </div>
            </div>
        </div>

        <!-- Attendance Table -->
        <div class="row">
            <div class="col-12">
                <div class="card border-0 shadow-sm rounded-4 overflow-hidden">
                    <div class="card-header bg-white border-bottom p-4 d-flex justify-content-between align-items-center">
                        <h5 class="card-title mb-0 fw-bold">Detail Rekapitulasi per Karyawan</h5>
                        <span class="badge bg-primary-subtle text-primary px-3 py-2 rounded-pill fw-medium" v-if="attendanceData.data_kehadiran">
                            Menampilkan {{ attendanceData.data_kehadiran.length }} Data
                        </span>
                    </div>
                    <div class="card-body p-0">
                        <div v-if="attendanceData.data_kehadiran && attendanceData.data_kehadiran.length > 0">
                            <div class="table-responsive">
                                <table class="table table-hover align-middle mb-0 custom-table">
                                    <thead class="bg-light">
                                        <tr>
                                            <th class="ps-4 text-secondary fw-semibold">Informasi Karyawan</th>
                                            <th class="text-secondary fw-semibold">NIP / Identitas</th>
                                            <th class="text-center text-secondary fw-semibold">Hadir</th>
                                            <th class="text-center text-secondary fw-semibold">Absen</th>
                                            <th class="text-center text-secondary fw-semibold">Jam Kerja</th>
                                            <th class="text-center text-secondary fw-semibold">Log Harian</th>
                                            <th class="text-end pe-4 text-secondary fw-semibold">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <template v-for="employee in attendanceData.data_kehadiran" :key="employee.karyawan.id">
                                            <tr>
                                                <td class="ps-4">
                                                    <div class="d-flex align-items-center">
                                                        <div class="avatar bg-primary-subtle text-primary rounded-circle d-flex justify-content-center align-items-center fw-bold me-3" style="width: 40px; height: 40px;">
                                                            {{ employee.karyawan.nama.substring(0, 2).toUpperCase() }}
                                                        </div>
                                                        <div>
                                                            <h6 class="mb-0 fw-bold">{{ employee.karyawan.nama }}</h6>
                                                            <span class="badge bg-light text-dark border mt-1">
                                                                {{ employee.karyawan.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan' }}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div class="fw-medium text-dark">{{ employee.karyawan.nip || '-' }}</div>
                                                    <div class="small text-muted d-flex align-items-center mt-1">
                                                        <span :class="employee.karyawan.status === 'Aktif' ? 'text-success' : 'text-danger'">
                                                            <i class="ti ti-circle-filled fs-xs me-1" style="font-size: 8px;"></i> {{ employee.karyawan.status }}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td class="text-center">
                                                    <div class="d-inline-flex align-items-center px-3 py-1 bg-success-subtle text-success rounded-pill fw-bold">
                                                        {{ employee.total_hadir }} <span class="fw-normal ms-1 small">Hari</span>
                                                    </div>
                                                </td>
                                                <td class="text-center">
                                                    <div class="d-inline-flex align-items-center px-3 py-1 bg-danger-subtle text-danger rounded-pill fw-bold">
                                                        {{ employee.total_tidak_hadir }} <span class="fw-normal ms-1 small">Hari</span>
                                                    </div>
                                                </td>
                                                <td class="text-center fw-medium">
                                                    <div class="bg-light px-3 py-1 rounded-pill d-inline-block">
                                                        <i class="ti ti-clock me-1 text-muted"></i> {{ formatWorkingHours(employee.total_jam) }}
                                                    </div>
                                                </td>
                                                <td class="text-center">
                                                    <button class="btn btn-sm btn-light rounded-pill border shadow-sm px-3 toggle-btn" 
                                                            type="button" 
                                                            data-bs-toggle="collapse" 
                                                            :data-bs-target="`#detail-${employee.karyawan.id}`"
                                                            :aria-expanded="false">
                                                        <i class="ti ti-calendar-stats text-primary me-1"></i> Rincian
                                                        <i class="ti ti-chevron-down ms-1 toggle-icon"></i>
                                                    </button>
                                                </td>
                                                <td class="text-end pe-4">
                                                    <div class="btn-group shadow-sm rounded-3">
                                                        <button type="button" class="btn btn-sm btn-white border text-primary" 
                                                                @click="karyawan = employee.karyawan"
                                                                data-bs-toggle="modal" 
                                                                data-bs-target="#modalKaryawan"
                                                                title="Edit Profil Karyawan">
                                                            <i class="ti ti-edit"></i>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                            <!-- Detail Collapse for each employee -->
                                            <tr class="detail-row">
                                                <td colspan="7" class="p-0 border-0">
                                                    <div class="collapse" :id="`detail-${employee.karyawan.id}`">
                                                        <div class="bg-light m-3 rounded-4 p-4 border shadow-inner">
                                                            <div class="d-flex justify-content-between align-items-center mb-4">
                                                                <h6 class="mb-0 fw-bold text-dark"><i class="ti ti-history text-primary me-2"></i>Log Harian: {{ employee.karyawan.nama }}</h6>
                                                                
                                                                <!-- Mini Stats in Collapse -->
                                                                <div class="d-flex gap-2">
                                                                    <div class="badge bg-success-subtle text-success px-3 py-2 rounded-pill"><i class="ti ti-check me-1"></i>Hadir: {{ employee.total_hadir }}</div>
                                                                    <div class="badge bg-danger-subtle text-danger px-3 py-2 rounded-pill"><i class="ti ti-x me-1"></i>Absen: {{ employee.total_tidak_hadir }}</div>
                                                                    <div class="badge bg-warning-subtle text-warning px-3 py-2 rounded-pill"><i class="ti ti-alert-triangle me-1"></i>Incomplete: {{ employee.total_tidak_lengkap }}</div>
                                                                </div>
                                                            </div>

                                                            <div class="row">
                                                                <div class="col-12">
                                                                    <div class="table-responsive rounded-3 border bg-white">
                                                                        <table class="table table-sm table-borderless mb-0">
                                                                            <thead class="bg-white border-bottom">
                                                                                <tr>
                                                                                    <th class="py-3 ps-3 text-secondary">Tanggal</th>
                                                                                    <th class="py-3 text-secondary">Status</th>
                                                                                    <th class="py-3 text-secondary">Jam Masuk</th>
                                                                                    <th class="py-3 text-secondary">Jam Keluar</th>
                                                                                    <th class="py-3 text-secondary">Total Jam</th>
                                                                                </tr>
                                                                            </thead>
                                                                            <tbody>
                                                                                <tr v-for="daily in employee.kehadiran_harian" :key="daily.tanggal" class="border-bottom">
                                                                                    <td class="py-2 ps-3 fw-medium">{{ daily.tanggal_formatted }}</td>
                                                                                    <td class="py-2">
                                                                                        <span :class="getStatusClass(daily.status)" class="px-2 py-1 rounded-pill">
                                                                                            <i v-if="daily.status === 'Hadir'" class="ti ti-check me-1"></i>
                                                                                            <i v-else-if="daily.status === 'Tidak Hadir'" class="ti ti-x me-1"></i>
                                                                                            <i v-else class="ti ti-alert-circle me-1"></i>
                                                                                            {{ daily.status }}
                                                                                        </span>
                                                                                    </td>
                                                                                    <td class="py-2">
                                                                                        <span v-if="daily.jam_masuk" class="text-dark fw-bold">{{ daily.jam_masuk }}</span>
                                                                                        <span v-else class="text-muted">-</span>
                                                                                    </td>
                                                                                    <td class="py-2">
                                                                                        <span v-if="daily.jam_keluar" class="text-dark fw-bold">{{ daily.jam_keluar }}</span>
                                                                                        <span v-else class="text-muted">-</span>
                                                                                    </td>
                                                                                    <td class="py-2">
                                                                                        <div class="bg-light d-inline-block px-2 py-1 rounded small fw-medium text-dark">
                                                                                            {{ formatWorkingHours(daily.jam_kerja) }}
                                                                                        </div>
                                                                                    </td>
                                                                                </tr>
                                                                            </tbody>
                                                                        </table>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        </template>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        
                        <div v-else class="text-center py-5">
                            <div class="mb-3">
                                <div class="bg-light rounded-circle d-inline-flex justify-content-center align-items-center" style="width: 80px; height: 80px;">
                                    <i class="ti ti-file-analytics fs-1 text-muted"></i>
                                </div>
                            </div>
                            <h5 class="fw-bold text-dark">Belum Ada Data Rekapitulasi</h5>
                            <p class="text-muted mx-auto" style="max-width: 400px;">Silahkan pilih rentang tanggal pada filter di atas atau input data kehadiran baru untuk melihat rekapitulasi.</p>
                            <button class="btn btn-outline-primary rounded-pill mt-2" @click="dateRange = []; filterDate();">
                                Tampilkan Semua Periode
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </Parent>
</template>

<style scoped>
/* Gradient Backgrounds for Summary Cards */
.bg-gradient-primary {
    background: linear-gradient(135deg, #0d6efd 0%, #0a58ca 100%);
}
.bg-gradient-success {
    background: linear-gradient(135deg, #198754 0%, #146c43 100%);
}
.bg-gradient-info {
    background: linear-gradient(135deg, #0dcaf0 0%, #0aa2c0 100%);
}
.bg-gradient-warning {
    background: linear-gradient(135deg, #ffc107 0%, #cc9a06 100%);
}

/* Premium Card Styles */
.premium-card {
    transition: transform 0.3s ease, box-shadow 0.3s ease;
    border-radius: 1rem;
}
.premium-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 20px rgba(0,0,0,0.1) !important;
}
.premium-card .card-bg-icon {
    position: absolute;
    right: -10px;
    bottom: -20px;
    font-size: 8rem;
    color: rgba(255, 255, 255, 0.1);
    transform: rotate(-15deg);
    z-index: 0;
    pointer-events: none;
}
.z-1 {
    z-index: 1;
    position: relative;
}

/* Tracking */
.tracking-wider {
    letter-spacing: 0.05em;
}

/* Badges & Pills */
.bg-primary-subtle { background-color: rgba(13, 110, 253, 0.1) !important; }
.bg-success-subtle { background-color: rgba(25, 135, 84, 0.1) !important; }
.bg-danger-subtle { background-color: rgba(220, 53, 69, 0.1) !important; }
.bg-warning-subtle { background-color: rgba(255, 193, 7, 0.1) !important; }

/* Table Improvements */
.custom-table th {
    background-color: #f8f9fa;
    border-bottom: 2px solid #e9ecef;
    padding-top: 1rem;
    padding-bottom: 1rem;
}
.custom-table td {
    padding-top: 1rem;
    padding-bottom: 1rem;
    vertical-align: middle;
}
.custom-table tbody tr {
    transition: background-color 0.2s ease;
}
.custom-table tbody tr:hover {
    background-color: #f8f9fa;
}
.detail-row:hover {
    background-color: transparent !important;
}

/* Collapse styling */
.shadow-inner {
    box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);
}

/* Toggle Button Animation */
.toggle-btn[aria-expanded="true"] .toggle-icon {
    transform: rotate(180deg);
}
.toggle-icon {
    transition: transform 0.3s ease;
    display: inline-block;
}

/* Modern DatePicker adjustment */
:deep(.modern-datepicker .dp__input) {
    border-radius: 0.5rem;
    padding-top: 0.6rem;
    padding-bottom: 0.6rem;
    border-color: #dee2e6;
}
:deep(.modern-datepicker .dp__input:focus) {
    border-color: #86b7fe;
    box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.25);
}
:deep(.dp__menu) {
    z-index: 9999 !important;
}
</style>
