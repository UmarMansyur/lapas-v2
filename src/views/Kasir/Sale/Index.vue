<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import Parent from '../../Layout/Parent.vue';
import { convertToNumber, toIDR, validateInput } from '../../../helpers/function';
import { sessionStore } from '../../../stores/session';
import * as yup from 'yup';
import { useField, useForm } from 'vee-validate';
import ModalSelectProduct from './ModalSelectProduct.vue';
import toast from '../../../helpers/notify';
import useAPI from '../../../composables/api';
import FingerprintSDK from '../../../helpers/FingerPrintSdk';
import { useQueryClient } from '@tanstack/vue-query';
import axios from 'axios';

const session = sessionStore();
const carts = ref<any>([]);
const product_name = ref<string>('');
const cartSchema = yup.object().shape({
	barcode: yup.string().required(),
	product_id: yup.string().required(),
	quantity: yup.string().required(),
	price: yup.string().required(),
	sale_price: yup.string().required(),
	unit_name: yup.string().required(),
});

const { meta: metaCart } = useForm({
	initialValues: {
		barcode: '',
		product_id: '',
		quantity: 1,
		price: 0,
		unit_name: '-',
		sale_price: 0,
	},
	validationSchema: cartSchema,
});

const { value: barcode } = useField<string>('barcode');
const { value: product_id } = useField<string>('product_id');
const { value: quantity } = useField<number>('quantity');
const { value: price } = useField<number>('price');
const { value: sale_price } = useField<number>('sale_price');
const { value: unit_name } = useField<string>('unit_name');

const isPrint = ref<boolean>(true);

const stock = ref<number>(0);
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
		toast.error("Pilih Produk Terlebih Dahulu!");
		return;
	}

	if (stock.value < quantity.value) {
		toast.error("Stok Produk tidak mencukupi");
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


	if (carts.value.length > 0) {
		const existingProduct = carts.value.find((item: any) => item.product_id === product_id.value);
		if (existingProduct) {
			toast.error("Produk sudah ada di keranjang");
			return;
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
		});
	}
	total_cart.value = carts.value.reduce((acc: number, item: any) => {
		return acc + item.total;
	}, 0);

	clearProduct();
	calculateTotal();
	remaining.value = convertToNumber(bayar.value.toString()) - total_cart.value;
	barcode.value = '';
};

// const handleAddToCart = () => {
// 	toast.error("Sistem masih dalam proses maintenance untuk saat ini, silahkan coba lagi nanti!.");
// 	return;
// }

const total_terjual = ref<number>(0);

const totalCartComputed = computed({
	set: (value: number) => {
		total_cart.value = value;
	},
	get: () => {
		return toIDR(total_cart.value);
	}
})

const paymentMethod = ref<string>('cash');

const bayar = ref<number>(0);
const inputBayar = computed({
	set: (value: number) => {
		bayar.value = value;
	},
	get: () => {
		return toIDR(bayar.value);
	}
});

const remaining = ref<number>(0);
const inputRemaining = computed({
	set: (value: number) => {
		remaining.value = value;
	},
	get: () => {
		return toIDR(remaining.value);
	}
});

const handleRemoveFromCart = (index: number) => {
	carts.value.splice(index, 1);
	total_cart.value = carts.value.reduce((acc: number, item: any) => {
		return acc + item.total;
	}, 0);
	if (carts.value.length === 0) {
		total_cart.value = 0;
	}
};

const handleKembalian = (e: Event) => {
	validateInput(e);
	remaining.value = convertToNumber(bayar.value.toString()) - total_cart.value;
}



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
	total_terjual.value = stock.value - quantity.value;
	if(total_terjual.value < 0) {
		total_terjual.value = 0;
		quantity.value = 1;
	}
};
const fingerprint = ref<any>(null);

onMounted(() => {
	if (fingerprint.value === null) {
		fingerprint.value = new FingerprintSDK();
	}
	window.addEventListener('keydown', handleF12);
	nextTick(() => {
		document.getElementById('barcode')?.focus();
	});
});

const handleF12 = (e: KeyboardEvent) => {
	if (e.key === 'F9') {
		e.preventDefault();
		if (fingerprint.value) {
			initiateFingerprint();
		}
		paymentMethod.value = "finger";
	} else if(e.key === 'F8') {
		e.preventDefault();
		cancel();
		paymentMethod.value = 'cash';
	} else if(e.key === "F10") {
		document.getElementById('btn-modal-select-product')?.click();
	}
};

onUnmounted(() => {
	window.removeEventListener('keydown', handleF12);
	if (fingerprint.value) {
		fingerprint.value.stopCapture();
		fingerprint.value = null;
	}
});





const isAuthenticated = ref<boolean>(false);
const isAuthenticating = ref<boolean>(false);
const isScanning = ref<boolean>(false);
const userData = ref<any>(null);

const cancel = async () => {
	// try to fingerprint.value
	if (fingerprint.value) {
		fingerprint.value.stopCapture();
		fingerprint.value = null;
	}
	isAuthenticated.value = false;
	isAuthenticating.value = false;
	userData.value = null;
}

const scanFinger = async () => {
	if (paymentMethod.value === 'finger') {
		if (isAuthenticated.value) {
			cancel();
			initiateFingerprint();
		} else {
			initiateFingerprint();
		}
	} else {
		cancel();
	}
}

const initiateFingerprint = async () => {
	isAuthenticating.value = true;
	isScanning.value = false;
	isAuthenticated.value = false;
	if (fingerprint.value !== null) {
		await fingerprint.value.startCapture();
	} else {
		fingerprint.value = new FingerprintSDK();
		await fingerprint.value.startCapture();
	}
}

watch(session, (value) => {
	if (value && !isScanning.value) {
		handleAuthentication();
	}
})

const handleAuthentication = async () => {
	isScanning.value = true;
	if (session.fingerprint === null) {
		return;
	}
	const response = await postResource('/scan-fingerprint', { fingerprint: session.getFingerprint }, true);
	if (response?.status === true) {
		isAuthenticating.value = false;
		isAuthenticated.value = true;
		userData.value = response.data;
		userData.value.photo = baseURL + '/storage/' + userData.value.photo;
		// toast.success('Autentikasi berhasil!');

	} else {
		toast.error('Data sidik jari tidak ditemukan!');
		isAuthenticating.value = false;
		isAuthenticated.value = false;
		cancel();
		return;
	}

};

const { getResource, postResource, baseURL, printerURL } = useAPI();

const clearProduct = () => {
	product_id.value = '';
	price.value = 0;
	sale_price.value = 0;
	quantity.value = 1;
	sub_total_cart.value = 0;
	unit_name.value = '-';
	stock.value = 0;
};

const handleBarcodeInput = async (event: Event) => {
	const input = event.target as HTMLInputElement;
	const value = input.value;
	if (value.length >= 5) {
		const response = await getResource('/list-product?outlet_id=' + session.active_outlet?.id + '&search=' + value, true);
		if (response) {
			barcode.value = value;
			product_id.value = response?.data?.data[0]?.id;
			price.value = response?.data?.data[0]?.price;
			sale_price.value = response?.data?.data[0]?.sale_price;
			quantity.value = 1;
			stock.value = response?.data?.data[0]?.stock;
			unit_name.value = response?.data?.data[0]?.unit_name;
			product_name.value = response?.data?.data[0]?.name;
			calculateTotal();
		} else {
			clearProduct();
		}
	} else {
		clearProduct();
	}
};

const notes = ref<string>('');

const isLoading = ref<boolean>(false);
const queryClient = useQueryClient();
const saveSales = async () => {
	isLoading.value = true;
	document.getElementById('btn-save')?.setAttribute('disabled', 'disabled');
	const body: any = {
		outlet_id: session.active_outlet?.id,
		type: paymentMethod.value,
		notes: notes.value,
		details: carts.value,
		remaining: paymentMethod.value === 'cash' ? convertToNumber(remaining.value.toString()) : 0,
		payment: paymentMethod.value === 'cash' ? convertToNumber(bayar.value.toString()) : total_cart.value,
		total: total_cart.value,
		is_print: isPrint.value,
	}
	document.getElementById('btn-save')?.removeAttribute('disabled');
	isLoading.value = false;
	if (paymentMethod.value === 'finger') {
		if (!isAuthenticated.value) {
			toast.error('Silakan autentikasi sidik jari terlebih dahulu!');
			return;
		}
		body.prisoner_id = userData.value.id;
	}

	const response = await postResource('/outlet-sale', body, true);
	if (response?.status) {
		if(isPrint.value) {
			await axios.post(printerURL + '/sale.php', {
				...response.data,
				payment: response.data.bayar,
				motivasi: response.data.motivasi,
			});
		}
		toast.success('Transaksi berhasil disimpan');
		clearProduct();
		carts.value = [];
		total_cart.value = 0;
		remaining.value = 0;
		bayar.value = 0;
		paymentMethod.value = 'cash';
		barcode.value = '';
		product_id.value = '';
		price.value = 0;
		sale_price.value = 0;
		quantity.value = 1;
		sub_total_cart.value = 0;
		notes.value = '';
		barcode.value = '';
		userData.value = null;
		cancel();
	}
	await queryClient.invalidateQueries({ queryKey: ['product'] });
};

const handleNewQueue = () => {
	window.open('/outlet/sales', '_blank');
}

const handleTerjual = () => {
	if (total_terjual.value > stock.value) {
		toast.error("Stok tidak mencukupi!");
		total_terjual.value = 0;
	}
	if (total_terjual.value < 0) {
		toast.error("Stok tidak boleh kurang dari 0!");
		total_terjual.value = 0;
	}
	quantity.value = stock.value - total_terjual.value;
	calculateTotal();
};

</script>

<template>
	<Parent>
		<BreadCrumb title="Transaksi Penjualan" subtitle="Transaksi Penjualan">
		</BreadCrumb>
		<div class="row my-3">
			<div class="col-md-12">
				<div class="alert alert-info">
					<i class="ti ti-info-circle me-2"></i>
					Usahakan agar transaksi penjualan dilakukan tiap pembelian dari pembeli, jangan menunggu hingga akhir hari untuk di inputkan ke sistem. Hal tersebut untuk mengurangi kesalahan dan <b>Kelelahan</b> dari kasir dalam melakukan input transaksi penjualan.
				</div>
			</div>
		</div>
		<div class="card">
			<div class="card-header bg-light d-flex justify-content-between align-items-center">
				<h5 class="mb-0">Form Penjualan Produk</h5>
			</div>
			<div class="card-body">
				<div class="row mb-4">
					<div class="col-md-4 mb-3">
						<label for="barcode" class="form-label">Pilih Produk</label>
						<div class="input-group">
							<input type="text" class="form-control" id="barcode" placeholder="Scan Barcode"
								v-model="barcode" @change="handleBarcodeInput" ref="inputAutoFocus"/>
							<button class="btn-secondary btn rounded-end-1" type="button" data-bs-toggle="modal"
								data-bs-target="#modal-select-product" id="btn-modal-select-product">
								<i class="ti ti-barcode fs-20"></i>
							</button>
							<ModalSelectProduct @select-product="getProduct"></ModalSelectProduct>

						</div>
					</div>

					<div class="col-md-4 mb-3">
						<label for="unit" class="form-label">Satuan</label>
						<input type="text" class="form-control" id="unit" v-model="unit_name" disabled />
					</div>
					<div class="col-md-4 mb-3">
						<label for="stock" class="form-label">Stok Fisik</label>
						<input type="text" class="form-control" id="stock" v-model="stock" disabled />
					</div>
					<div class="col-md-3 mb-3">
						<label for="quantity" class="form-label">Jumlah</label>
						<input type="number" class="form-control" id="quantity" v-model="quantity" min="1"
							@input="calculateTotal" @keydown.enter="handleAddToCart" />
					</div>
					<div class="col-md-3 mb-3">
						<label for="quantity" class="form-label">Stok Fisik Akhir</label>
						<input type="number" class="form-control" id="quantity" v-model="total_terjual" min="1"
							@input="handleTerjual()" disabled />
					</div>
					<div class="col-md-3">
						<label for="price" class="form-label">Harga Jual</label>
						<div class="input-group">
							<span class="input-group-text">
								<i class="ti ti-cash"></i>
							</span>
							<input type="text" class="form-control" id="price" placeholder="0" v-model="inputSalePrice"
								disabled />
						</div>
					</div>
					<div class="col-md-3 mb-3">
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
							<tr v-for="(item, index) in carts" :key="item.id">
								<td class="text-center">{{ Number(index) + 1 }}</td>
								<td>{{ item.product_name }}</td>
								<td class="text-center">
									{{ toIDR(item.quantity) }} {{ item.unit_name }}
								</td>
								<td class="text-end">Rp {{ toIDR(item.price) }}</td>
								<td class="text-end">Rp {{ toIDR(item.total) }}</td>
								<td class="text-center">
									<div class="btn-group btn-group-sm">
										<button type="button" class="btn btn-danger"
											@click="handleRemoveFromCart(Number(index))">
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
				<div class="row">
					<div :class="paymentMethod === 'cash' ? 'col-md-4' : 'col-md-12'">
						<label for="payment_method" class="form-label">Metode Pembayaran</label>
						<select class="form-select" id="payment_method" v-model="paymentMethod" @change="scanFinger">
							<option value="" disabled>Pilih Metode Pembayaran</option>
							<option value="finger">Fingerprint</option>
							<option value="cash">Pembayaran Tunai</option>
						</select>
					</div>
					<div class="col-md-4" v-if="paymentMethod === 'cash'">
						<label for="bayar" class="form-label">Bayar</label>
						<input type="text" class="form-control" id="bayar" placeholder="0" v-model="inputBayar"
							@input="handleKembalian" />
					</div>
					<div class="col-md-4" v-if="paymentMethod === 'cash'">
						<label for="bayar" class="form-label">Kembalian</label>
						<input type="text" class="form-control" id="bayar" placeholder="0" v-model="inputRemaining"
							@input="validateInput" disabled/>
					</div>
				</div>
				<div class="row" v-if="paymentMethod === 'finger' && !isAuthenticated">
					<div class="col-md-12 mt-2">
						<div class="alert alert-primary">
							<div class="text-center">
								<i class="fas fa-fingerprint me-2" style="font-size: 50px;"></i>

							</div>
							Silakan letakkan jari Anda pada sensor sidik jari untuk melakukan autentikasi. Tekan tombol
							ulangi capture jika Anda ingin mengulangi
							proses capture sidik jari.
						</div>
					</div>
				</div>
				<div v-if="isAuthenticated" class="mt-4">
					<div class="row">
						<div class="col-md-12">

							<div class="text-center mb-4">
								<div class="position-relative d-inline-block">
									<div class="d-flex rounded-circle overflow-hidden"
										style="width: 100px; height: 100px;">
										<img :src="userData?.photo" class="rounded-circle border" alt="User Photo"
											width="100" height="100" v-if="userData?.photo">
									</div>
									<span
										class="position-absolute bottom-0 end-0 bg-info rounded-circle p-1 border border-white"
										style="width: 30px; height: 30px;">
										<i class="fas fa-check text-white small"></i>
									</span>
								</div>
								<h5 class="mt-3 mb-1">{{ userData?.name }}</h5>
								<p class="text-muted small mb-0">NIK: {{ userData?.nik }}</p>
								<p class="text-muted small mb-0">No. Registrasi: {{ userData?.registration_number }}</p>
							</div>
							<div class="bg-light rounded p-3 mb-3">
								<div class="d-flex justify-content-between">
									<span class="text-muted">Saldo Saat Ini</span>
									<span class="fw-bold text-primary">{{ new Intl.NumberFormat('id-ID', {
										style: 'decimal',
										currency: 'IDR'
									}).format(userData?.balance) }}</span>
								</div>
								<small class="text-muted d-block mt-2">
									<i class="fas fa-clock me-1"></i>
									Terakhir diperbarui: {{ new
										Date(userData?.balance_history[0]?.created_at).toLocaleString('id-ID', {
											dateStyle:
												'short', timeStyle: 'short'
										}) }}
								</small>
							</div>
						</div>
					</div>
				</div>
				<!-- togglw switch cetak -->
				<div class="my-3">
					<label for="isPrint" class="form-label">Cetak Struk</label>
					<div class="form-check form-switch">
						<input class="form-check-input" type="checkbox" id="isPrint" v-model="isPrint">
						<label class="form-check-label" for="isPrint">Aktifkan untuk mencetak struk setelah transaksi
							selesai</label>
					</div>
				</div>
				<div class="d-flex justify-content-end gap-2 mt-3">
					<button type="button" class="btn btn-secondary" @click="initiateFingerprint"
						v-if="paymentMethod === 'finger'">
						<i class="ti ti-circle-plus me-1"></i> Ulangi Capture Sidik Jari
					</button>
					<button type="button" class="btn btn-success" @click="handleNewQueue">
						<i class="ti ti-circle-plus me-1"></i> Antrian Baru
					</button>
					<button type="button" class="btn btn-primary" @click="saveSales"
						:disabled="carts.length === 0 || (paymentMethod === 'cash' && convertToNumber(remaining.toString()) < 0) || (paymentMethod === 'finger' && !isAuthenticated) || isLoading"
						id="btn-save">
						<i class="ti ti-send me-1"></i> Proses Transaksi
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
	0% {
		opacity: 0.6;
	}

	50% {
		opacity: 1;
	}

	100% {
		opacity: 0.6;
	}
}

.toast {
	opacity: 1 !important;
}
</style>
