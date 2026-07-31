<template>
	<Parent>
		<BreadCrumb :title="id !== '' ? 'Ubah Pengguna' : 'Tambah Pengguna'" subtitle="Form Input Data Pengguna">
			<div class="page-btn gap-2 d-flex">
				<button type="button" class="btn btn-secondary d-flex align-items-center" @click="$router.back()">
					<i class="ti ti-arrow-back-up me-1"></i>
					Kembali
				</button>
			</div>
		</BreadCrumb>
		<div class="card shadow-sm">
			<div class="card-header bg-light">
				<h5 class="card-title mb-0">Data Pengguna</h5>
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
											v-if="typeof thumbnail == 'object'">
											<img :src="previewImage" class="img-thumbnail"
												style="width: 150px; height: 150px; object-fit: cover" alt="Foto Peserta" v-if="previewImage">
											<div v-if="!previewImage"
												class="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center text-muted border rounded">
												<div>
													<i class="ti ti-user fs-1"></i>
													<p class="small mt-1">Belum ada foto</p>
												</div>
											</div>
										</div>
										<div v-else class="position-relative mx-auto" style="width: 150px; height: 150px">
											<img :src="baseURL + '/storage/' + thumbnail" class="img-thumbnail"
												style="width: 150px; height: 150px; object-fit: cover" alt="Foto Peserta"
												v-if="thumbnail != ''">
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
										<label class="form-label">Pilih Metode Pengambilan Foto <span class="text-danger">*</span></label>
										<div class="d-flex gap-2 mb-3">
											<button type="button" class="btn btn-primary d-flex align-items-center" @click="openCameraModal"
												data-bs-toggle="modal" data-bs-target="#cameraModal">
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
													<button type="button" class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close" id="close-modal"
														@click="closeCameraModal">
														<i class="ti ti-x me-1"></i> Tutup
													</button>
													<button type="button" class="btn btn-primary" @click="capturePhoto">
														<i class="ti ti-camera me-1"></i> Ambil Foto
													</button>
												</div>
											</Modal>
											<label class="btn btn-outline-primary d-flex align-items-center">
												<i class="ti ti-thumbnail me-1"></i> Pilih dari Galeri
												<input type="file" class="d-none" @change="handleFileUpload" accept="image/*">
											</label>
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
									<div class="alert alert-info d-flex align-items-center" role="alert">
										<i class="ti ti-info-circle me-2 fs-5"></i>
										<div>
											<strong>Perhatian!</strong> Secara default password untuk pengguna baru adalah <strong>Post123.</strong>. Silahkan ubah password di halaman pengguna!.
										</div>
									</div>
								</div>
								<div class="col-md-3">
									<div class="mb-3">
										<label for="username" class="form-label">Username <span class="text-danger">*</span></label>
										<div class="input-group">
											<span class="input-group-text"><i class="ti ti-id-badge"></i></span>
											<input type="text" class="form-control" id="username" placeholder="Masukkan Username" required
												v-model="username">
										</div>
									</div>
								</div>
								<div class="col-md-3">
									<div class="mb-3">
										<label for="email" class="form-label">Email <span class="text-danger">*</span></label>
										<div class="input-group">
											<span class="input-group-text"><i class="ti ti-inbox"></i></span>
											<input type="text" class="form-control" id="email" placeholder="Masukkan Nama" required
												v-model="email">
										</div>
									</div>
								</div>
								<div class="col-md-3">
									<div class="mb-3">
										<label for="gender" class="form-label">Jenis Kelamin <span class="text-danger">*</span></label>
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
								<div class="col-md-6">
									<div class="mb-3">
										<label class="form-label">Role <span class="text-danger">*</span></label>
										<div class="role-picker">
											<label
												v-for="role in roles"
												:key="role.id"
												class="role-choice"
												:class="{ selected: role_ids.includes(role.id) }"
											>
												<input
													type="checkbox"
													class="form-check-input"
													:value="role.id"
													v-model="role_ids"
												>
												<span>
													<strong>{{ role.name }}</strong>
													<small>{{ role_ids.includes(role.id) ? 'Dipilih' : 'Klik untuk memilih' }}</small>
												</span>
											</label>
										</div>
										<small class="text-muted">Satu pengguna dapat memiliki beberapa role dan memilih role aktif setelah login.</small>
									</div>
								</div>
								<div :class="requiresOutlet ? 'col-md-4' : 'col-md-6'">
									<div class="mb-3">
										<label for="gender" class="form-label">
											No. Telepon
											<span class="text-danger">*</span>
										</label>
										<div class="input-group">
											<span class="input-group-text">
												<i class="ti ti-phone"></i>
											</span>
											<input type="text" class="form-control" id="phone_input" placeholder="Masukkan No. Telepon: " required v-model="phone">
										</div>
									</div>
								</div>
								<div :class="requiresOutlet ? 'col-md-4' : 'col-md-6'">
									<div class="mb-3">
										<label for="birth_date" class="form-label">Tanggal Lahir <span class="text-danger">*</span></label>
										<div class="input-group">
											<VueDatePicker id="birth_date" class="w-100" :enable-time-picker="false" :auto-apply="true"
												format="dd-MM-yyy" placeholder="Pilih Tanggal Lahir" v-model="birth_date">
											</VueDatePicker>
										</div>
									</div>
								</div>
								<div class="col-md-4" v-if="requiresOutlet">
									<div class="mb-3">
										<label for="outlet" class="form-label">Toko <span class="text-danger">*</span></label>
										<div class="input-group">
											<span class="input-group-text"><i class="ti ti-building"></i></span>
											<select id="outlet" class="form-select" required v-model="outlet_id">
												<option value="" selected disabled>Pilih Outlet</option>
												<option v-for="outlet in outlets" :key="outlet.id" :value="outlet.id">
													{{ outlet.name }}
												</option>
											</select>
										</div>
									</div>
								</div>
								<div class="col-md-12">
									<div class="mb-3">
										<label for="address" class="form-label">Alamat <span class="text-danger">*</span></label>
										<div class="input-group">
											<span class="input-group-text"><i class="ti ti-home"></i></span>
											<textarea class="form-control" id="address" rows="3" placeholder="Masukkan Alamat" required
												v-model="address"></textarea>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>

					<!-- Tombol Submit -->
					<div class="d-flex justify-content-end gap-2">
						<button type="reset" class="btn btn-light" @click="clearForm">
							<i class="ti ti-refresh me-1"></i> Reset
						</button>
						<button
							type="submit"
							class="btn btn-primary"
							:disabled="!form.meta.valid || role_ids.length === 0 || (requiresOutlet && !outlet_id)"
						>
							<i class="ti ti-send me-1"></i> Simpan Data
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
import Modal from '../../../components/Modal.vue';
import * as yup from 'yup';
import { useField, useForm } from 'vee-validate';
import useAPI from '../../../composables/api';
import { type Block, type Role } from '../../../types/type';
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
	navigator.mediaDevices.getUserMedia({ video: true })
		.then(stream => {
			videoStream.value = stream;
			if (video.value) {
				video.value.srcObject = stream;
				video.value.play();
			}
		})
		.catch(err => {
			console.error('Error accessing camera:', err);
			alert('Tidak dapat mengakses kamera. Mohon periksa izin kamera Anda.');
			closeCameraModal();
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
		thumbnail.value = file;
		closeCameraModal();
	}
};


const handleFileUpload = (event: any) => {
	const file = event.target.files[0];

	if (file) {
		thumbnail.value = file;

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

const user = computed(() => sessionStorage.getItem('user') || '');

const schema = yup.object().shape({
	id: yup.string(),
	outlet_id: yup.number(),
	username: yup.string().required(),
	gender: yup.string().required(),
	birth_date: yup.string().required(),
	address: yup.string().required(),
	role_ids: yup.array().of(yup.number().required()).min(1).required(),
	email: yup.string().required(),
	phone: yup.string().required(),
	thumbnail: yup.mixed().nullable(),
});

const initialValues = ref<any>(
	{
		id: '',
		outlet_id: 0,
		username: '',
		gender: '',
		birth_date: '',
		address: '',
		role_ids: [],
		email: '',
		phone: '',
		thumbnail: '',
	}
);

const form = ref<any>(null);

form.value = useForm({
	validationSchema: schema,
	initialValues: initialValues.value
});

const { value: id } = useField<string>('id');
const { value: outlet_id } = useField<number>('outlet_id');
const { value: username } = useField<string>('username');
const { value: gender } = useField<string>('gender');
const { value: birth_date } = useField<string>('birth_date');
const { value: address } = useField<string>('address');
const { value: role_ids } = useField<number[]>('role_ids');
const { value: email } = useField<string>('email');
const { value: phone } = useField<string>('phone');
const { value: thumbnail } = useField<any>('thumbnail');

const old_outlet_id = ref<number>(0);

const { postResource, getResource, baseURL } = useAPI();

const roles = ref<Array<Role>>([]);
const selectedOutletRole = computed(() =>
	roles.value.find((role) =>
		role_ids.value.includes(role.id)
		&& ['Kasir', 'Kasir Kantin'].includes(role.name)
	)
);
const requiresOutlet = computed(() => Boolean(selectedOutletRole.value));

const getBlocks = async () => {
	const response = await getResource('/role?limit=1000000&offset=0');
	if (!response.data) {
		toast.error('Gagal mendapatkan data blok, pastikan data blok sudah ada!');
		return;
	}
	roles.value = response.data?.map((item: Block) => ({
		id: item.id,
		name: item.name,
	}));
};

const outlets = ref<Array<any>>([]);
const getOutlets = async () => {
	let response = null;
	if(selectedOutletRole.value?.name === 'Kasir') {
		response = await getResource('/outlet?limit=1000000&offset=0');
	} else if(selectedOutletRole.value?.name === 'Kasir Kantin') {
		response = await getResource(`/outlet?limit=1000000&offset=0&type=kantin`);
	} else {
		response = await getResource(`/outlet?limit=1000000&offset=&type=all`);
	}
	if (response?.data?.data?.length === 0) {
		toast.error('Input data kantin atau cabang terlebih dahulu!');
		return;
	}
	outlets.value = response.data?.data?.map((item: any) => ({
		id: item.id,
		name: item.name,
	}));
};

watch(role_ids, async () => {
	if (requiresOutlet.value) {
		await getOutlets();
	} else {
		outlet_id.value = 0;
	}
}, { deep: true });

const savePrisoner = async () => {
	const body: any = {
		username: username.value,
		email: email.value,
		phone: phone.value,
		gender: gender.value,
		birth_date: new Date(birth_date.value).toISOString().split('T')[0],
		address: address.value,
		role_ids: role_ids.value,
	}

	if(requiresOutlet.value) {
		body.outlet_id = outlet_id.value;
	}

	let isFormData = false;
	if (thumbnail.value) {
		body.thumbnail = thumbnail.value;
		isFormData = true;
	}

	if(user.value && outlet_id.value) {
		body.old_outlet_id = old_outlet_id.value;
	}

	let response: any = null;

	if (user.value) {
		response = await postResource(`/user/${id.value}`, body, true, isFormData);
	} else {
		response = await postResource('/user', body, true, isFormData);
	}
	if (response?.status === true) {
		const message = user.value ? 'Data berhasil diubah!' : 'Data berhasil ditambahkan!';
		toast.success(message);
		clearForm();
		setTimeout(() => {
			router.go(-1);
			sessionStorage.removeItem('user');
		}, 1000);
	}
	return response;
}

const clearForm = () => {
	username.value = "";
	username.value = '';
	gender.value = '';
	birth_date.value = '';
	address.value = '';
	role_ids.value = [];
	email.value = '';
	phone.value = '';
	thumbnail.value = '';
}

const queryClient = useQueryClient();

const mutation = useMutation({
	mutationFn: savePrisoner,
	onSuccess: async () => {
		await queryClient.invalidateQueries({ queryKey: ['user'] });
	},
});

const trySave = async () => {
	await mutation.mutateAsync();
}

onMounted(async () => {
	await getBlocks();
	if (requiresOutlet.value) {
		await getOutlets();
	}
});

onUnmounted(() => {
	sessionStorage.removeItem('user');
	stopCamera();
});

watch(user, (newValue) => {
	if (newValue) {
		const values = JSON.parse(newValue);
		id.value = values.id;
		initialValues.value = {
			username: values.username,
			email: values.email,
			phone: values.phone,
			gender: values.gender,
			birth_date: values.birth_date,
			address: values.address,
			role_ids: values.roles?.map((role: Role) => role.id) ?? [],
			thumbnail: values.thumbnail,
			outlet_id: values.user_outlets?.[0]?.outlet_id,
		};
		old_outlet_id.value = values.user_outlets?.[0]?.outlet_id;
		form.value.setValues(initialValues.value);
	}
}, { immediate: true });

</script>

<style scoped>
.role-picker {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
	gap: .5rem;
	margin-bottom: .4rem;
}

.role-choice {
	display: flex;
	align-items: center;
	gap: .65rem;
	min-height: 58px;
	padding: .65rem .75rem;
	border: 1px solid #e2e5ec;
	border-radius: .65rem;
	background: #fff;
	cursor: pointer;
	transition: border-color .18s ease, background-color .18s ease, box-shadow .18s ease;
}

.role-choice:hover {
	border-color: rgba(var(--bs-primary-rgb), .55);
}

.role-choice.selected {
	border-color: var(--bs-primary);
	background: rgba(var(--bs-primary-rgb), .07);
	box-shadow: 0 0 0 2px rgba(var(--bs-primary-rgb), .08);
}

.role-choice span {
	display: flex;
	flex-direction: column;
	line-height: 1.2;
}

.role-choice small {
	margin-top: .2rem;
	color: #7a8194;
	font-size: .7rem;
}
</style>
