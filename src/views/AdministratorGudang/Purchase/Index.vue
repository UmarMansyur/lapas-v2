<template>
	<Parent>
		<BreadCrumb :title="'Pembelian Produk'" subtitle="Form Input Pembelian Produk">
		</BreadCrumb>

		<div class="card">
			<div class="card-header py-3 d-flex justify-content-between align-items-center">
				<h5 class="card-title mb-0 d-flex align-items-center">
					<i class="ti ti-shopping-cart me-2"></i> Form Pembelian Produk
				</h5>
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
							<button type="button" class="btn btn-primary d-flex align-items-center" data-bs-toggle="modal"
								data-bs-target="#modal-product">
								<i class="ti ti-box me-2"></i> Tambah Produk
							</button>
							<ModalProduct :units="units" :categories="categories"></ModalProduct>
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

								<div class="col-md-6">
									<label for="discount" class="form-label fw-semibold">Diskon(%)</label>
									<div class="input-group">
										<input type="number" class="form-control" id="discount" placeholder="0" min="0"
											max="100" v-model="inputDiscount" :disabled="isNominalDiscount"
											@click="selectPercentageDiscount" @input="validatePercentageDiscount" />

										<span class="input-group-text" v-if="!isPercentage">
											<i class="ti ti-discount"></i>
										</span>
										<span v-else class="input-group-text bg-secondary"
											@click="selectNominalDiscount">
											<i class="ti ti-x"></i>
										</span>
									</div>
								</div>

								<div class="col-md-6">
									<label for="discountAmount" class="form-label fw-semibold">Diskon</label>
									<div class="input-group">
										<input type="text" class="form-control" id="discountAmount" placeholder="0"
											min="0" v-model="inputDiscountAmount" :disabled="isPercentage"
											@click="selectNominalDiscount" />
										<span class="input-group-text" v-if="!isNominalDiscount">
											<i class="ti ti-cash"></i>
										</span>
										<span v-else class="input-group-text bg-secondary"
											@click="selectPercentageDiscount">
											<i class="ti ti-x"></i>
										</span>
									</div>
								</div>
							</div>

							<div class="row mt-3">
								<div class="col-md-12">
									<div
										class="p-3 rounded-3 bg-primary bg-opacity-40 border border-primary border-opacity-25 mb-3">
										<div class="row g-0">
											<div class="col-md-6">
												<div class="d-flex align-items-center p-2">
													<div class="stat-label me-3">
														<i class="ti ti-calculator fs-4 text-dark"></i>
													</div>
													<div>
														<p class="text-white mb-0">Sub Total</p>
														<h4 class="mb-0 text-white">Rp {{ new Intl.NumberFormat('id-ID',
															{
																style: 'decimal',
																currency: 'IDR'
															}).format(total_price) }}</h4>
													</div>
												</div>
											</div>
											<div class="col-md-6">
												<div class="d-flex align-items-center p-2">
													<div class="stat-label me-3">
														<i class="ti ti-receipt fs-4 text-dark"></i>
													</div>
													<div>
														<p class="text-white mb-0">Total Setelah Diskon</p>
														<h4 class="mb-0 text-white">Rp {{ new Intl.NumberFormat('id-ID',
															{
																style: 'decimal',
																currency: 'IDR'
															}).format(afterDiscount) }}</h4>
													</div>
												</div>
											</div>
										</div>
									</div>
								</div>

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
											<th class="text-center" width="10%">Jumlah</th>
											<th class="text-end" width="15%">Harga Beli</th>
											<th class="text-end" width="10%">Diskon</th>
											<th class="text-end" width="15%">Sub Total</th>
											<th class="text-end" width="15%">Total</th>
											<th class="text-center" width="5%">Aksi</th>
										</tr>
									</thead>
									<tbody>
										<tr v-for="(cart, index) in carts" :key="index">
											<td class="text-center align-middle">{{ Number(index) + 1 }}</td>
											<td class="align-middle">{{ cart.name }}</td>
											<td class="text-center align-middle">{{ cart.quantity }}</td>
											<td class="text-end align-middle">Rp {{ new Intl.NumberFormat('id-ID', {
												style: 'decimal',
												currency: 'IDR'
											}).format(cart.price) }}</td>
											<td class="text-end align-middle">Rp {{ new Intl.NumberFormat('id-ID', {
												style: 'decimal',
												currency: 'IDR'
											}).format(cart.discount) }}</td>
											<td class="text-end align-middle">Rp {{ new Intl.NumberFormat('id-ID', {
												style: 'decimal',
												currency: 'IDR'
											}).format(cart.sub_total) }}</td>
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
								</table>
							</div>
						</div>
					</div>

					<!-- Payment and Summary section with improved layout -->
					<div class="row g-3 mb-4">
						<!-- <div class="col-md-6">
							<div class="card border h-100">
								<div class="card-header py-3">
									<h5 class="card-title mb-0 d-flex align-items-center">
										<i class="ti ti-credit-card me-2"></i> Informasi Pembayaran
									</h5>
								</div>
								<div class="card-body">
									<div class="mb-3">
										<label for="payment-method" class="form-label fw-semibold">Metode
											Pembayaran &nbsp;<span class="text-danger">*</span></label>
										<select class="form-select" id="payment-method" v-model="payment_method">
											<option value="">Pilih Metode Pembayaran</option>
											<option value="cash">Tunai</option>
											<option value="loan">Hutang</option>
										</select>
									</div>

									<div class="row">
										<div class="col-md-12">
											<div class="mb-3">
												<label for="paid-amount" class="form-label fw-semibold">Diskon
													&nbsp;<span class="text-danger">*</span></label>
												<div class="input-group">
													<span class="input-group-text">
														<i class="ti ti-cash"></i>
													</span>
													<input type="text" class="form-control" id="paid-amount"
														placeholder="Nominal diskon. Contoh: 1,000" min="0"
														v-model="inputNominalDiscount" @input="validateInput" />
												</div>
											</div>
										</div>
										<div class="col-md-12" v-if="payment_method === 'loan'">
											<div class="mb-3">
												<label for="paid-amount" class="form-label fw-semibold">Sisa Kas:
													&nbsp;<span class="text-danger">*</span></label>
												<div class="input-group">
													<span class="input-group-text">
														<i class="ti ti-cash"></i>
													</span>
													<input type="text" class="form-control" id="paid-amount"
														placeholder="0" min="0"
														:value="new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(sisa_kas || 0)"
														disabled />
												</div>
											</div>
										</div>
									</div>
									<div class="row">
										<div class="col-md-6" v-if="payment_method === 'cash'">
											<div class="mb-0">
												<label for="paid-amount" class="form-label fw-semibold">Sisa Kas:
													&nbsp;<span class="text-danger">*</span></label>
												<div class="input-group">
													<span class="input-group-text">
														<i class="ti ti-cash"></i>
													</span>
													<input type="text" class="form-control" id="paid-amount"
														placeholder="0" min="0"
														:value="new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(sisa_kas || 0)"
														disabled />
												</div>
											</div>
										</div>
										<div class="col-md-6" v-else>
											<div class="form-group">
												<label for="due-date"
													class="form-label fw-semibold d-flex align-items-center">
													<i class="ti ti-alarm me-2"></i> Tanggal Jatuh Tempo
												</label>
												<VueDatePicker placeholder="Pilih Tanggal" class="date-picker"
													format="dd/MM/yyyy" :enable-time-picker="false" auto-apply
													v-model="maturity_date"></VueDatePicker>
											</div>
										</div>
										<div class="col-md-6">
											<div class="mb-0">
												<label for="paid-amount" class="form-label fw-semibold">Bayar:
													&nbsp;<span class="text-danger">*</span></label>
												<div class="input-group">
													<span class="input-group-text">
														<i class="ti ti-cash"></i>
													</span>
													<input type="text" class="form-control" id="paid-amount"
														placeholder="0" min="0" v-model="inputAmountPaid"
														:disabled="payment_method === 'cash'" />
												</div>
											</div>
										</div>
									</div>
								</div>
							</div>
						</div> -->
						<div class="col-md-12">
							<div class="card border h-100">
								<div class="card-header py-3">
									<h5 class="card-title mb-0 d-flex align-items-center">
										<i class="ti ti-receipt me-2"></i> Ringkasan Transaksi
									</h5>
								</div>
								<div class="card-body">
									<div class="d-flex justify-content-between mb-2">
										<span class="fw-semibold">Sub Total:</span>
										<span>Rp {{ new Intl.NumberFormat('id-ID', {
											style: 'decimal', currency: 'IDR'
										}).format(subTotalComputed) }}</span>
									</div>
									<div class="d-flex justify-content-between mb-2">
										<span class="fw-semibold">Total Diskon Produk:</span>
										<span>Rp {{ new Intl.NumberFormat('id-ID', {
											style: 'decimal', currency: 'IDR'
										}).format(totalDiscountComputed) }}</span>
									</div>
									<div class="d-flex justify-content-between mb-2">
										<span class="fw-semibold">Total Diskon Pembayaran:</span>
										<span>Rp {{ new Intl.NumberFormat('id-ID', {
											style: 'decimal', currency: 'IDR'
										}).format(convertToNumber(nominalDiscount) || 0) }}</span>
									</div>
									<hr>
									<div class="d-flex justify-content-between">
										<span class="fw-bold fs-20">Total:</span>
										<span class="fw-bold fs-20">Rp {{ new Intl.NumberFormat('id-ID', {
											style: 'decimal', currency: 'IDR'
										}).format(totalPayment) }}</span>
									</div>
									<div class="d-flex justify-content-between mt-2">
										<span class="fw-semibold">Sisa Pembayaran:</span>
										<span class="text-danger">
											Rp {{ new Intl.NumberFormat('id-ID', {
												style: 'decimal', currency: 'IDR'
											}).format(remaning_total)
											}}
										</span>
									</div>
								</div>
							</div>
						</div>
					</div>

					<!-- Action Buttons with better styling -->
					<div class="row mt-4">
						<div class="col-12 d-flex justify-content-between align-items-center">
							<div></div>
							<div class="d-flex gap-2">
								<button type="button" class="btn btn-white d-flex align-items-center">
									<i class="ti ti-refresh me-1"></i> Reset
								</button>
								<button type="button" class="btn btn-primary d-flex align-items-center"
									:disabled="!meta.valid || isVerifying" @click="promptSupervisorAuth">
									<i class="ti ti-device-floppy me-1"></i> Simpan Pembelian
								</button>
								<ModalAuthSupervisor @authorized="onSupervisorAuthorized" />
							</div>
						</div>
					</div>
				</form>
			</div>
		</div>

		<!-- Modal Verifikasi Karyawan -->
		<Modal modal_id="modal-verify-karyawan-purchase" title="Verifikasi Karyawan — Konfirmasi Pembelian" modalClass="modal-md" :static="true">
			<div class="modal-body">
				<div class="text-center mb-4">
					<div class="bg-light rounded-circle d-inline-flex justify-content-center align-items-center mb-3"
						 style="width: 80px; height: 80px;">
						<i class="fas fa-fingerprint fa-3x"
						   :class="isKaryawanAuthenticated ? 'text-success' : isKaryawanAuthenticating ? 'text-primary fingerprint-animation' : 'text-muted'"></i>
					</div>
					<h6 class="mb-1">Verifikasi Identitas Penanggung Jawab</h6>
					<p v-if="draftPurchase" class="badge bg-warning text-dark mb-1">Draft: {{ draftPurchase.invoice_number }}</p>
					<p class="text-muted small mb-0">
						Scan sidik jari karyawan untuk memproses pembelian. Stok dan akuntansi akan diupdate setelah verifikasi.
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
				<div class="mt-4 p-3 bg-light rounded" v-if="draftPurchase">
					<h6 class="mb-3">Ringkasan Pembelian</h6>
					<div class="d-flex justify-content-between mb-2">
						<span class="text-muted">No. Invoice</span>
						<span class="fw-semibold font-monospace">{{ draftPurchase.invoice_number }}</span>
					</div>
					<div class="d-flex justify-content-between mb-2">
						<span class="text-muted">Total</span>
						<span class="fw-semibold">Rp {{ new Intl.NumberFormat('id-ID').format(draftPurchase.grand_total) }}</span>
					</div>
					<div class="mt-2 alert alert-warning py-2 mb-0 small">
						<i class="ti ti-alert-triangle me-1"></i>
						Stok dan akuntansi <strong>belum berubah</strong>. Akan diproses setelah karyawan scan sidik jari.
					</div>
				</div>
			</div>
			<div class="modal-footer">
				<button type="button" class="btn btn-secondary" data-bs-dismiss="modal" @click="resetKaryawan">
					<i class="ti ti-x me-1"></i>Simpan sebagai Draft
				</button>
				<button type="button" class="btn btn-primary" @click="verifyPurchase"
						:disabled="!isKaryawanAuthenticated || isVerifying">
					<span v-if="isVerifying" class="spinner-border spinner-border-sm me-2"></span>
					<i v-else class="ti ti-send me-1"></i>
					Verifikasi & Proses
				</button>
			</div>
		</Modal>

	</Parent>
</template>

<script setup lang="ts">
declare const $: any;
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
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
import Modal from '../../../components/Modal.vue';
import FingerprintSDK from '../../../helpers/FingerPrintSdk';
import { sessionStore } from '../../../stores/session';
import router from '../../../router';

const session = sessionStore();

const isPercentage = ref(true);
const isNominalDiscount = ref(false);
const total_price = ref(0);
const afterDiscount = ref(0);

const { postResource, getResource, patchResource } = useAPI();

const schema = yup.object().shape({
	supplier_id: yup.number().required(),
	payment_method: yup.string().required(),
	notes: yup.string().nullable(),
	discount: yup.string().nullable(),
	amount_paid: yup.string().required(),
	maturity_date: yup.date().nullable(),
	purchase_date: yup.date().required(),
	discount_amount: yup.string().nullable(),
	quantity: yup.number().required(),
	nominal_discount: yup.string().nullable(),
});

const sisa_kas = ref(0);

const { meta } = useForm({
	initialValues: {
		supplier_id: 0,
		payment_method: 'loan',
		notes: '',
		discount: 0,
		amount_paid: 0,
		maturity_date: new Date(new Date().setDate(new Date().getDate() + 30)),
		purchase_date: new Date(),
		discount_amount: 0,
		product_id: 0,
		quantity: 1,
		nominal_discount: 0,
	},
	validationSchema: schema,
});

const { value: supplier_id } = useField<number>('supplier_id');
const { value: payment_method } = useField<string>('payment_method');
const { value: notes } = useField<string>('notes');
const { value: discount } = useField<string>('discount');
const { value: amount_paid } = useField<string>('amount_paid');
const { value: maturity_date } = useField<Date | null>('maturity_date');
const { value: purchase_date } = useField<Date | null>('purchase_date');
const { value: discount_amount } = useField<string>('discount_amount');
const { value: nominalDiscount } = useField<string>('nominal_discount');

const product_id = ref(0);
const quantity = ref(1);


const price = ref('0');

const inputBuyPrice = computed({
	get: () => price.value,
	set: (value: any) => {
		price.value = toIDR(value);
		calculateTotalPrice();
	},
});

const inputDiscount: any = computed({
	get: () => discount.value,
	set: (value: any) => {
		discount.value = toIDR(value);
		calculateTotalPrice();
	},
});

const inputDiscountAmount = computed({
	get: () => discount_amount.value,
	set: (value: any) => {
		discount_amount.value = toIDR(value);
		calculateTotalPrice();
	},
});

// const inputAmountPaid = computed({
// 	get: () => amount_paid.value,
// 	set: (value: any) => {
// 		amount_paid.value = toIDR(value);
// 	},
// });

const inputQuantity = computed({
	get: () => quantity.value,
	set: (value: any) => {
		quantity.value = toIDR(value);
		calculateTotalPrice();
	}
});

// const inputNominalDiscount = computed({
// 	get: () => nominalDiscount.value,
// 	set: (value: any) => {
// 		nominalDiscount.value = toIDR(value);
// 	},
// });


const calculateTotalPrice = () => {
	if (quantity.value === 0) {
		quantity.value = 1;
	}
	total_price.value = convertToNumber(price.value || '0') * convertToNumber(`${quantity.value}` || '0') || 0;
	if (isPercentage.value) {
		afterDiscount.value = total_price.value - (total_price.value * convertToNumber(discount.value || '0')) / 100;
	} else {
		afterDiscount.value = total_price.value - convertToNumber(discount_amount.value || '0');
	}
}


function selectPercentageDiscount() {
	isPercentage.value = true;
	isNominalDiscount.value = false;
	inputDiscountAmount.value = 0;
}
function selectNominalDiscount() {
	isPercentage.value = false;
	isNominalDiscount.value = true;
	inputDiscount.value = 0;
}

function validatePercentageDiscount() {
	if (inputDiscount.value > 100) {
		inputDiscount.value = 100;
	} else if (inputDiscount.value < 0) {
		inputDiscount.value = 0;
	}
}

const carts = ref<any[]>([]);

const subTotalComputed = computed(() => {
	return carts.value.reduce((acc, cart) => acc + cart.sub_total, 0);
});

const totalDiscountComputed = computed(() => {
	return carts.value.reduce((acc, cart) => acc + cart.discount, 0);
});

const totalPayment = computed(() => {
	return subTotalComputed.value - (totalDiscountComputed.value + convertToNumber(nominalDiscount.value || '0'));
});

const remaning_total = computed(() => {
	return subTotalComputed.value - (totalDiscountComputed.value + convertToNumber(nominalDiscount.value || '0')) - convertToNumber(amount_paid.value || '0');
});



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

	// check apakah diskon produk negatif
	if (isPercentage.value && convertToNumber(discount.value || '0') < 0) {
		toast.error('Diskon produk tidak boleh negatif!');
		return;
	}

	if (!isPercentage.value && convertToNumber(discount_amount.value || '0') < 0) {
		toast.error('Diskon produk tidak boleh negatif!');
		return;
	}

	const sub_total = convertToNumber(price.value) * convertToNumber(quantity.value.toString());

	let discountValue = 0;

	if (isPercentage.value) {
		discountValue = (sub_total * convertToNumber(discount.value || '0')) / 100;
	} else {
		discountValue = convertToNumber(discount_amount.value || '0');
	}
	const totalDiscountValue = sub_total - discountValue;
	carts.value.push({
		id: product_id.value,
		name: $('#product option:selected').text(),
		quantity: convertToNumber(quantity.value.toString()),
		price: convertToNumber(price.value || '0'),
		discount: discountValue,
		sub_total: convertToNumber(price.value) * convertToNumber(quantity.value.toString()),
		total: totalDiscountValue,
	});
	product_id.value = 0;
	quantity.value = 1;
	price.value = '0';
	discount.value = '0';
	discount_amount.value = '0';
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

const loadKas = async () => {
	const response = await getResource('/kas', true);
	if (response?.status) {
		sisa_kas.value = response?.data?.nominal;
	}
}

const units = ref<any[]>([]);

const loadUnits = async () => {
	const response = await getResource('/product-unit', true);
	if (response?.status) {
		units.value = response?.data?.data;
	}
}

const categories = ref<any[]>([]);
const loadCategories = async () => {
	const response = await getResource('/product-category', true);
	if (response?.status) {
		categories.value = response?.data?.data;
	}
}

onMounted(async () => {
	await loadKas();
	await loadUnits();
	await loadCategories();
	$(document).ready(function () {
		loadSelect2('supplier', 'supplier', 'Pilih Supplier');
		loadSelect2('product', 'product', 'Pilih Produk');
		summerNote();

		$('#supplier').on('change', function (this: any) {
			supplier_id.value = $(this).val();
		});

		$('#product').on('change', function (this: any) {
			product_id.value = $(this).val();
		});

		$('#payment-method').on('change', function (this: any) {
			if ($(this).val() === 'loan') {
				maturity_date.value = new Date(new Date().setDate(new Date().getDate() + 30));
				amount_paid.value = toIDR(totalPayment.value);
				$('#paid-amount').prop('disabled', false);
				// reset ke 0
				amount_paid.value = '0';
			} else {
				maturity_date.value = null;
				amount_paid.value = toIDR(totalPayment.value);
				$('#paid-amount').prop('disabled', true);
			}
		});

		$('#notes').summernote({
			height: 200,
			toolbar: [
				['style', ['bold', 'italic', 'underline', 'clear']],
			],
		});
	});
});

// ============================
// Fingerprint Karyawan Logic
// ============================
const fingerprint = ref<any>(null);
const isKaryawanAuthenticating = ref(false);
const isKaryawanAuthenticated = ref(false);
const isScanning = ref(false);
const karyawanData = ref<any>(null);
const draftPurchase = ref<any>(null);
const isVerifying = ref(false);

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

const resetKaryawan = async () => {
	isKaryawanAuthenticated.value = false;
	isKaryawanAuthenticating.value = false;
	karyawanData.value = null;
	await fingerprint.value?.stopCapture();
	session.clearFingerprint();
};

// ============================
// Save Logic (2-step: draft → verify)
// ============================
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

	if (convertToNumber(nominalDiscount.value || '0') < 0) {
		toast.error('Jumlah diskon tidak boleh negatif!');
		return;
	}

	if (!authorizedSupervisor.value?.id) {
		toast.error('Otorisasi supervisor tidak valid!');
		return;
	}

	isVerifying.value = true;

	// Step 1: Create draft
	const response = await postResource('/purchase', {
		supplier_id: supplier_id.value,
		payment_method: 'loan',
		notes: notes.value,
		discount: convertToNumber(nominalDiscount.value || '0'),
		amount_paid: 0,
		maturity_date: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString().split('T')[0],
		purchase_date: purchase_date.value ? new Date(purchase_date.value).toISOString().split('T')[0] : null,
		status: 'pending',
		sub_total: subTotalComputed.value - totalDiscountComputed.value,
		grand_total: totalPayment.value,
		remaining_amount: remaning_total.value,
		details: carts.value.map((cart) => {
			return {
				product_id: cart.id,
				quantity: cart.quantity,
				price: cart.price,
				discount: cart.discount,
				sub_total: cart.sub_total,
				total: cart.total,
			}
		}),
	}, true);

	if (!response?.status) {
		toast.error(response?.message || 'Gagal membuat draft pembelian');
		isVerifying.value = false;
		return;
	}

	draftPurchase.value = response.data;
	toast.success('Draft pembelian dibuat: ' + draftPurchase.value.invoice_number);

	// Step 2: Verify draft langsung dengan supervisor yang sudah auth
	const verifyResponse = await patchResource(`/purchase/${draftPurchase.value.id}/verify`, {
		karyawan_id: authorizedSupervisor.value.id,
	}, true);

	isVerifying.value = false;

	if (verifyResponse?.status) {
		toast.success('Pembelian berhasil diverifikasi!');
		clearForm();
		draftPurchase.value = null;
		authorizedSupervisor.value = null;

		setTimeout(() => {
			router.push({ name: 'Purchase History' });
		}, 1000);
	} else {
		toast.error(verifyResponse?.message || 'Verifikasi gagal');
	}
}

// Step 3: Verify with fingerprint
const verifyPurchase = async () => {
	if (!isKaryawanAuthenticated.value || !karyawanData.value) {
		toast.error('Verifikasi karyawan terlebih dahulu!');
		return;
	}
	if (!draftPurchase.value?.id) {
		toast.error('Draft pembelian tidak ditemukan');
		return;
	}

	isVerifying.value = true;
	const response = await patchResource(`/purchase/${draftPurchase.value.id}/verify`, {
		karyawan_id: karyawanData.value.id,
	}, true);
	isVerifying.value = false;

	if (response?.status) {
		toast.success('Pembelian berhasil diverifikasi!');
		clearForm();
		draftPurchase.value = null;
		await resetKaryawan();

		const modalEl = document.getElementById('modal-verify-karyawan-purchase');
		if (modalEl) {
			const modal = (window as any).bootstrap.Modal.getInstance(modalEl);
			modal?.hide();
		}

		setTimeout(() => {
			router.push({ name: 'Purchase History' });
		}, 1000);
	} else {
		toast.error(response?.message || 'Verifikasi gagal');
	}
}

const clearForm = () => {
	supplier_id.value = 0;
	payment_method.value = '';
	notes.value = '';
	discount.value = '0';
	amount_paid.value = '0';
	maturity_date.value = null;
	purchase_date.value = new Date();
	discount_amount.value = '0';
	product_id.value = 0;
	quantity.value = 1;
	price.value = '0';
	discount.value = '0';
	discount_amount.value = '0';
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