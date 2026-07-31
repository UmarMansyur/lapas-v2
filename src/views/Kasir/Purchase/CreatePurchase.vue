<template>
	<Parent>
		<BreadCrumb :title="'Pembelian Produk'" subtitle="Form Input Pembelian Produk">
		</BreadCrumb>

		<div class="card">
			<div class="card-header py-3 d-flex justify-content-between align-items-center">
				<h5 class="card-title mb-0 d-flex align-items-center">
					<i class="ti ti-shopping-cart me-2"></i> Form Pembelian Produk
				</h5>
				<!-- tombbol tambah supplier -->
				<button type="button" class="btn btn-primary d-flex align-items-center" data-bs-toggle="modal"
					data-bs-target="#modal-supplier">
					<i class="ti ti-user-plus me-2"></i> Tambah Supplier
				</button>
				<ModalSupplier></ModalSupplier>
			</div>
			<div class="card-body p-4">
				<form>
					<!-- Header Section with improved layout -->
					<div class="row g-3 mb-4">
						<div class="col-md-6">
							<div class="form-group">
								<label for="supplier" class="form-label fw-semibold d-flex align-items-center">
									<i class="ti ti-truck-delivery me-2"></i> Supplier &nbsp;<span
										class="text-danger">*</span>
								</label>
								<select id="supplier" class="select form-select" name="supplier" v-model="supplier_id">
								</select>
							</div>
						</div>

						<div class="col-md-6">
							<div class="form-group">
								<label for="purchase-date" class="form-label fw-semibold d-flex align-items-center">
									<i class="ti ti-calendar me-2"></i> Tanggal Pembelian &nbsp;<span
										class="text-danger">*</span>
								</label>
								<VueDatePicker placeholder="Pilih Tanggal" class="date-picker" format="dd/MM/yyyy"
									:enable-time-picker="false" auto-apply v-model="purchase_date"></VueDatePicker>
							</div>
						</div>
					</div>

					<!-- Notes Section with better styling -->
					<div class="row mb-4">
						<div class="col-12">
							<div class="form-group">
								<label for="notes" class="form-label fw-semibold d-flex align-items-center">
									<i class="ti ti-notes me-2"></i> Catatan
								</label>
								<textarea class="form-control" id="notes" rows="3" v-model="notes"></textarea>
							</div>
						</div>
					</div>

					<!-- Product Details Section with improved styling -->
					<div class="card border mb-4">
						<div class="card-header py-3 d-flex justify-content-between align-items-center">
							<h5 class="card-title mb-0 d-flex align-items-center">
								<i class="ti ti-box me-2"></i> Detail Produk
							</h5>
							<button type="button" class="btn btn-primary d-flex align-items-center"
								data-bs-toggle="modal" data-bs-target="#modal-product">
								<i class="ti ti-box me-2"></i> Tambah Produk
							</button>
							<ModalProduct :categories="categories" :units="units"></ModalProduct>
						</div>
						<div class="card-body p-3">
							<div class="row g-3 align-items-end mb-3">
								<div class="col-md-4">
									<label for="product" class="form-label fw-semibold">Produk &nbsp;<span
											class="text-danger">*</span></label>
									<select id="product" class="select form-select" name="product" v-model="product_id">
										<option value="0">Pilih Produk</option>
									</select>
								</div>

								<div class="col-md-4">
									<label for="quantity" class="form-label fw-semibold">Jumlah &nbsp;<span
											class="text-danger">*</span></label>
									<input type="text" class="form-control" id="quantity" placeholder="0" min="1"
										v-model="inputQuantity" inputmode="decimal" @input="validateInput"
										:disabled="!product_id" />
								</div>

								<div class="col-md-4">
									<label for="buy-price" class="form-label fw-semibold">Harga Beli &nbsp;<span
											class="text-danger">*</span></label>
									<div class="input-group">
										<span class="input-group-text">
											<i class="ti ti-cash"></i>
										</span>
										<input type="text" class="form-control" id="buy-price" placeholder="0" min="0"
											v-model="inputBuyPrice" @input="validateInput" :disabled="!product_id" />
									</div>
								</div>
							</div>

							<div class="row mt-3">
								<div class="col-md-12 d-flex justify-content-end">
									<div class="d-flex gap-2">
										<button type="button" class="btn btn-white d-flex align-items-center text-dark">
											<i class="ti ti-refresh me-1"></i> Reset
										</button>
										<button type="button" class="btn btn-primary d-flex align-items-center"
											@click="handleToAddCart">
											<i class="ti ti-shopping-cart me-1"></i> Tambah Keranjang
										</button>
									</div>
								</div>
							</div>
						</div>
					</div>

					<!-- Products Table with improved styling -->
					<div class="card border mb-4">
						<div class="card-header py-3">
							<h5 class="card-title mb-0 d-flex align-items-center">
								<i class="ti ti-list-details me-2"></i> Daftar Produk
							</h5>
						</div>
						<div class="card-body p-0">
							<div class="table-responsive">
								<table class="table table-hover mb-0">
									<thead>
										<tr>
											<th class="text-center" width="5%">#</th>
											<th width="25%">Produk</th>
											<th width="5%">Satuan</th>
											<th class="text-center" width="10%">Jumlah</th>
											<th class="text-end" width="15%">Harga Beli</th>
											<th class="text-end" width="15%">Total</th>
											<th class="text-center" width="5%">Aksi</th>
										</tr>
									</thead>
									<tbody>
										<tr v-for="(cart, index) in carts" :key="index">
											<td class="text-center align-middle">{{ Number(index) + 1 }}</td>
											<td class="align-middle">{{ cart.name }}</td>
											<td class="align-middle">
												{{ cart.unit_name }}
											</td>
											<td class="text-center align-middle">
												{{ new Intl.NumberFormat('id-ID', {
													style: 'decimal',
													currency: 'IDR'
												}).format(cart.quantity) }}
											</td>
											<td class="text-end align-middle">Rp {{ new Intl.NumberFormat('id-ID', {
												style: 'decimal',
												currency: 'IDR'
											}).format(cart.price) }}</td>
											<td class="text-end align-middle">Rp {{ new Intl.NumberFormat('id-ID', {
												style: 'decimal',
												currency: 'IDR'
											}).format(cart.total) }}</td>
											<td class="text-center align-middle">
												<button type="button" class="btn btn-danger btn-sm"
													@click="handleToRemoveCart(index)">
													<i class="ti ti-trash"></i>
												</button>
											</td>
										</tr>
										<tr class="text-center align-middle" v-if="carts.length === 0">
											<td colspan="8" class="py-5">
												<img src="/assets/img/empty-box.webp" alt="empty-box"
													class="opacity-50 mb-3" width="120px" />
												<p class="text-muted mb-0">Tidak ada produk yang ditambahkan</p>
											</td>
										</tr>
									</tbody>
									<tfoot>
										<tr>
											<td colspan="4" class="text-end fw-semibold">Total:</td>
											<td class="text-end">Rp {{new Intl.NumberFormat('id-ID', {
												style: 'decimal',
												currency: 'IDR'
											}).format(carts.reduce((acc, cart) => acc + cart.total, 0))}}</td>
										</tr>
										<tr>
											<td colspan="4" class="text-end fw-semibold">Total Pembayaran:</td>
											<td colspan="1" class="text-end">Rp {{new Intl.NumberFormat('id-ID', {
												style: 'decimal',
												currency: 'IDR'
											}).format(carts.reduce((acc, cart) => acc + cart.total, 0))}}</td>
										</tr>
									</tfoot>
								</table>
							</div>
						</div>
					</div>
					<!-- tombol simpan -->
					<div class="d-flex justify-content-end mb-3">
						<button type="button" class="btn btn-primary d-flex align-items-center" @click="promptSupervisorAuth" :disabled="!meta.valid">
							<i class="ti ti-device-floppy me-1"></i> Simpan Pembelian
						</button>
						<ModalAuthSupervisor @authorized="onSupervisorAuthorized" />
					</div>
				</form>
			</div>
		</div>
	</Parent>
</template>

<script setup lang="ts">
declare const $: any;
import { computed, onMounted, ref } from 'vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import Parent from '../../Layout/Parent.vue';
import useAPI from '../../../composables/api';
import * as yup from 'yup';
import { useField, useForm } from 'vee-validate';
import { toIDR, convertToNumber, validateInput, loadSelect2 } from '../../../helpers/function';
import toast from '../../../helpers/notify';
import ModalSupplier from '../Supplier/ModalSupplier.vue';
import ModalProduct from '../Product/ModalProduct.vue';
import ModalAuthSupervisor from '../../../components/ModalAuthSupervisor.vue';
import { sessionStore } from '../../../stores/session';
import router from '../../../router';

const { postResource, getResource } = useAPI();

// 'outlet_purchase_id',
//         'product_id',
//         'price',
//         'quantity',
//         'total'

// 'user_id',
//         'outlet_id',
//         'outlet_supplier_id',
//         'invoice_number',
//         'payment_method',
//         'notes',
//         'total',
//         'status',
//         'created_at'

const schema = yup.object().shape({
	supplier_id: yup.number().required(),
	notes: yup.string().nullable(),
	purchase_date: yup.date().required(),
	quantity: yup.number().required(),
	total: yup.string().nullable(),
});


const { meta } = useForm({
	initialValues: {
		supplier_id: 0,
		notes: '',
		purchase_date: new Date(),
		total: 0,
		product_id: 0,
		quantity: 1,
	},
	validationSchema: schema,
});

const { value: supplier_id } = useField<number>('supplier_id');
const { value: notes } = useField<string>('notes');
const { value: discount } = useField<string>('discount');
const { value: purchase_date } = useField<Date | null>('purchase_date');

const product_id = ref(0);
const quantity = ref(1);


const price = ref('0');

const inputBuyPrice = computed({
	get: () => price.value,
	set: (value: any) => {
		price.value = toIDR(value);
	},
});

const inputQuantity = computed({
	get: () => quantity.value,
	set: (value: any) => {
		quantity.value = toIDR(value);
	}
});


const carts = ref<any[]>([]);

const handleToAddCart = () => {
	if (product_id.value === 0 || !product_id.value) {
		toast.error('Pilih produk terlebih dahulu!');
		return;
	}

	// check apakah produk sudah ada di keranjang
	if (carts.value.some((cart) => cart.id == product_id.value)) {
		toast.error('Produk sudah ada di keranjang!');
		return;
	}

	// check apakah jumlah produk negatif
	if (convertToNumber(quantity.value.toString()) <= 0) {
		toast.error('Jumlah produk tidak boleh negatif!');
		return;
	}

	// check apakah harga produk negatif
	if (convertToNumber(price.value) <= 0) {
		toast.error('Harga produk tidak boleh negatif!');
		return;
	}


	const sub_total = convertToNumber(price.value) * convertToNumber(quantity.value.toString());
	carts.value.push({
		id: product_id.value,
		name: $('#product option:selected').text()?.split(' - ')[0],
		unit_name: $('#product option:selected').text()?.split(' - ')[1],
		quantity: convertToNumber(quantity.value.toString()),
		price: convertToNumber(price.value || '0'),
		total: sub_total,
	});
	product_id.value = 0;
	quantity.value = 1;
	price.value = '0';
	discount.value = '0';
	$('#product').val(undefined).trigger('change');
}


const handleToRemoveCart = (index: number) => {
	carts.value.splice(index, 1);
}


const summerNote = () => {
	$('#notes').summernote({
		height: 200,
		toolbar: [
			['style', ['bold', 'italic', 'underline', 'clear']],
			['font', ['strikethrough', 'superscript', 'subscript']],
			['fontsize', ['fontsize']],
			['color', ['color']],
			['para', ['ul', 'ol', 'paragraph']],
			['height', ['height']],
		],
	});

	$('#notes').on('summernote.change', function (this: any) {
		notes.value = $(this).val();
	});
}

const units = ref<any[]>([]);
const loadUnits = async () => {
	const response = await getResource('/product-unit', true);
	if (response?.status) {
		units.value = response.data.data;
	}
}

const categories = ref<any[]>([]);

const loadCategories = async () => {
	const response = await getResource('/product-category', true);
	if (response?.status) {
		categories.value = response.data.data;
	}
}

const session = sessionStore();
onMounted(async () => {
	await loadCategories();
	await loadUnits();
	$(document).ready(function () {
		loadSelect2('supplier', 'outlet-supplier?outlet_id=' + session.active_outlet?.id, 'Pilih Supplier');
		const baseURL = import.meta.env.VITE_API_URL;
		$("#product").select2({
			placeholder: "Pilih",
			allowClear: true,
			width: "100%",
			ajax: {
				url: baseURL + `/api/outlet-product?outlet_id=${session.active_outlet?.id}`,
				type: "GET",
				data: function (params: any) {
					return {
						search: params.term,
						limit: 10,
						page: params.page || 1,
					};
				},
				processResults: function (data: any) {
					return {
						results: data?.data?.data?.map((item: any) => {
							return {
								id: item.id,
								text: item.name + ' - ' + item.unit_name,
							};
						}),
					};
				},
			},
		});
		summerNote();

		$('#supplier').on('change', function (this: any) {
			supplier_id.value = $(this).val();
		});

		$('#product').on('change', function (this: any) {
			product_id.value = $(this).val();
		});

		$('#notes').summernote({
			height: 200,
			toolbar: [
				['style', ['bold', 'italic', 'underline', 'clear']],
			],
		});
	});
});

const promptSupervisorAuth = () => {
	if (carts.value.length === 0) {
		toast.error('Keranjang masih kosong!');
		return;
	}
	const modal = new (window as any).bootstrap.Modal(document.getElementById('modal-auth-supervisor'));
	modal.show();
}

const authorizedSupervisor = ref<any>(null);

const onSupervisorAuthorized = (supervisor: any) => {
	authorizedSupervisor.value = supervisor;
	trySave();
}

const trySave = async () => {
	if (carts.value.length === 0) {
		toast.error('Keranjang masih kosong!');
		return;
	}

	const response = await postResource('/outlet-purchase', {
		outlet_supplier_id: supplier_id.value,
		outlet_id: session.active_outlet?.id,
		payment_method: 'loan',
		notes: notes.value,
		total: carts.value.reduce((acc, cart) => acc + cart.total, 0),
		purchase_date: purchase_date.value ? new Date(purchase_date.value).toISOString().split('T')[0] : null,
		details: carts.value.map((cart) => {
			return {
				product_id: cart.id,
				quantity: cart.quantity,
				price: cart.price,
				total: cart.total,
			}
		}),
	}, true);
	if (response?.status) {
		toast.success('Pembelian berhasil disimpan!');
		clearForm();
		setTimeout(() => {
			router.back();
		}, 1000);
	}
}

const clearForm = () => {
	supplier_id.value = 0;
	notes.value = '';
	discount.value = '0';
	purchase_date.value = new Date();
	product_id.value = 0;
	quantity.value = 1;
	price.value = '0';
	discount.value = '0';
	carts.value = [];
	$('#product').val(undefined).trigger('change');
	$('#supplier').val(undefined).trigger('change');
	$('#payment-method').val(undefined).trigger('change');
	$('#notes').summernote('reset');
	$('#notes').val('');
	notes.value = '';
}

</script>

<style scoped>
.date-picker {
	width: 100%;
}

.select2-container--default .select2-selection--single {
	height: 38px;
	display: flex;
	align-items: center;
}

.stat-label {
	width: 40px;
	height: 40px;
	display: flex;
	align-items: center;
	justify-content: center;
	background-color: white;
	border-radius: 5px;
}
</style>