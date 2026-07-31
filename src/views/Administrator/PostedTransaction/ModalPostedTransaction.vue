<template>
    <Modal modal_id="posted-transaction" :title="props.data?.name ? 'Ubah Data Post Transaksi' : 'Tambah Data Post Transaksi'"
        modalClass="modal-md">
        <div class="modal-body">
            <div class="mb-3">
                <label for="description" class="form-label">Deskripsi Transaksi: <span class="text-danger">*</span></label>
                <textarea type="text" id="description" class="form-control" v-model="description"
                    placeholder="Deskripsi" rows="4"/>
            </div>
            <div class="mb-3">
                <label for="type" class="form-label">Tipe: <span class="text-danger">*</span></label>
                <select id="type" class="form-select" v-model="type">
                    <option value="" disabled>Pilih Tipe</option>
                    <option value="debit">Debit(Pengeluaran)</option>
                    <option value="credit">Kredit(Pemasukan)</option>
                </select>
            </div>
            <div class="mb-3">
                <label for="nominal" class="form-label">Nominal: <span class="text-danger">*</span></label>
                <input type="text" id="nominal" class="form-control" v-model="inputNominal"
                    placeholder="Masukkan Nominal" />
            </div>
        </div>
        <div class="modal-footer d-flex justify-content-between">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close"
                id="close-button-modal">
                <i class="ti ti-x"></i> <span>Tutup</span>
            </button>
            <button type="button" class="btn btn-primary" @click="trySave" :disabled="!meta.valid"
                data-bs-dismiss="modal" aria-label="Close">
                <i class="ti ti-send"></i> Simpan
            </button>
        </div>
    </Modal>
</template>


<script setup lang="ts">
import Modal from '../../../components/Modal.vue';
import * as yup from 'yup';
import { useField, useForm } from 'vee-validate';
import { computed, watch } from 'vue';
import { convertToNumber, toIDR } from '../../../helpers/function';
import useAPI from '../../../composables/api';
import { useQueryClient } from '@tanstack/vue-query';
import toast from '../../../helpers/notify';

const props = defineProps({
    data: {
        type: Object,
        default: () => ({})
    }
});

const schema = yup.object().shape({
    description: yup.string().required(),
    type: yup.string().required(),
    nominal: yup.string().required()
});

const { meta } = useForm({
    initialValues: {
        description: '',
        type: '',
        nominal: 0
    },
    validationSchema: schema
});

const { value: description } = useField<string>('description');
const { value: type } = useField<string>('type');
const { value: nominal } = useField<string>('nominal');

const inputNominal = computed({
    get: () => nominal.value,
    set: (value: any) => {
        nominal.value = toIDR(value);
    },
});

const { postResource, putResource } = useAPI();

const emits = defineEmits(['refresh-value']);
const queryClient = useQueryClient();

const trySave = async () => {
    const body = {
        description: description.value,
        type: type.value,
        nominal: convertToNumber(nominal.value),
    };

    let response: any;

    if (props.data?.id) {
        response = await putResource(`/posted-transaction/${props.data.id}`, body, true);
        if(response?.status) {
            toast.success('Berhasil mengubah data post transaksi');
        }
    } else {
        response = await postResource('/posted-transaction', body, true);
        if(response?.status) {
            toast.success('Berhasil menambah data post transaksi');
        }
    }
    queryClient.invalidateQueries({ queryKey: ['posted-transaction'] });
    emits('refresh-value', {});
}

watch(
    () => props.data,
    (newData) => {
        if (newData) {
            description.value = newData.description;
            type.value = newData.type;
            nominal.value = newData.nominal;
            inputNominal.value += "";
        } else {
            description.value = '';
            type.value = '';
            inputNominal.value = '';
            nominal.value = '';
        }
    },
    { immediate: true }
);

</script>