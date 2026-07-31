<script setup lang="ts">
import { useField, useForm } from 'vee-validate';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import useAPI from '../../../composables/api';
import Parent from '../../Layout/Parent.vue';
import ModalSelectProduct from '../Sales/ModalSelectProduct.vue';
import * as yup from 'yup';
import { computed } from 'vue';
import { toIDR } from '../../../helpers/function';
import toast from '../../../helpers/notify';
import { useQueryClient } from '@tanstack/vue-query';
import router from '../../../router';

const schema = yup.object().shape({
	barcode: yup.string().required(),
	product_id: yup.number().required(),
	quantity: yup.string().min(1).required(),
	category: yup.string().required(),
	unit: yup.string().required(),
	notes: yup.string().nullable(),
});

const { meta } = useForm({
	initialValues: {
		product_id: 0,
		quantity: '0',
		category: '',
		unit: '',
		notes: ''
	},
	validationSchema: schema,
});

const { value: barcode } = useField<string>('barcode');
const { value: product_id } = useField<number>('product_id');
const { value: quantity } = useField<string>('quantity');
const { value: category } = useField<string>('category');
const { value: unit } = useField<string>('unit');
const { value: notes } = useField<string>('notes');

const getProduct = (product: any) => {
	barcode.value = product.name;
	product_id.value = product.id;
	quantity.value = '0';
	category.value = product.category_name;
	unit.value = product.unit_name;
	notes.value = '';
}

const clearProduct = () => {
	barcode.value = '';
	product_id.value = 0;
	quantity.value = '0';
	category.value = '';
	unit.value = '';
	notes.value = '';
}

const { getResource, postResource } = useAPI();

const handleBarcodeInput = async (event: Event) => {
	const input = event.target as HTMLInputElement;
	const value = input.value;
	if (value.length >= 5) {
		const response = await getResource('/product/' + value);
		if (response) {
			barcode.value = value;
			product_id.value = response.data.id;
		} else {
			clearProduct();
		}
	} else {
		clearProduct();
	}
};

const inputQuantity = computed({
	get: () => quantity.value,
	set: (value: any) => {
		quantity.value = toIDR(value);
	},
});

const queryClient = useQueryClient();

const trySave = async () => {
	const payload = {
		product_id: product_id.value,
		current_stock: quantity.value,
		notes: notes.value,
	};

	const response = await postResource('/stock-opname', payload, true);
	if (response?.status === true) {
		toast.success('Berhasil menambah stok!');
		await queryClient.invalidateQueries({ queryKey: ['stock-opname'] });
		setTimeout(() => {
			router.back();
		}, 1000);
	}
}

const isProductSelected = computed(() => product_id.value > 0);
</script>

<template>
	<Parent>
		<BreadCrumb title="Tambah Stok Opname" subtitle="Catat stok fisik produk">
			<div class="page-btn gap-2 d-flex">
				<button type="button" class="btn btn-outline-secondary" @click="$router.back()">
					<i class="ti ti-arrow-left me-1"></i>
					Kembali
				</button>
			</div>
		</BreadCrumb>

		<section class="store-hero">
			<div class="store-hero__content">
				<span class="store-hero__eyebrow">STOK OPNAME / TAMBAH</span>
				<h2>Catat Stok Fisik Produk</h2>
				<p>
					Pilih produk, masukkan jumlah stok fisik yang sebenarnya, dan simpan catatan.
				</p>
			</div>
		</section>

		<div class="row g-4">
			<div class="col-lg-8">
				<div class="form-card">
					<div class="form-card__header">
						<span class="step-tag">01</span>
						<div>
							<h5>Pilih Produk</h5>
							<p class="mb-0">Scan barcode atau pilih dari daftar produk.</p>
						</div>
					</div>
					<div class="form-card__body">
						<div class="row g-3">
							<div class="col-md-12">
								<label for="product" class="form-label">
									Produk <span class="text-danger">*</span>
								</label>
								<div class="input-group product-input">
									<input
										type="text"
										id="product"
										class="form-control"
										placeholder="Scan barcode atau ketik nama produk..."
										@change="handleBarcodeInput"
										v-model="barcode"
									/>
									<span
										class="input-group-text product-picker"
										data-bs-toggle="modal"
										data-bs-target="#modal-select-product"
									>
										<i class="ti ti-selector"></i>
									</span>
									<ModalSelectProduct @select-product="getProduct"></ModalSelectProduct>
								</div>
							</div>
							<div class="col-md-6">
								<label for="unit" class="form-label">Satuan</label>
								<input
									type="text"
									id="unit"
									class="form-control"
									placeholder="Satuan"
									disabled
									v-model="unit"
								/>
							</div>
							<div class="col-md-6">
								<label for="category" class="form-label">Kategori</label>
								<input
									type="text"
									id="category"
									class="form-control"
									placeholder="Kategori"
									disabled
									v-model="category"
								/>
							</div>
						</div>
					</div>
				</div>

				<div class="form-card" :class="{ 'form-card--disabled': !isProductSelected }">
					<div class="form-card__header">
						<span class="step-tag">02</span>
						<div>
							<h5>Stok Fisik</h5>
							<p class="mb-0">Masukkan jumlah stok fisik yang dihitung.</p>
						</div>
					</div>
					<div class="form-card__body">
						<div class="row g-3">
							<div class="col-md-12">
								<label for="jumlah_stock" class="form-label">
									Jumlah Stok <span class="text-danger">*</span>
								</label>
								<div class="quantity-input-wrap">
									<input
										type="text"
										id="jumlah_stock"
										class="form-control quantity-input"
										placeholder="0"
										v-model="inputQuantity"
										:disabled="!isProductSelected"
									/>
									<span class="quantity-unit" v-if="unit">{{ unit }}</span>
								</div>
							</div>
							<div class="col-md-12">
								<label for="catatan" class="form-label">Catatan</label>
								<textarea
									id="catatan"
									class="form-control"
									placeholder="Kondisi atau lokasi stok (opsional)"
									rows="3"
									v-model="notes"
									:disabled="!isProductSelected"
								></textarea>
							</div>
						</div>
					</div>
				</div>
			</div>

			<div class="col-lg-4">
				<div class="info-card">
					<div class="info-card__icon">
						<i class="ti ti-info-circle"></i>
					</div>
					<h5>Panduan Pengisian</h5>
					<ul class="info-list">
						<li>
							<i class="ti ti-check"></i>
							<span>Pastikan produk sudah dipilih sebelum mengisi stok</span>
						</li>
						<li>
							<i class="ti ti-check"></i>
							<span>Isi angka 0 jika produk sudah tidak ditemukan secara fisik</span>
						</li>
						<li>
							<i class="ti ti-check"></i>
							<span>Catatan bersifat opsional, gunakan untuk keterangan tambahan</span>
						</li>
						<li>
							<i class="ti ti-check"></i>
							<span>Stok yang sudah disimpan dapat diedit dalam 2 hari</span>
						</li>
					</ul>
				</div>

				<div class="action-card">
					<button
						type="button"
						class="btn btn-light btn-reset"
						@click="clearProduct"
					>
						<i class="ti ti-refresh me-1"></i>
						Reset
					</button>
					<button
						type="button"
						class="btn btn-primary btn-save"
						:disabled="!meta.valid"
						@click="trySave"
					>
						<i class="ti ti-device-floppy me-1"></i>
						Simpan
					</button>
				</div>
			</div>
		</div>
	</Parent>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');

.store-hero {
    position: relative;
    overflow: hidden;
    margin-bottom: 1.5rem;
    padding: 1.75rem 2.25rem;
    border-radius: 16px;
    background: linear-gradient(135deg, #0c1220 0%, #1a2744 50%, #1e3a5f 100%);
    box-shadow: 0 20px 40px rgba(12, 18, 32, 0.25);
}

.store-hero::before {
    position: absolute;
    inset: 0;
    background:
        radial-gradient(ellipse at 80% 20%, rgba(59, 130, 246, 0.12), transparent 50%),
        radial-gradient(ellipse at 20% 80%, rgba(245, 158, 11, 0.08), transparent 50%);
    content: '';
    pointer-events: none;
}

.store-hero__content {
    position: relative;
    z-index: 1;
}

.store-hero__eyebrow {
    display: inline-block;
    margin-bottom: 0.4rem;
    padding: 0.3rem 0.7rem;
    border-radius: 6px;
    background: rgba(245, 158, 11, 0.15);
    color: #fbbf24;
    font-size: 0.68rem;
    font-weight: 800;
    letter-spacing: 0.14em;
}

.store-hero__content h2 {
    margin: 0.4rem 0 0.4rem;
    color: #fff;
    font-family: 'Plus Jakarta Sans', Georgia, serif;
    font-size: clamp(1.3rem, 2vw, 1.8rem);
    font-weight: 800;
}

.store-hero__content p {
    margin: 0;
    color: #94a3b8;
    font-size: 0.85rem;
}

.form-card {
    margin-bottom: 1.25rem;
    border: 1px solid #e5eaf0;
    border-radius: 14px;
    background: #fff;
    box-shadow: 0 6px 16px rgba(15, 23, 42, 0.04);
    overflow: hidden;
    transition: opacity 200ms ease;
}

.form-card--disabled {
    opacity: 0.55;
    pointer-events: none;
}

.form-card__header {
    display: flex;
    gap: 1rem;
    align-items: flex-start;
    padding: 1.25rem 1.5rem;
    border-bottom: 1px solid #f1f5f9;
}

.step-tag {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: linear-gradient(135deg, #1e3a5f, #2563eb);
    color: #fff;
    font-size: 0.72rem;
    font-weight: 800;
    letter-spacing: 0.04em;
    flex-shrink: 0;
}

.form-card__header h5 {
    margin: 0;
    color: #1e293b;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 1rem;
    font-weight: 700;
}

.form-card__header p {
    margin: 0;
    color: #64748b;
    font-size: 0.82rem;
}

.form-card__body {
    padding: 1.5rem;
}

.form-label {
    color: #475569;
    font-size: 0.78rem;
    font-weight: 600;
}

.product-input .form-control {
    border-right: none;
}

.product-picker {
    cursor: pointer;
    background: #fff;
    border-left: none;
    color: #3b82f6;
    transition: color 150ms ease;
}

.product-picker:hover {
    color: #2563eb;
}

.quantity-input-wrap {
    position: relative;
}

.quantity-input {
    padding-right: 3.5rem;
    font-family: 'JetBrains Mono', monospace;
    font-size: 1.1rem;
    font-weight: 700;
    text-align: center;
    border-width: 2px;
}

.quantity-input:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.12);
}

.quantity-unit {
    position: absolute;
    right: 1rem;
    top: 50%;
    transform: translateY(-50%);
    color: #94a3b8;
    font-size: 0.82rem;
    font-weight: 500;
}

.info-card {
    margin-bottom: 1.25rem;
    padding: 1.5rem;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    background: #f8fafc;
}

.info-card__icon {
    display: grid;
    width: 40px;
    height: 40px;
    place-items: center;
    margin-bottom: 0.75rem;
    border-radius: 10px;
    background: linear-gradient(135deg, #eff6ff, #dbeafe);
    color: #3b82f6;
    font-size: 1.2rem;
}

.info-card h5 {
    margin: 0 0 0.75rem;
    color: #1e293b;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 0.95rem;
    font-weight: 700;
}

.info-list {
    list-style: none;
    padding: 0;
    margin: 0;
}

.info-list li {
    display: flex;
    align-items: flex-start;
    gap: 0.6rem;
    padding: 0.5rem 0;
    color: #475569;
    font-size: 0.82rem;
    line-height: 1.5;
}

.info-list li:not(:last-child) {
    border-bottom: 1px solid #e2e8f0;
}

.info-list li i {
    color: #10b981;
    font-size: 0.9rem;
    margin-top: 0.15rem;
    flex-shrink: 0;
}

.action-card {
    display: flex;
    gap: 0.75rem;
}

.btn-reset {
    flex: 1;
    border-radius: 10px;
    font-weight: 600;
}

.btn-save {
    flex: 2;
    border-radius: 10px;
    background: linear-gradient(135deg, #2563eb, #1d4ed8);
    border: none;
    font-weight: 700;
    box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
}

.btn-save:hover:not(:disabled) {
    box-shadow: 0 6px 16px rgba(37, 99, 235, 0.4);
    transform: translateY(-1px);
}

.btn-save:disabled {
    opacity: 0.6;
    box-shadow: none;
}

@media (max-width: 991.98px) {
    .action-card {
        flex-direction: column;
    }
}

@media (max-width: 767.98px) {
    .store-hero {
        padding: 1.4rem;
    }

    .form-card__body {
        padding: 1rem;
    }
}
</style>
