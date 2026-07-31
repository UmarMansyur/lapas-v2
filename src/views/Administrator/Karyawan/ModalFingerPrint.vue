<template>
    <Modal modal_id="fingerprint-modal" modal-class="modal-lg" title="Pindai Sidik Jari" :static="true">
        <div class="modal-body">
            <div class="alert alert-info d-flex align-items-center">
                <i class="ti ti-info-circle me-2"></i>
                <p class="mb-0">
                    Pengambilan sidik jari dilakukan 4 kali. Gunakan jari yang sama untuk pengambilan sidik jari.
                </p>
            </div>

            <div class="d-flex flex-column">
                <!-- Status dan gambar pemindaian -->
                <div class="d-flex justify-content-center align-items-center flex-column gap-3 my-3">
                    <div class="rounded-3 bg-light border d-flex justify-content-center align-items-center position-relative"
                        style="width: 100px; height: 100px;" :class="{ 'border-primary border-2': isScanning }">
                        <i class="ti ti-fingerprint" :class="statusIconClass" style="font-size: 70px;"></i>
                        <div v-if="isScanning" class="position-absolute"
                            style="inset: 0; background: rgba(0,0,0,0.05); border-radius: inherit;">
                            <div class="scanning-animation"></div>
                        </div>
                    </div>
                    <p class="text-dark fs-12 fw-semibold mb-0 text-center">
                        {{ scanStatus }}
                    </p>
                </div>

                <!-- Progress pemindaian -->
                <div class="mb-4">
                    <p class="mb-2 fw-medium">Progress Pemindaian: {{ scannedCount }}/4</p>
                    <div class="progress" style="height: 10px;">
                        <div class="progress-bar bg-primary" role="progressbar" :style="`width: ${scannedCount * 25}%`">
                        </div>
                    </div>
                </div>

                <!-- Checklist jumlah terpindai -->
                <div class="d-flex justify-content-center gap-4 mb-3">
                    <div v-for="n in 4" :key="n" class="d-flex align-items-center gap-2">
                        <div class="rounded-circle border d-flex justify-content-center align-items-center"
                            style="width: 35px; height: 35px;"
                            :class="scannedCount >= n ? 'bg-success border-success' : 'bg-light'">
                            <i v-if="scannedCount >= n" class="ti ti-check text-white"></i>
                            <span v-else class="text-muted">{{ n }}</span>
                        </div>
                    </div>
                </div>

                <!-- Tombol aksi -->
                <div class="d-flex gap-2 justify-content-center mt-2">
                    <button type="button" class="btn btn-primary" @click="startScan" :disabled="scannedCount > 0">
                        <i class="ti ti-player-play me-1"></i> Mulai
                    </button>
                    <button type="button" class="btn btn-white text-dark" @click="resetScan"
                        :disabled="scannedCount === 0">
                        <i class="ti ti-refresh me-1"></i> Reset
                    </button>
                    <button type="button" class="btn btn-danger" @click="stopScan" :disabled="!isScanning" v-if="isScanning">
                        <i class="ti ti-player-stop me-1"></i> Stop
                    </button>
                </div>
            </div>
        </div>
        <div class="modal-footer d-flex justify-content-between">
            <button type="button" class="btn btn-white text-dark" data-bs-dismiss="modal" aria-label="Close" id="fingerprint-modal-close" @click="resetScan">
                <i class="ti ti-x me-1"></i> Tutup
            </button>
            <button type="button" class="btn btn-primary" :disabled="scannedCount < 4" @click="trySave">
                <i class="ti ti-device-floppy me-1"></i> Simpan
            </button>
        </div>
    </Modal>
</template>

<script setup lang="ts">
import Modal from '../../../components/Modal.vue';
import { ref, computed, watch, onMounted } from 'vue';
import FingerprintSdkTest from '../../../helpers/FingerPrintSdk';
import { sessionStore } from '../../../stores/session';
import useAPI from '../../../composables/api';
import { useMutation, useQueryClient } from '@tanstack/vue-query';
import toast from '../../../helpers/notify';

const { id } = defineProps({
    id: {
        type: Number,
        default: 0,
    },
});


const isScanning = ref(false);
const scannedCount = ref(0);
const scanStatus = ref('Siap untuk memindai');


const statusIconClass = computed(() => {
    if (isScanning.value) return 'text-primary pulse-animation';
    if (scannedCount.value === 4) return 'text-success';
    return 'text-primary';
});

const session = sessionStore();
const fingerprint = ref<any>(null);
const captures = ref<any[]>([]);

const startScan = async () => {
    if (scannedCount.value >= 4) return;
    if (fingerprint.value == null) {
        fingerprint.value = new FingerprintSdkTest();
    }
    await fingerprint.value.startCapture();
    sessionStorage.removeItem('fingerprint');
    isScanning.value = true;
    scanStatus.value = 'Tempelkan jari anda pada scanner...';
};

watch(session, (newValue) => {
    if (newValue) {
        scannedCount.value++;
        scanStatus.value = `Sidik jari ke-${scannedCount.value} berhasil dipindai`;
        if(scannedCount.value < 5) {
            captures.value.push(newValue.getFingerprint);
        }
        if (scannedCount.value >= 4) {
            scannedCount.value = 4;
            scanStatus.value = 'Pemindaian selesai. Siap untuk menyimpan.';
            if(fingerprint.value) {
                fingerprint.value.stopCapture();
                fingerprint.value = null;
            }
            isScanning.value = false;
        } else {
            isScanning.value = true;
            scanStatus.value = 'Siap untuk memindai lagi...';
        }
    }
});



const resetScan = () => {
    isScanning.value = false; // Ubah status dulu
    
    if (fingerprint.value) {
        fingerprint.value.stopCapture();
        fingerprint.value = null; // Tambahkan ini untuk membersihkan instance sepenuhnya
    }
    
    captures.value = [];
    session.clearFingerprint();
    scannedCount.value = 0;
    scanStatus.value = 'Siap untuk memindai';
};

const stopScan = () => {
    isScanning.value = false;
    if (fingerprint.value) {
        fingerprint.value.stopCapture();
    };
    scanStatus.value = 'Pemindaian dihentikan. Siap untuk memulai kembali.';
};

const { patchResource } = useAPI();

const saveFinger = async () => {
    const response = await patchResource(`/karyawan/${id}/update-fingerprint`, {
        fingerprint: captures.value,
    }, true);
    document.getElementById('fingerprint-modal-close')?.click();
    return response;
}

const queryClient = useQueryClient();

const mutation = useMutation({
    mutationFn: saveFinger,
    onSuccess: () => {
        resetScan();
        scanStatus.value = 'Sidik jari berhasil disimpan.';
        isScanning.value = false;
        captures.value = [];
        toast.success('Sidik jari berhasil disimpan.');
    }
});

const trySave = async () => {
    if(id === 0) {
        sessionStorage.setItem('fingerprints', JSON.stringify(captures.value));
        document.getElementById('fingerprint-modal-close')?.click();
        return;
    }
    await mutation.mutateAsync();
    queryClient.invalidateQueries({ queryKey: ['prisoner']});
}

onMounted(() => {
    const modalElement = document.getElementById('fingerprint-modal');
    if (modalElement) {
        modalElement.addEventListener('hidden.bs.modal', () => {
            resetScan();
        });
    }
});

</script>

<style scoped>
.pulse-animation {
    animation: pulse 1.5s infinite;
}

@keyframes pulse {
    0% {
        opacity: 1;
    }

    50% {
        opacity: 0.3;
    }

    100% {
        opacity: 1;
    }
}

.scanning-animation {
    background: linear-gradient(270deg, transparent, rgba(0, 123, 255, 0.2), transparent);
    width: 100%;
    height: 100%;
    animation: scan 2s infinite;
}

@keyframes scan {
    0% {
        background-position: -150px 0;
    }

    100% {
        background-position: 150px 0;
    }
}
</style>