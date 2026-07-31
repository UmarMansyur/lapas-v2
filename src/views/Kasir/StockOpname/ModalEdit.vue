<template>
    <Modal modal_id="stock-opname" title="Ubah Data Stock Opname" modalClass="modal-lg">
        <div class="modal-body">
            <div class="row">
                <div class="col-4 mb-3">
                    <label for="product">Produk <span class="text-danger">*</span></label>
                    <input type="text" id="product" class="form-control" v-model="product_name" disabled />
                </div>
                <div class="col-4 mb-3">
                    <label for="product">Satuan <span class="text-danger">*</span></label>
                    <input type="text" id="product" class="form-control" v-model="unit_name" disabled />
                </div>
                <div class="col-4 mb-3">
                    <label for="product">Kategori <span class="text-danger">*</span></label>
                    <input type="text" id="product" class="form-control" v-model="category_name" disabled />
                </div>
                <div class="col-12 mb-3">
                    <label for="current_stock">Jumlah <span class="text-danger">*</span></label>
                    <input type="text" id="current_stock" class="form-control" v-model="current_stock" />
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
import { watch } from 'vue';
import * as yup from 'yup';
import useAPI from '../../../composables/api';
import { useMutation, useQueryClient } from '@tanstack/vue-query';
import toast from '../../../helpers/notify';

const props = defineProps({
    data: {
        type: Object,
        default: () => ({})
    },
});

const schema = yup.object().shape({
    product_name: yup.string().required(),
    unit_name: yup.string().required(),
    category_name: yup.string().required(),
    product_id: yup.string().required(),
    current_stock: yup.string().required(),
    notes: yup.string().nullable(),
});

const { meta } = useForm({
    initialValues: {
        product_name: props.data?.product_name || '',
        unit_name: props.data?.unit_name || '',
        category_name: props.data?.category_name || '',
        product_id: props.data?.product_id || '',
        current_stock: props.data?.current_stock || '',
        notes: props.data?.notes || '',
    },
    validationSchema: schema
});

const { value: product_name } = useField<string>('product_name');
const { value: unit_name } = useField<string>('unit_name');
const { value: category_name } = useField<string>('category_name');
const { value: product_id } = useField<string>('product_id');
const { value: current_stock } = useField<string>('current_stock');
const { value: notes } = useField<string>('notes');

const { putResource } = useAPI();

const queryClient = useQueryClient();

const mutation = useMutation({
    mutationFn: apiResource,
    mutationKey: ['stock-opname'],
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['stock-opname'] });
    }
});


async function apiResource() {
    const payload = {
        outlet_id: props.data?.outlet_id,
        product_id: product_id.value,
        current_stock: current_stock.value,
        notes: notes.value,
    };


    const response = await putResource(`/outlet-stock-opname/${props.data.id}`, payload, true);
    if (response?.status == true) {
        toast.success('Berhasil mengubah stok!');
    }

    product_id.value = '';
    current_stock.value = '';
    notes.value = '';
    product_name.value = '';
    unit_name.value = '';
    category_name.value = '';

    document.getElementById('modal-close')?.click();
    return response;
}

const emit = defineEmits(['refresh-value']);
const trySave = async () => {
    await mutation.mutateAsync();
    emit('refresh-value', {
        product_id: product_id.value,
        current_stock: current_stock.value,
        notes: notes.value,
        id: props.data?.id
    });
}

watch(() => props.data?.id, async (newId) => {
    if (newId) {
        product_id.value = props.data?.product_id;
        product_name.value = props.data?.product_name;
        unit_name.value = props.data?.unit_name;
        category_name.value = props.data?.category_name;
        current_stock.value = props.data?.current_stock;
        notes.value = props.data?.notes;
    } else {
        product_id.value = '';
        product_name.value = '';
        unit_name.value = '';
        category_name.value = '';
        current_stock.value = '';
        notes.value = '';
    }
});


</script>