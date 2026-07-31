<script setup lang="ts">
declare const $: any;
import { computed, onMounted, ref } from 'vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import Parent from '../../Layout/Parent.vue';
import { toIDR } from '../../../helpers/function';
import { sessionStore } from '../../../stores/session';
import toast from '../../../helpers/notify';
import useAPI from '../../../composables/api';
import router from '../../../router';
import Sweet from '../../../helpers/SweetAlert2';
import { useRoute } from 'vue-router';

const session = sessionStore();
const supplier = ref<string>('');
const carts = ref<any>([]);

const totalCartComputed = computed({
	set: (value: number) => {
		total_cart.value = value;
	},
	get: () => {
		return toIDR(total_cart.value);
	}
})

const totalCartRetur = computed(() => {
	const total = carts.value.reduce((acc: number, item: any) => {
		return acc + ((item.jumlah_retur || 0) * item.price);
	}, 0);
	return toIDR(total);
});


const total_cart = ref<number>(0);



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

const { getResource, putResource } = useAPI();



const saveSales = async () => {
	const invalidRetur = carts.value.find((item: any) => {
		return item.jumlah_retur && item.jumlah_retur > item.quantity;
	});

	if (invalidRetur) {
		toast.error(`Jumlah retur untuk produk ${invalidRetur.product_name} melebihi jumlah yang dibeli`);
		return;
	}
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

		let response = await putResource('/pembelian-kantin/' + id.value + '/retur' , {
			outlet_id: session.active_outlet.id,
			user_id: session.user?.id,
			supplier: supplier.value,
			details: carts.value.map((item: any) => ({
				product_id: item.product_id,
				harga_beli: item.price,
				jumlah: item.quantity,
				jumlah_retur: item.jumlah_retur || 0,
				total_harga: item.price * item.quantity,
				total_harga_retur: item.jumlah_retur * item.price,
			})),
		}, true);


		if (response?.status) {
			toast.success('Transaksi berhasil disimpan');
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

		<div class="card border-0 shadow-none">
			<div class="card-body shadow-none">
				<div class="table-responsive">
					<table class="table table-bordered table-hover">
						<thead class="table-light">
							<tr>
								<th scope="col" width="5%">No</th>
								<th scope="col" width="20%">Nama Produk</th>
								<th scope="col" width="15%" class="text-center">Jumlah</th>
								<th scope="col" width="20%" class="text-end">Harga Satuan</th>
								<th scope="col" width="20%" class="text-end">Total</th>
								<th scope="col" width="10%" class="text-center">
									Jumlah Retur
								</th>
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
								<td>
									<input type="number" v-model="item.jumlah_retur" class="form-control"
										placeholder="Jumlah Retur" min="0" step="1" :max="item.quantity"
										@click="$event.stopPropagation()"
										@input="item.total_harga_retur = item.jumlah_retur * item.price">
									<span class="text-muted">Maks: {{ item.quantity }} {{ item.unit_name }}</span>
								</td>
							</tr>
						</tbody>
						<tfoot>
							<tr>
								<th colspan="4" class="text-end">Total Keseluruhan:</th>
								<th class="text-end">Rp {{ totalCartComputed }}</th>
								<th>
									Rp {{ totalCartRetur }}
								</th>
							</tr>
						</tfoot>
					</table>
				</div>

				<div class="row mt-4">
					<div class="col-md-12">
						<div class="card bg-light">
							<div class="card-body">
								<div class="d-flex justify-content-between mb-2">
									<span>Subtotal:</span>
									<span>Rp {{ totalCartComputed }}</span>
								</div>
								<div class="d-flex justify-content-between mb-2">
									<span>Subtotal Retur:</span>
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
						<i class="ti ti-send me-1"></i> Proses Retur
					</button>
				</div>
			</div>
		</div>
	</Parent>
</template>