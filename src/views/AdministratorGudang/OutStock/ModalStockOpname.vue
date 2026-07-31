<template>
	<Modal modal_id="out-stock-product" :title="props?.data?.id ? 'Ubah Data Stock Opname' : 'Tambah Data Stock Opname'"
		modalClass="modal-lg">
		<div class="modal-body">
			<div class="row">
				<div class="col-12 mb-3">
					<label for="product">Produk <span class="text-danger">*</span></label>
					<select id="product" class="form-select" v-model="product_id">
					</select>
				</div>
				<div class="col-12 mb-3">
					<label for="stock">Jumlah <span class="text-danger">*</span></label>
					<input type="text" id="stock" class="form-control" v-model="stock" />
				</div>
				<div class="col-12 mb-3">
					<label for="notes">Catatan</label>
					<textarea id="notes" class="form-control" v-model="notes" rows="5"></textarea>
				</div>
			</div>
		</div>
		<div class="modal-footer d-flex justify-content-between">
			<button type="button" class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close" id="modal-close">
				<i class="ti ti-x"></i> <span>Tutup</span>
			</button>
			<button type="button" class="btn btn-primary" @click="trySave" :disabled="!meta.valid">
				<i class="ti ti-send"></i> Simpan
			</button>
		</div>
	</Modal>
</template>

<script setup lang="ts">
declare const document: any;
declare const $: any;
import { useField, useForm } from 'vee-validate';
import Modal from '../../../components/Modal.vue';
import { nextTick, onMounted, watch } from 'vue';
import * as yup from 'yup';
import useAPI from '../../../composables/api';
import { useMutation, useQueryClient } from '@tanstack/vue-query';
import toast from '../../../helpers/notify';
import { loadSelect2Modal } from '../../../helpers/function';

const props = defineProps({
	data: {
		type: Object,
		default: () => ({})
	},
});

const schema = yup.object().shape({
	product_id: yup.string().required(),
	stock: yup.string().required(),
	notes: yup.string().required(),
});

const { meta } = useForm({
	initialValues: {
		product_id: props.data?.product_id || '',
		stock: props.data?.stock || '',
		notes: props.data?.notes || '',
	},
	validationSchema: schema
});

const { value: product_id } = useField<string>('product_id');
const { value: stock } = useField<string>('stock');
const { value: notes } = useField<string>('notes');

const { postResource, putResource } = useAPI();

const queryClient = useQueryClient();

const mutation = useMutation({
	mutationFn: apiResource,
	mutationKey: ['out-stock'],
	onSuccess: () => {
		queryClient.invalidateQueries({ queryKey: ['out-stock'] });
	}
});


async function apiResource() {
	const payload = {
		product_id: product_id.value,
		stock: stock.value,
		notes: notes.value,
	};

	let response: any = null;

	if (props?.data?.id) {
		response = await putResource(`/out-stock/${props.data.id}`, payload, true);
		if (response?.status == true) {
			toast.success('Berhasil mengubah stok!');
		}
	} else {
		response = await postResource('/out-stock', payload, true);
		if (response?.status == true) {
			toast.success('Berhasil menambah stok!');
		}
	}
	product_id.value = '';
	stock.value = '';
	notes.value = '';
	$('#product').val('').trigger('change');
	document.getElementById('modal-close')?.click();
	return response;
}

const emit = defineEmits(['refresh-value']);
const trySave = async () => {
	await mutation.mutateAsync();
	emit('refresh-value', {
		product_id: product_id.value,
		stock: stock.value,
		notes: notes.value,
		id: props.data?.id
	});
}

watch(() => props.data?.id, async (newId) => {
	if (newId) {
		product_id.value = props.data?.product_id;
		stock.value = props.data?.stock;
		notes.value = props.data?.notes;
		await nextTick();
		if (props.data?.product_id && props.data?.product_name) {
			const newOption = new Option(props.data.product_name, props.data.product_id, true, true);
			$('#product').append(newOption).trigger('change');
		}
	} else {
		product_id.value = '';
		stock.value = '';
		notes.value = '';
	}
});

onMounted(() => {
	loadSelect2Modal('product', 'product', 'Pilih Produk', '#out-stock-product');
	$('#product').on('change', function (this: any) {
		if ($(this).val() == '') {
			product_id.value = '';
			return;
		}
		product_id.value = $(this).val();
	});
});


</script>