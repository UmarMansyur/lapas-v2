<script setup lang="ts">
declare const $: any;
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import Parent from '../../Layout/Parent.vue';
import Modal from '../../../components/Modal.vue';
import { loadSelect2, toIDR } from '../../../helpers/function';
import { sessionStore } from '../../../stores/session';
import ModalProduct from '../Product/ModalProduct.vue';
import * as yup from 'yup';
import { useField, useForm } from 'vee-validate';
import ModalSelectProduct from './ModalSelectProduct.vue';
import toast from '../../../helpers/notify';
import useAPI from '../../../composables/api';
import router from '../../../router';
import FingerprintSDK from '../../../helpers/FingerPrintSdk';

const session = sessionStore();
const currentDate = ref(new Date().toISOString().split('T')[0]);
const carts = ref<any>([]);
const product_name = ref<string>('');
const stock  = ref<number>(0);
const cartSchema = yup.object().shape({
	barcode: yup.string().required(),
	product_id: yup.string().required(),
	quantity: yup.string().required(),
	price: yup.string().required(),
	sale_price: yup.string().required(),
});

const { meta: metaCart } = useForm({
	initialValues: {
		barcode: '',
		product_id: '',
		quantity: 1,
		price: 0,
		sale_price: 0,
		unit_name: '-',
	},
	validationSchema: cartSchema,
});

const { value: barcode } = useField<string>('barcode');
const { value: product_id } = useField<string>('product_id');
const { value: quantity } = useField<number>('quantity');
const { value: price } = useField<number>('price');
const { value: sale_price } = useField<number>('sale_price');
const { value: unit_name } = useField<string>('unit_name');

const outlet_id = ref<string>('');

const getProduct = (value: any) => {
	product_id.value = value?.id;
	barcode.value = value?.name;
	product_name.value = value?.name;
	price.value = value?.price;
	sale_price.value = value?.sale_price;
	unit_name.value = value?.unit_name;
	quantity.value = 1;
	stock.value = value?.stock;
	calculateTotal();
}

const sub_total_cart = ref<number>(0);

const handleAddToCart = () => {
	if (!barcode.value) {
		toast.error("Barcode tidak boleh kosong");
		return;
	}

	if (!product_id.value) {
		toast.error("Produk tidak boleh kosong");
		return;
	}

	if (!quantity.value) {
		toast.error("Jumlah tidak boleh kosong");
		return;
	}

	if (!price.value) {
		toast.error("Harga tidak boleh kosong");
		return;
	}

	if (!sale_price.value) {
		toast.error("Harga jual tidak boleh kosong");
		return;
	}

	if (quantity.value < 1) {
		toast.error("Jumlah tidak boleh kurang dari 1");
		return;
	}

	// jika stock 0
	if (stock.value < 1) {
		toast.error("Stok tidak tersedia");
		return;
	}

	if (quantity.value > stock.value) {
		toast.error("Jumlah melebihi stok yang tersedia");
		return;
	}


	if (carts.value.length > 0) {
		const existingProduct = carts.value.find((item: any) => item.product_id === product_id.value);
		if (existingProduct) {
			existingProduct.quantity += quantity.value;
			existingProduct.total = existingProduct.quantity * existingProduct.sale_price;
		} else {
			carts.value.push({
				product_id: product_id.value,
				product_name: product_name.value,
				product: barcode.value,
				quantity: quantity.value,
				price: sale_price.value,
				sale_price: sale_price.value,
				unit_name: unit_name.value,
				total: quantity.value * sale_price.value,
				max_stock: stock.value,
				buy_price: price.value
			});
		}
	} else {
		carts.value.push({
			product_id: product_id.value,
			product_name: product_name.value,
			product: barcode.value,
			quantity: quantity.value,
			price: sale_price.value,
			sale_price: sale_price.value,
			unit_name: unit_name.value,
			total: quantity.value * sale_price.value,
			max_stock: stock.value,
			buy_price: price.value
		});
	}
	total_cart.value = carts.value.reduce((acc: number, item: any) => {
		return acc + item.total;
	}, 0);


	clearProduct();
	calculateTotal();
	barcode.value = '';
};

const totalCartComputed = computed({
	set: (value: number) => {
		total_cart.value = value;
	},
	get: () => {
		return toIDR(total_cart.value);
	}
})

const handleRemoveFromCart = (index: number) => {
	carts.value.splice(index, 1);
	total_cart.value = carts.value.reduce((acc: number, item: any) => {
		return acc + item.total;
	}, 0);
	if (carts.value.length === 0) {
		total_cart.value = 0;
	}
	toast.success('Produk berhasil dihapus dari keranjang');
};

const handleEditCart = (index: number) => {
	const item = carts.value[index];
	
	barcode.value = item.product;
	product_id.value = item.product_id;
	product_name.value = item.product_name;
	quantity.value = item.quantity;
	price.value = item.buy_price || 0;
	sale_price.value = item.sale_price;
	unit_name.value = item.unit_name;
	stock.value = item.max_stock || 0;
	
	calculateTotal();
	
	handleRemoveFromCart(index);
	toast.success('Silakan ubah data produk di form atas');
};


const inputPrice = computed({
	set: (value: number) => {
		price.value = value;
	},
	get: () => {
		return toIDR(price.value);
	}
});

const inputSalePrice = computed({
	set: (value: number) => {
		sale_price.value = value;
	},
	get: () => {
		return toIDR(sale_price.value);
	}
});

const grandTotalComputed = computed({
	set: (value: number) => {
		sub_total_cart.value = value;
	},
	get: () => {
		return toIDR(sub_total_cart.value);
	}
});

const total_cart = ref<number>(0);

const calculateTotal = () => {
	if (quantity.value && price.value) {
		sub_total_cart.value = quantity.value * sale_price.value;
	} else {
		sub_total_cart.value = 0;
	}
};

onMounted(() => {
	loadSelect2('outlet', 'outlet?type=all', 'Pilih Outlet');
	$('#outlet').on('change', function (this: HTMLSelectElement) {
		const selectedValue = $(this).val();
		if (selectedValue) {
			outlet_id.value = selectedValue.toString();
		} else {
			outlet_id.value = '';
		}
	});

	if (fingerprint.value === null) {
		fingerprint.value = new FingerprintSDK();
	}
});

const { getResource, postResource, patchResource } = useAPI();

const clearProduct = () => {
	product_id.value = '';
	price.value = 0;
	sale_price.value = 0;
	quantity.value = 1;
	sub_total_cart.value = 0;
	barcode.value = '';
	product_name.value = '';
	stock.value = 0;
	unit_name.value = '-';
};

const handleBarcodeInput = async (event: Event) => {
	const input = event.target as HTMLInputElement;
	const value = input.value;
	if (value.length >= 5) {
		const response = await getResource('/product/' + value, true);
		if (response?.status === true) {
			if(response.data?.id === undefined) {
				toast.error('Produk tidak ditemukan');
				return;
			}
			barcode.value = value;
			product_id.value = response.data.id;
			price.value = response.data.price;
			sale_price.value = response.data.sale_price;
			stock.value = response.data.stock;
			product_name.value = response.data.name;
			unit_name.value = response.data.unit_name;
			quantity.value = 1;
			calculateTotal();
		} else {
			clearProduct();
		}
	} else {
		clearProduct();
	}
};

const notes = ref<string>('');

// ============================
// Fingerprint Karyawan Logic
// ============================
const fingerprint = ref<any>(null);
const isKaryawanAuthenticating = ref(false);
const isKaryawanAuthenticated = ref(false);
const isScanning = ref(false);
const karyawanData = ref<any>(null);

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

		// Auto-verify draft setelah fingerprint berhasil
		session.clearFingerprint();
		await fingerprint.value?.stopCapture();
		isScanning.value = false;

		if (draftSale.value?.id) {
			await saveSales();
		}
		return;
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

const useAlternativeAuth = ref(false);
const nip = ref('');
const password = ref('');
const isVerifyingPassword = ref(false);

const verifyByPassword = async () => {
	if (!nip.value || !password.value) {
		toast.error('NIP dan Kata Sandi harus diisi!');
		return;
	}
	isVerifyingPassword.value = true;
	const response = await postResource('/verify-supervisor-auth', {
		type: 'password',
		nip: nip.value,
		password: password.value,
	}, true);
	isVerifyingPassword.value = false;

	if (response?.status === true) {
		isKaryawanAuthenticated.value = true;
		isKaryawanAuthenticating.value = false;
		useAlternativeAuth.value = false;
		karyawanData.value = response.data;
		toast.success('Karyawan terverifikasi: ' + (karyawanData.value?.nama || '-'));

		// Auto-verify draft setelah login NIP/sandi berhasil
		if (draftSale.value?.id) {
			await saveSales();
		}
	} else {
		toast.error(response?.message || 'Kredensial tidak valid!');
	}
};

const resetKaryawan = async () => {
	isKaryawanAuthenticated.value = false;
	isKaryawanAuthenticating.value = false;
	karyawanData.value = null;
	useAlternativeAuth.value = false;
	nip.value = '';
	password.value = '';
	await fingerprint.value?.stopCapture();
	session.clearFingerprint();
};

// ============================
// Save Logic (2-step: draft → verify)
// ============================
const draftSale = ref<any>(null);
const isSaving = ref(false);

// Step 1: simpan sebagai draft dulu, lalu buka modal finger
const openVerifyModal = async () => {
	if (carts.value.length === 0 || !outlet_id.value) return;
	if (isSaving.value) return; // Prevent double-click

	isSaving.value = true;
	const response = await postResource('/sales', {
		outlet_id: outlet_id.value,
		note: notes.value,
		details: carts.value,
	}, true);
	isSaving.value = false;

	if (!response?.status) {
		toast.error(response?.message || 'Gagal membuat draft transaksi');
		return;
	}

	draftSale.value = response.data;
	toast.success('Draft transaksi dibuat: ' + draftSale.value.invoice_number);

	await resetKaryawan();
	const modalEl = document.getElementById('modal-verify-karyawan-sales');
	if (modalEl) {
		// @ts-ignore
		const modal = new bootstrap.Modal(modalEl);
		modal.show();
	}
};

// Step 2: verifikasi dengan fingerprint karyawan
const saveSales = async () => {
	if (!isKaryawanAuthenticated.value || !karyawanData.value) {
		toast.error('Verifikasi karyawan terlebih dahulu!');
		return;
	}
	if (!draftSale.value?.id) {
		toast.error('Draft transaksi tidak ditemukan');
		return;
	}

	isSaving.value = true;
	const response = await patchResource(`/sales/${draftSale.value.id}/verify`, {
		karyawan_id: karyawanData.value.id,
	}, true);
	isSaving.value = false;

	if (response?.status) {
		toast.success('Transaksi berhasil diverifikasi');
		clearProduct();
		carts.value = [];
		total_cart.value = 0;
		draftSale.value = null;
		await resetKaryawan();

		const modalEl = document.getElementById('modal-verify-karyawan-sales');
		if (modalEl) {
			// @ts-ignore
			const modal = bootstrap.Modal.getInstance(modalEl);
			modal?.hide();
		}

		setTimeout(() => {
			router.push({ name: 'Sales' });
		}, 1000);
	} else {
		toast.error(response?.message || 'Verifikasi gagal');
	}
};

const handleNewQueue = () => {
	window.open('/sales/store', '_blank');
}

</script>

<template>
	<Parent>
		<BreadCrumb title="Transaksi Penjualan" subtitle="Transaksi dari Gudang ke Outlet">
			<div class="page-btn gap-2 d-flex">
				<button @click="$router.go(-1)" type="button" class="btn btn-white text-dark">
					<i class="ti ti-arrow-back me-1"></i>
					Kembali
				</button>
			</div>
		</BreadCrumb>

		<!-- Modal Verifikasi Karyawan -->
		<Modal modal_id="modal-verify-karyawan-sales" title="Verifikasi Karyawan — Konfirmasi Penjualan" modalClass="modal-md" :static="true">
			<div class="modal-body">
				<div class="text-center mb-4">
					<div class="bg-light rounded-circle d-inline-flex justify-content-center align-items-center mb-3"
						 style="width: 80px; height: 80px;">
						<i class="fas fa-fingerprint fa-3x"
						   :class="isKaryawanAuthenticated ? 'text-success' : isKaryawanAuthenticating ? 'text-primary fingerprint-animation' : 'text-muted'"></i>
					</div>
					<h6 class="mb-1">Verifikasi Identitas Penanggung Jawab</h6>
					<p v-if="draftSale" class="badge bg-warning text-dark mb-1">Draft: {{ draftSale.invoice_number }}</p>
					<p class="text-muted small mb-0">
						Scan sidik jari karyawan untuk memproses transaksi. Stok dan akuntansi akan diupdate setelah verifikasi.
					</p>
				</div>

				<!-- Belum scan -->
				<div v-if="!isKaryawanAuthenticated && !isKaryawanAuthenticating && !useAlternativeAuth" class="text-center">
					<button class="btn btn-primary px-4 mb-3" @click="initiateKaryawanFingerprint">
						<i class="ti ti-fingerprint me-2"></i>
						Mulai Scan Sidik Jari
					</button>
					<div>
						<button class="btn btn-link" @click="useAlternativeAuth = true">Atau Gunakan NIP & Kata Sandi</button>
					</div>
				</div>

				<!-- Login NIP & Password -->
				<div v-if="useAlternativeAuth && !isKaryawanAuthenticated" class="text-start">
					<div class="mb-3">
						<label for="karyawan_nip" class="form-label d-block">NIP Karyawan</label>
						<input type="text" id="karyawan_nip" v-model="nip" class="form-control" placeholder="Masukkan NIP" />
					</div>
					<div class="mb-3">
						<label for="karyawan_pass" class="form-label d-block">Kata Sandi</label>
						<input type="password" id="karyawan_pass" v-model="password" class="form-control" @keyup.enter="verifyByPassword" placeholder="Masukkan Kata Sandi" />
					</div>
					<div class="d-flex justify-content-between mt-4">
						<button class="btn btn-link p-0" @click="useAlternativeAuth = false">Kembali ke Scan</button>
						<button class="btn btn-primary" @click="verifyByPassword" :disabled="isVerifyingPassword || !nip || !password">
							<span v-if="isVerifyingPassword" class="spinner-border spinner-border-sm me-2"></span>
							<i v-else class="ti ti-check me-1"></i> Validasi
						</button>
					</div>
				</div>

				<!-- Sedang scanning -->
				<div v-if="isKaryawanAuthenticating && !isKaryawanAuthenticated && !useAlternativeAuth" class="text-center">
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

				<!-- Ringkasan transaksi -->
				<div class="mt-4 p-3 bg-light rounded" v-if="draftSale">
					<h6 class="mb-3">Ringkasan Transaksi</h6>
					<div class="d-flex justify-content-between mb-2">
						<span class="text-muted">No. Invoice</span>
						<span class="fw-semibold font-monospace">{{ draftSale.invoice_number }}</span>
					</div>
					<div class="d-flex justify-content-between mb-2">
						<span class="text-muted">Jumlah Item</span>
						<span class="fw-semibold">{{ draftSale.warehouse_sale_details?.length || carts.length }} produk</span>
					</div>
					<div class="d-flex justify-content-between mb-2">
						<span class="text-muted">Total</span>
						<span class="fw-semibold">Rp {{ new Intl.NumberFormat('id-ID').format(draftSale.total) }}</span>
					</div>
					<div class="d-flex justify-content-between">
						<span class="text-muted">Operator</span>
						<span class="fw-semibold">{{ session.user?.username }}</span>
					</div>
					<div class="mt-2 alert alert-warning py-2 mb-0 small">
						<i class="ti ti-alert-triangle me-1"></i>
						Stok dan akuntansi <strong>belum berubah</strong>. Akan diproses setelah karyawan scan sidik jari.
					</div>
				</div>
			</div>
			<div class="modal-footer">
				<button type="button" class="btn btn-secondary" data-bs-dismiss="modal" @click="resetKaryawan">
					<i class="ti ti-x me-1"></i>Batal
				</button>
				<button type="button" class="btn btn-primary" @click="saveSales"
						:disabled="!isKaryawanAuthenticated || isSaving">
					<span v-if="isSaving" class="spinner-border spinner-border-sm me-2"></span>
					<i v-else class="ti ti-send me-1"></i>
					{{ isSaving ? 'Menyimpan...' : 'Proses Transaksi' }}
				</button>
			</div>
		</Modal>

		<div class="card mb-3">
			<div class="card-header bg-light">
				<h5 class="mb-0">Informasi Transaksi</h5>
			</div>
			<div class="card-body">
				<div class="row">

					<div class="col-md-6 mb-3">
						<label for="transaction_date" class="form-label">Tanggal Transaksi</label>
						<div class="input-group">
							<input type="date" class="form-control" id="transaction_date" v-model="currentDate"
								disabled />
							<span class="input-group-text">
								<i class="ti ti-calendar"></i>
							</span>
						</div>
					</div>
					<div class="col-md-6 mb-3">
						<label for="operator" class="form-label">Operator Gudang</label>
						<select class="form-select py-2" id="operator" disabled>
							<option value="">{{ session.user?.username }}</option>
						</select>
					</div>
				</div>
				<div class="row">
					<div class="col-md-12 mb-3">
						<label for="outlet" class="form-label">Outlet Tujuan</label>
						<select class="form-select" id="outlet"></select>
					</div>
				</div>
			</div>
		</div>

		<div class="card">
			<div class="card-header bg-light d-flex justify-content-between align-items-center">
				<h5 class="mb-0">Detail Produk</h5>
				<button type="button" class="btn btn-primary d-flex align-items-center" data-bs-toggle="modal"
					data-bs-target="#modal-product">
					<i class="ti ti-circle-plus me-2"></i> Tambah Produk
				</button>
				<ModalProduct />
			</div>
			<div class="card-body">
				<div class="row mb-4">
					<div class="col-md-4 mb-3">
						<label for="barcode" class="form-label">Pilih Produk <span class="text-danger">*</span></label>
						<div class="input-group">
							<input type="text" class="form-control" id="barcode" placeholder="Scan Barcode"
								v-model="barcode" @change="handleBarcodeInput" />
							<button class="btn-secondary btn rounded-end-1" type="button" data-bs-toggle="modal"
								data-bs-target="#modal-select-product">
								<i class="ti ti-barcode fs-20"></i>
							</button>
							<ModalSelectProduct @select-product="getProduct"></ModalSelectProduct>
						</div>
					</div>
					<div class="col-md-3 mb-3">
						<label for="quantity" class="form-label">Jumlah <span class="text-danger">*</span></label>
						<input type="number" class="form-control" id="quantity" v-model="quantity" min="1"
							@input="calculateTotal" />
					</div>
					<div class="col-md-2 mb-3">
						<label for="quantity" class="form-label">Satuan</label>
						<input type="text" class="form-control" id="quantity" v-model="unit_name" disabled />
					</div>
					<div class="col-md-3 mb-3">
						<label for="quantity" class="form-label">Stok Tersedia</label>
						<input type="text" class="form-control" id="quantity" v-model="stock" disabled />
					</div>
					<div class="col-md-4 mb-3">
						<label for="price" class="form-label">Harga Beli</label>
						<div class="input-group">
							<span class="input-group-text">
								<i class="ti ti-cash"></i>
							</span>
							<input type="text" class="form-control" id="price" placeholder="0" v-model="inputPrice"
								disabled />
						</div>
					</div>
					<div class="col-md-4">
						<label for="price" class="form-label">Harga Jual</label>
						<div class="input-group">
							<span class="input-group-text">
								<i class="ti ti-cash"></i>
							</span>
							<input type="text" class="form-control" id="price" placeholder="0" v-model="inputSalePrice"
								disabled />
						</div>
					</div>
					<div class="col-md-4 mb-3">
						<label for="total" class="form-label">Total</label>
						<div class="input-group">
							<span class="input-group-text">
								<i class="ti ti-cash"></i>
							</span>
							<input type="text" class="form-control" id="total" placeholder="0"
								v-model="grandTotalComputed" disabled />
						</div>

					</div>
					<div class="col-md-12 mb-3 d-flex align-items-end justify-content-end">
						<button type="button" class="btn btn-primary p-2 me-2" @click="handleAddToCart"
							:disabled="!metaCart.valid">
							<i class="ti ti-shopping-cart"></i> Tambah ke Keranjang
						</button>
					</div>
				</div>

				<div class="table-responsive">
					<table class="table table-bordered table-hover">
						<thead class="table-light">
							<tr>
								<th scope="col" width="5%">No</th>
								<th scope="col" width="30%">Nama Produk</th>
								<th scope="col" width="15%" class="text-center">Jumlah</th>
								<th scope="col" width="20%" class="text-end">Harga Satuan</th>
								<th scope="col" width="20%" class="text-end">Total</th>
								<th scope="col" width="10%" class="text-center">Aksi</th>
							</tr>
						</thead>
						<tbody>
							<tr v-for="(item, index) in carts" :key="(item as any).id">
								<td class="text-center">{{ Number(index) + 1 }}</td>
								<td>{{ (item as any).product_name }}</td>
								<td class="text-center">
									{{ toIDR((item as any).quantity) }} {{ (item as any).unit_name }}
								</td>
								<td class="text-end">Rp {{ toIDR((item as any).price) }}</td>
								<td class="text-end">Rp {{ toIDR((item as any).total) }}</td>
								<td class="text-center">
									<div class="btn-group btn-group-sm">
										<button type="button" class="btn btn-warning text-white"
											@click="handleEditCart(Number(index))" title="Edit Item">
											<i class="ti ti-edit"></i>
										</button>
										<button type="button" class="btn btn-danger"
											@click="handleRemoveFromCart(Number(index))" title="Hapus Item">
											<i class="ti ti-trash"></i>
										</button>
									</div>
								</td>
							</tr>
						</tbody>
						<tfoot>
							<tr>
								<th colspan="4" class="text-end">Total Keseluruhan:</th>
								<th class="text-end">Rp {{ totalCartComputed }}</th>
								<th></th>
							</tr>
						</tfoot>
					</table>
				</div>

				<div class="row mt-4">
					<div class="col-md-6 mb-3">
						<label for="notes" class="form-label">Catatan Transaksi</label>
						<textarea class="form-control" id="notes" rows="3"
							placeholder="Tambahkan catatan jika diperlukan" v-model="notes"></textarea>
					</div>
					<div class="col-md-6">
						<div class="card bg-light">
							<div class="card-body">
								<div class="d-flex justify-content-between mb-2">
									<span>Subtotal:</span>
									<span>Rp {{ totalCartComputed }}</span>
								</div>
								<div class="d-flex justify-content-between mb-2">
									<span>Diskon:</span>
									<span>Rp 0</span>
								</div>
								<div class="d-flex justify-content-between fw-bold">
									<span>Total Akhir:</span>
									<span>Rp {{ totalCartComputed }}</span>
								</div>
							</div>
						</div>
					</div>
				</div>

				<div class="d-flex justify-content-end gap-2 mt-3">
					<button type="button" class="btn btn-success" @click="handleNewQueue">
						<i class="ti ti-circle-plus me-1"></i> Antrian Baru
					</button>
					<button type="button" class="btn btn-primary" @click="openVerifyModal" :disabled="carts.length === 0 || !outlet_id || isSaving">
						<i class="ti ti-fingerprint me-1"></i> Proses Transaksi
					</button>
				</div>
			</div>
		</div>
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