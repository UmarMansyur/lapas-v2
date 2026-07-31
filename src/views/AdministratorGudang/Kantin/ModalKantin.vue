<template>
    <Modal modal_id="outlet-modal" :title="props.id ? 'Ubah Data Kantin' : 'Tambah Data Kantin'" modalClass="modal-md">
        <div class="modal-body">
            <div class="row">
                <div class="col-md-12">
                    <div class="mb-3">
                        <label for="name" class="form-label">Block: <span class="text-danger">*</span></label>
                        <select class="form-select" id="block_id" v-model="block_id">
                            <option :value="0" disabled>Pilih Blok</option>
                            <option v-for="(item, index) in blocks" :key="index" :value="item.id">{{ item.name }}
                            </option>
                        </select>
                    </div>
                </div>
            </div>
            <div class="row">
                <div class="col-md-12">
                    <div class="mb-3">
                        <label for="name" class="form-label">Nama Toko/Kantin: <span class="text-danger">*</span></label>
                        <input type="text" class="form-control" id="name" placeholder="Nama Toko/Kantin"
                            v-model="name">
                    </div>
                </div>
            </div>
            <div class="row">
                <div class="col-md-12">
                    <div class="mb-3">
                        <label for="address" class="form-label">Alamat: <span class="text-danger">*</span></label>
                        <textarea class="form-control" id="address" placeholder="Alamat Toko/Kantin"
                            v-model="address" rows="5"></textarea>
                    </div>
                </div>
            </div>
        </div>
        <div class="modal-footer d-flex justify-content-between">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close" id="close-button-modal">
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
import { useField, useForm } from 'vee-validate';
import Modal from '../../../components/Modal.vue';
import { watch } from 'vue';
import * as yup from 'yup';
import useAPI from '../../../composables/api';
import { useMutation, useQueryClient } from '@tanstack/vue-query';
import { type Block, type Outlet } from '../../../types/type';
import toast from '../../../helpers/notify';

const props = defineProps({
    modal_id: {
        type: String,
        default: 'modal-outlet'
    },
    title: {
        type: String,
        default: 'Tambah Data Bank'
    },
    modalClass: {
        type: String,
        default: 'modal-lg'
    },
    id: {
        type: String,
        default: ''
    },
    blocks: {
        type: Array<Block>,
        default: () => []
    },
    block_id: {
        type: Number,
        default: 0
    },
    name: {
        type: String,
        default: ''
    },
    address: {
        type: String,
        default: ''
    }
});

const schema = yup.object().shape({
    name: yup.string().required(),
    block_id: yup.number().required(),
    address: yup.string().required(),
});

const { meta } = useForm({
    initialValues: {
        name: props.name,
        block_id: props.block_id,
        address: props.address
    },
    validationSchema: schema
});

const { value: name } = useField<string>('name');
const { value: block_id } = useField<number>('block_id');
const { value: address } = useField<string>('address');

const { postResource, putResource } = useAPI();

const queryClient = useQueryClient();

const mutation = useMutation({
    mutationFn: apiResource,
    onSuccess: async (data) => {
        if (data?.data) {
            toast.success('Data Kantin Berhasil Disimpan!');
            queryClient.invalidateQueries({ queryKey: ['outlet'] });
        }
    },
    onError: (_error) => {
        toast.error('Data Kantin Gagal Disimpan!');
    }
});


async function apiResource() {
    const payload: Outlet = {
        id: props.id ? Number(props.id) : 0,
        name: name.value,
        address: address.value,
        block_id: block_id.value,
        type: 'kantin'
    }

    let response: any = null;

    if (props.id) {
        response = await putResource(`/outlet/${props.id}`, payload, true);
    } else {
        response = await postResource('/outlet', payload, true);
    }
    name.value = '';
    document.getElementById('close-button-modal')?.click();
    return response;
}
const emit = defineEmits(['refresh-value']);
const trySave = async () => {
    await mutation.mutateAsync();
    emit('refresh-value', {});
}


watch(() => props.id, (newId) => {
    if (newId) {
        name.value = props.name;
        address.value = props.address;
        block_id.value = props.block_id;
    } else {
        name.value = '';
        address.value = '';
        block_id.value = 0;
    }
});

</script>