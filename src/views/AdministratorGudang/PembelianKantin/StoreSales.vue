<script setup lang="ts">
declare const $: any;
import { computed, onMounted, ref } from 'vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import Parent from '../../Layout/Parent.vue';
import { toIDR } from '../../../helpers/function';
import { sessionStore } from '../../../stores/session';
import * as yup from 'yup';
import { useField, useForm } from 'vee-validate';
import ModalSelectProduct from './ModalSelectProduct.vue';
import toast from '../../../helpers/notify';
import useAPI from '../../../composables/api';
import router from '../../../router';
import Sweet from '../../../helpers/SweetAlert2';
import { useRoute } from 'vue-router';

const session = sessionStore();
const supplier = ref<string>('');
const carts = ref<any>([]);
const product_name = ref<string>('');
const stock = ref<number>(0);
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

	if (carts.value.length > 0) {
		const existingProduct = carts.value.find((item: any) => item.product_id === product_id.value);
		if (existingProduct) {
			existingProduct.quantity += quantity.value;
			existingProduct.total = existingProduct.quantity * existingProduct.price;
		} else {
			carts.value.push({
				product_id: product_id.value,
				product_name: product_name.value,
				product: barcode.value,
				quantity: quantity.value,
				price: price.value,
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
			price: price.value,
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

const route = useRoute();
const id = ref<string | null>(null);
onMounted(async () => {
	id.value = route.params.id as string | null;
	if (id.value !== null) {
		document.getElementById('layer')!.style.display = 'flex';
		const response = await getResource('/pembelian-kantin/' + id.value, true);
		document.getElementById('layer')!.style.display = 'none';
		if (response?.status === true) {
			carts.value = response.data.detail.map((item: any) => ({
				product_id: item.product_id,
				product_name: item.product?.name || item.product?.barcode,
				quantity: item.jumlah,
				price: item.harga_beli,
				sale_price: item.product?.sale_price,
				unit_name: item.product?.unit?.name || '-',
				total: item.jumlah * item.harga_beli,
			}));
			total_cart.value = carts.value.reduce((acc: number, item: any) => {
				return acc + item.total;
			}, 0);
			supplier.value = response.data.supplier;
		} else {
			toast.error('Gagal memuat data pembelian');
		}
	}
});

const { getResource, postResource, putResource } = useAPI();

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
			if (response.data?.id === undefined) {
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


const saveSales = async () => {
	Sweet.confirm("Apakah anda yakin ingin menyimpan transaksi ini?", async () => {
		if (session.active_outlet === null) {
			toast.error('Outlet tidak ditemukan, silahkan login ulang!');
			return;
		}
		// supplier harus diisi
		if (!supplier.value) {
			toast.error('Nama Supplier harus diisi!');
			return;
		}

		let response = null;

		if (id.value !== null) {
			await putResource('/pembelian-kantin/' + id.value, {
				outlet_id: session.active_outlet.id,
				user_id: session.user?.id,
				supplier: supplier.value,
				details: carts.value.map((item: any) => ({
					product_id: item.product_id,
					harga_beli: item.price,
					jumlah: item.quantity,
					jumlah_retur: 0,
					total_harga: item.price * item.quantity,
					total_harga_retur: 0,
				})),
			}, true);
		} else {
			response = await postResource('/pembelian-kantin', {
				outlet_id: session.active_outlet.id,
				user_id: session.user?.id,
				supplier: supplier.value,
				details: carts.value.map((item: any) => ({
					product_id: item.product_id,
					harga_beli: item.price,
					jumlah: item.quantity,
					jumlah_retur: 0,
					total_harga: item.price * item.quantity,
					total_harga_retur: 0,
				})),
			}, true);
		}

		if (response?.status) {
			toast.success('Transaksi berhasil disimpan');
			clearProduct();
			carts.value = [];
			total_cart.value = 0;
			setTimeout(() => {
				router.push({
					name: 'Sales'
				});
			}, 1000);
		}
	});
};


</script>

<template>
	<Parent>
		<BreadCrumb title="Tambah Pembelian Kantin" subtitle="Pembelian Kantin akan menambah stok produk di kantin">
			<div class="page-btn gap-2 d-flex">
				<button @click="$router.go(-1)" type="button" class="btn btn-white text-dark">
					<i class="ti ti-arrow-back me-1"></i>
					Kembali
				</button>
			</div>
		</BreadCrumb>

		<div class="card">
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
					<div class="col-md-5 mb-3">
						<label for="quantity" class="form-label">Satuan</label>
						<input type="text" class="form-control" id="quantity" v-model="unit_name" disabled />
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
							<tr v-for="(item, index) in carts" :key="item.id">
								<td class="text-center">{{ Number(index) + 1 }}</td>
								<td>{{ item.product_name }}</td>
								<td class="text-center">
									{{ toIDR(item.quantity) }} {{ item.unit_name }}
								</td>
								<td class="text-end">Rp {{ new Intl.NumberFormat('id-ID', {
									style: 'decimal',
									currency: 'IDR',
									maximumFractionDigits: 0,
								}).format(item.price) }}</td>
								<td class="text-end">Rp 
									{{ new Intl.NumberFormat('id-ID', {
										style: 'decimal',
										currency: 'IDR',
										maximumFractionDigits: 0,
									}).format(item.total) }}
								</td>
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
						<label for="notes" class="form-label">Nama Supplier <span class="text-danger">*</span></label>
						<textarea class="form-control" type="text" id="supplier" placeholder="Nama Supplier" rows="3"
							v-model="supplier"></textarea>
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
					<button type="button" class="btn btn-primary" @click="saveSales" :disabled="carts.length === 0">
						<i class="ti ti-send me-1"></i> Proses Transaksi
					</button>
				</div>
			</div>
		</div>
	</Parent>
</template>