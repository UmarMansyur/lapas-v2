<template>
    <Parent>
        <BreadCrumb :title="id !== '' ? 'Ubah Peserta Napi' : 'Tambah Peserta Napi'"
            subtitle="Form Input Data Peserta Napi">
            <div class="page-btn gap-2 d-flex">
                <button type="button" class="btn btn-secondary d-flex align-items-center" @click="$router.back()">
                    <i class="ti ti-arrow-back-up me-1"></i>
                    Kembali
                </button>
            </div>
        </BreadCrumb>
        <div class="card shadow-sm">
            <div class="card-header bg-light">
                <h5 class="card-title mb-0">Data Peserta Napi</h5>
            </div>
            <div class="card-body">
                <div class="alert alert-primary d-flex align-items-center" role="alert">
                    <i class="ti ti-info-circle me-2 fs-5"></i>
                    <div>
                        <strong>Perhatian!</strong> Silahkan isi data dengan benar dan lengkap. Pastikan semua data yang
                        diisi sudah sesuai dengan dokumen resmi.
                    </div>
                </div>
                <form action="#" @submit.prevent="trySave" novalidate>
                    <div class="mb-4">
                        <div class="card border">
                            <div class="card-header bg-light">
                                <h6 class="mb-0">Foto Peserta</h6>
                            </div>
                            <div class="card-body">
                                <div class="row align-items-center">
                                    <div class="col-md-4 text-center">
                                        <div class="position-relative mx-auto" style="width: 150px; height: 150px"
                                            v-if="typeof photo == 'object'">
                                            <img :src="previewImage" class="img-thumbnail"
                                                style="width: 150px; height: 150px; object-fit: cover"
                                                alt="Foto Peserta" v-if="previewImage">
                                            <div v-if="!previewImage"
                                                class="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center text-muted border rounded">
                                                <div>
                                                    <i class="ti ti-user fs-1"></i>
                                                    <p class="small mt-1">Belum ada foto</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div v-else class="position-relative mx-auto"
                                            style="width: 150px; height: 150px">
                                            <img :src="baseURL + '/storage/' + photo" class="img-thumbnail"
                                                style="width: 150px; height: 150px; object-fit: cover"
                                                alt="Foto Peserta" v-if="photo != ''">
                                            <div v-else
                                                class="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center text-muted border rounded">
                                                <div>
                                                    <i class="ti ti-user fs-1"></i>
                                                    <p class="small mt-1">Belum ada foto</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-8">
                                        <label class="form-label">Pilih Metode Pengambilan Foto <span
                                                class="text-danger">*</span></label>
                                        <div class="d-flex gap-2 mb-3">
                                            <button type="button" class="btn btn-primary d-flex align-items-center"
                                                @click="openCameraModal" data-bs-toggle="modal"
                                                data-bs-target="#cameraModal">
                                                <i class="ti ti-camera me-1"></i> Ambil Foto
                                            </button>
                                            <Modal modal_id="cameraModal" title="Ambil Foto" modal-class="modal-md">
                                                <div class="modal-body">
                                                    <div class="video-container mb-3">
                                                        <video ref="video" class="w-100 border rounded"
                                                            style="height: 300px; object-fit: cover"></video>
                                                    </div>
                                                    <canvas ref="canvas" class="d-none"></canvas>
                                                </div>
                                                <div class="modal-footer d-flex justify-content-between">
                                                    <button type="button" class="btn btn-secondary"
                                                        data-bs-dismiss="modal" aria-label="Close" id="close-modal"
                                                        @click="closeCameraModal">
                                                        <i class="ti ti-x me-1"></i> Tutup
                                                    </button>
                                                    <button type="button" class="btn btn-primary" @click="capturePhoto">
                                                        <i class="ti ti-camera me-1"></i> Ambil Foto
                                                    </button>
                                                </div>
                                            </Modal>
                                            <label class="btn btn-outline-primary d-flex align-items-center">
                                                <i class="ti ti-photo me-1"></i> Pilih dari Galeri
                                                <input type="file" class="d-none" @change="handleFileUpload"
                                                    accept="image/*">
                                            </label>
                                            <button type="button" class="btn btn-info d-flex align-items-center"
                                                data-bs-toggle="modal" data-bs-target="#fingerprint-modal"
                                                v-if="!prisoner">
                                                <i class="ti ti-fingerprint me-1"></i> Ambil Sidik Jari
                                            </button>
                                            <ModalFingerPrint />
                                        </div>
                                        <p class="text-muted small">Format foto: JPG, PNG. Ukuran maksimal: 2MB</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Informasi Pribadi -->
                    <div class="card border mb-4">
                        <div class="card-header bg-light">
                            <h6 class="mb-0">Informasi Pribadi</h6>
                        </div>
                        <div class="card-body">
                            <div class="row">
                                <div class="col-md-12 mb-3">
                                    <label for="register" class="form-label">No. Register</label>
                                    <div class="input-group">
                                        <span class="input-group-text"><i class="ti ti-id"></i></span>
                                        <input type="text" class="form-control" id="register" placeholder="No. Register"
                                            v-model="register_number">
                                    </div>
                                </div>
                                <div class="col-md-4">
                                    <div class="mb-3">
                                        <label for="nik" class="form-label">NIK <span
                                                class="text-danger">*</span></label>
                                        <div class="input-group">
                                            <span class="input-group-text"><i class="ti ti-id-badge"></i></span>
                                            <input type="text" class="form-control" id="nik" placeholder="Masukkan NIK"
                                                required v-model="nik">
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-4">
                                    <div class="mb-3">
                                        <label for="name" class="form-label">Nama <span
                                                class="text-danger">*</span></label>
                                        <div class="input-group">
                                            <span class="input-group-text"><i class="ti ti-user"></i></span>
                                            <input type="text" class="form-control" id="name"
                                                placeholder="Masukkan Nama" required v-model="name">
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-4">
                                    <div class="mb-3">
                                        <label for="gender" class="form-label">Jenis Kelamin <span
                                                class="text-danger">*</span></label>
                                        <div class="input-group">
                                            <span class="input-group-text"><i class="ti ti-gender-bigender"></i></span>
                                            <select id="gender" class="form-select" required v-model="gender">
                                                <option value="" selected disabled>Pilih Jenis Kelamin</option>
                                                <option value="male">Laki-laki</option>
                                                <option value="female">Perempuan</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-4">
                                    <div class="mb-3">
                                        <label for="birth_place" class="form-label">Tempat Lahir <span
                                                class="text-danger">*</span></label>
                                        <div class="input-group">
                                            <span class="input-group-text"><i class="ti ti-map-pin"></i></span>
                                            <input type="text" class="form-control" id="birth_place"
                                                placeholder="Masukkan Tempat Lahir" required v-model="birth_place">
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-4">
                                    <div class="mb-3">
                                        <label for="birth_date" class="form-label">Tanggal Lahir <span
                                                class="text-danger">*</span></label>
                                        <div class="input-group">
                                            <VueDatePicker id="birth_date" class="w-100" :enable-time-picker="false"
                                                :auto-apply="true" format="dd-MM-yyy" placeholder="Pilih Tanggal Lahir"
                                                v-model="birth_date">
                                            </VueDatePicker>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-4">
                                    <!-- agama -->
                                    <div class="mb-3">
                                        <label for="religion" class="form-label">Agama <span
                                                class="text-danger">*</span></label>
                                        <div class="input-group">
                                            <span class="input-group-text"><i class="ti ti-building-mosque"></i></span>
                                            <select id="religion" class="form-select" required v-model="religion">
                                                <option value="" selected disabled>Pilih Agama</option>
                                                <option value="islam">Islam</option>
                                                <option value="kristen">Kristen</option>
                                                <option value="katolik">Katolik</option>
                                                <option value="hindu">Hindu</option>
                                                <option value="budha">Budha</option>
                                                <option value="lainnya">Lainnya</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label for="status-napi" class="form-label">Status <span
                                                class="text-danger">*</span></label>
                                        <div class="input-group">
                                            <span class="input-group-text"><i class="ti ti-status-change"></i></span>
                                            <select id="status-napi" class="form-select" required v-model="status">
                                                <option value="" selected disabled>Pilih Status</option>
                                                <option value="Aktif">Aktif</option>
                                                <option value="Tidak Aktif">Tidak Aktif</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <!-- kota asal -->
                                    <div class="mb-3">
                                        <label for="origin_city" class="form-label">Kota Asal <span
                                                class="text-danger">*</span></label>
                                        <div class="input-group">
                                            <span class="input-group-text"><i class="ti ti-map"></i></span>
                                            <input type="text" class="form-control" id="origin_city"
                                                placeholder="Masukkan Kota Asal" required v-model="city">
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-12">
                                    <div class="mb-3">
                                        <label for="address" class="form-label">Alamat <span
                                                class="text-danger">*</span></label>
                                        <div class="input-group">
                                            <span class="input-group-text"><i class="ti ti-home"></i></span>
                                            <textarea class="form-control" id="address" rows="3"
                                                placeholder="Masukkan Alamat" required v-model="address"></textarea>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Informasi Penempatan -->
                    <div class="card border mb-4">
                        <div class="card-header bg-light">
                            <h6 class="mb-0">Informasi Penempatan</h6>
                        </div>
                        <div class="card-body">
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label for="blok" class="form-label">Blok <span
                                                class="text-danger">*</span></label>
                                        <div class="input-group">
                                            <span class="input-group-text"><i class="ti ti-building"></i></span>
                                            <select id="blok" class="form-select" required v-model="block_id">
                                                <option value="" selected disabled>Pilih Blok</option>
                                                <option v-for="block in blocks" :key="block.id" :value="block.id">
                                                    {{ block.name }}
                                                </option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label for="room" class="form-label">Nomor Kamar <span
                                                class="text-danger">*</span></label>
                                        <div class="input-group">
                                            <span class="input-group-text"><i class="ti ti-door"></i></span>
                                            <input type="text" class="form-control" id="room"
                                                placeholder="Masukkan Nomor Kamar" required v-model="room_number">
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Tombol Submit -->
                    <div class="d-flex justify-content-end gap-2">
                        <button type="reset" class="btn btn-light" @click="clearForm">Reset</button>
                        <button type="submit" class="btn btn-primary" :disabled="!form.meta.valid">
                            <i class="ti ti-device-floppy me-1"></i> Simpan Data
                        </button>
                    </div>
                </form>
            </div>
        </div>


    </Parent>
</template>

<script setup lang="ts">
import { ref, onUnmounted, onMounted, watch, computed } from 'vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import Parent from '../../Layout/Parent.vue';
import VueDatePicker from '@vuepic/vue-datepicker';
import ModalFingerPrint from './ModalFingerPrint.vue';
import Modal from '../../../components/Modal.vue';
import * as yup from 'yup';
import { useField, useForm } from 'vee-validate';
import useAPI from '../../../composables/api';
import { type Block } from '../../../types/type';
import toast from '../../../helpers/notify';
import { useMutation, useQueryClient } from '@tanstack/vue-query';
import router from '../../../router';
import { dataURLtoFile } from '../../../helpers/function';

const previewImage = ref<string>('');
const videoStream = ref<any>(null);
const video = ref<any>(null);
const canvas = ref<any>(null);

const openCameraModal = () => {
    setTimeout(() => {
        startCamera();
    }, 500);
};

const closeCameraModal = () => {
    stopCamera();
    document.getElementById('close-modal')?.click();
};


const startCamera = () => {
    let deviceId = "";
    navigator.mediaDevices.enumerateDevices()
        .then(devices => {
            const videoDevices: any = devices.filter(device => device.kind === 'videoinput');
            if (videoDevices.length > 0) {
                deviceId = videoDevices[0].deviceId;
            }
            return navigator.mediaDevices.getUserMedia({
                video: { deviceId: { exact: deviceId } },
            }).then(stream => {
                videoStream.value = stream;
                if (video.value) {
                    video.value.srcObject = stream;
                    video.value.play();
                }
            }).catch(err => {
                console.error('Error accessing camera:', err);
                alert('Tidak dapat mengakses kamera. Mohon periksa izin kamera Anda.');
                closeCameraModal();
            });
        });
};


const capturePhoto = () => {
    if (canvas.value && video.value) {
        const context = canvas.value.getContext('2d');
        canvas.value.width = video.value.videoWidth;
        canvas.value.height = video.value.videoHeight;
        context.drawImage(video.value, 0, 0, canvas.value.width, canvas.value.height);
        previewImage.value = canvas.value.toDataURL('image/png');
        const file = dataURLtoFile(canvas.value.toDataURL('image/png'));
        photo.value = file;
        closeCameraModal();
    }
};


const handleFileUpload = (event: any) => {
    const file = event.target.files[0];

    if (file) {
        photo.value = file;

        if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
            alert('Format file tidak didukung. Gunakan format JPG atau PNG.');
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert('Ukuran file terlalu besar. Maksimal 2MB.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e: any) => {
            previewImage.value = e.target.result;
        };
        reader.readAsDataURL(file);
    }
};

const stopCamera = () => {
    if (videoStream.value) {
        videoStream.value.getTracks().forEach((track: any) => track.stop());
        videoStream.value = null;
    }
};

const prisoner = computed(() => sessionStorage.getItem('prisoner') || '');

const schema = yup.object().shape({
    id: yup.string(),
    register_number: yup.string(),
    block_id: yup.string().required(),
    nik: yup.string().required(),
    name: yup.string().required(),
    address: yup.string().required(),
    gender: yup.string().required(),
    birth_date: yup.string().required(),
    birth_place: yup.string().required(),
    room_number: yup.string().required(),
    status: yup.string().required(),
    photo: yup.mixed().nullable(),
    fingerprints: yup.array().of(yup.string()).nullable(),
    religion: yup.string().required(),
    city: yup.string().required(),
});

const initialValues = ref<any>(
    {
        id: '',
        block_id: '',
        register_number: '',
        nik: '',
        name: '',
        address: '',
        gender: '',
        birth_date: '',
        birth_place: '',
        room_number: '',
        status: '',
        photo: '',
        fingerprints: [],
        religion: '',
        city: ''
    }
);

const form = ref<any>(null);

form.value = useForm({
    validationSchema: schema,
    initialValues: initialValues.value
});



const { value: id } = useField<string>('id');
const { value: block_id } = useField<string>('block_id');
const { value: register_number } = useField<string>('register_number');
const { value: nik } = useField<string>('nik');
const { value: name } = useField<string>('name');
const { value: address } = useField<string>('address');
const { value: gender } = useField<string>('gender');
const { value: birth_date } = useField<string>('birth_date');
const { value: birth_place } = useField<string>('birth_place');
const { value: room_number } = useField<string>('room_number');
const { value: status } = useField<string>('status');
const { value: photo } = useField<any>('photo');
const { value: fingerprints } = useField<string[]>('fingerprints');
const { value: religion } = useField<string>('religion');
const { value: city } = useField<string>('city');


const { postResource, getResource, baseURL } = useAPI();

const blocks = ref<Array<Block>>([]);
const getBlocks = async () => {
    const response = await getResource('/block?limit=1000000&offset=0', true);
    if (!response.data) {
        toast.error('Gagal mendapatkan data blok, pastikan data blok sudah ada!');
        return;
    }
    blocks.value = response.data?.data?.map((item: Block) => ({
        id: item.id,
        name: item.name,
    }));
};

const savePrisoner = async () => {
    const body: any = {
        nik: nik.value,
        name: name.value,
        registration_number: register_number.value,
        birth_date: new Date(birth_date.value).toISOString().split('T')[0],
        birth_place: birth_place.value,
        gender: gender.value,
        address: address.value,
        block_id: block_id.value,
        status: status.value,
        room_number: room_number.value,
        religion: religion.value,
        city: city.value,
    }

    fingerprints.value = JSON.parse(sessionStorage.getItem('fingerprints') || '[]');

    if (photo.value != "" && photo.value != null && typeof photo.value === 'object') {
        body.photo = photo.value;
    }

    if (fingerprints.value.length === 4) {
        body.fingerprint = JSON.stringify(fingerprints.value);
    }

    let response: any = null;

    if (prisoner.value) {
        response = await postResource(`/prisoner/${id.value}`, body, true, true);
    } else {
        response = await postResource('/prisoner', body, true, true);
    }
    if (response?.status) {
        const message = prisoner.value ? 'Data berhasil diubah!' : 'Data berhasil ditambahkan!';
        toast.success(message);
        clearForm();
        router.go(-1);
    }
    return response;
}

const clearForm = () => {
    nik.value = '';
    name.value = '';
    gender.value = '';
    birth_date.value = '';
    birth_place.value = '';
    address.value = '';
    block_id.value = '';
    status.value = '';
    room_number.value = '';
    photo.value = '';
    fingerprints.value = [];
    previewImage.value = '';
    sessionStorage.removeItem('fingerprints');
    sessionStorage.removeItem('prisoner');
}

const queryClient = useQueryClient();

const mutation = useMutation({
    mutationFn: savePrisoner,
    onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: ['prisoner'] });
    },
});

const trySave = async () => {
    // check usia minimal 13 tahun
    const today = new Date();
    const birthDate = new Date(birth_date.value);
    const age = today.getFullYear() - birthDate.getFullYear();


    if (age < 17) {
        toast.error('Harap periksa kembali tanggal lahir yang anda masukkan!');
        return;
    }
    await mutation.mutateAsync();
}

onMounted(async () => {
    sessionStorage.removeItem('fingerprints');
    await getBlocks();
});

onUnmounted(() => {
    sessionStorage.removeItem('prisoner');
    sessionStorage.removeItem('fingerprints');
    stopCamera();
});

watch(prisoner, (newValue) => {
    if (newValue) {
        const values = JSON.parse(newValue);
        initialValues.value = {
            id: values.id,
            block_id: values.block_id,
            nik: values.nik,
            name: values.name,
            address: values.address,
            gender: values.gender,
            birth_date: values.birth_date,
            birth_place: values.birth_place,
            room_number: values.room_number,
            register_number: values.registration_number,
            status: values.status,
            photo: values.photo,
            city: values.city,
            religion: values.religion,
            fingerprints: []
        };
        register_number.value = values.register_number;
        form.value.setValues(initialValues.value);
    }
}, { immediate: true });

</script>