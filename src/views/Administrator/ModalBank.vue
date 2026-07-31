<template>
  <Modal modal_id="bank-modal" :title="props.id ? 'Ubah Data Bank' : 'Tambah Data Bank'" modalClass="modal-md">
    <div class="modal-body">
      <div class="row">
        <div class="col-md-6">
          <div class="mb-3">
            <label for="bank_code" class="form-label">Kode Bank</label>
            <input type="text" class="form-control" id="bank_code" placeholder="Kode Bank. Contoh: 002" v-model="bank_code">
          </div>
        </div>
        <div class="col-md-6">
          <div class="mb-3">
            <label for="bank_name" class="form-label">Nama Bank</label>
            <input type="text" class="form-control" id="bank_name" placeholder="Nama Bank. Contoh: BRI" v-model="bank_name">
          </div>
        </div>
      </div>
      <div class="row">
        <div class="col-md-12">
          <div class="mb-3">
            <label for="rekening" class="form-label">Nomor Rekening</label>
            <input type="text" class="form-control" id="rekening" placeholder="Nomor Rekening. Contoh: 1234567890" v-model="rekening">
          </div>
        </div>
        <div class="col-md-12">
          <div class="mb-3">
            <label for="rekening_name" class="form-label">Nama Pemilik Rekening</label>
            <input type="text" class="form-control" id="rekening_name" placeholder="Nama Pemilik Rekening. Contoh: Lapas Kelas IIA Pamekasan" v-model="rekening_name">
          </div>
        </div>
      </div>
    </div>
    <div class="modal-footer d-flex justify-content-between">
      <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
        <i class="ti ti-x"></i> <span>Tutup</span>
      </button>
      <button type="button" class="btn btn-primary" @click="trySave" :disabled="!meta.valid" data-bs-dismiss="modal" aria-label="Close">
        <i class="ti ti-send"></i> Simpan
      </button>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import { useField, useForm } from 'vee-validate';
import Modal from '../../components/Modal.vue';
import { watch } from 'vue';
import * as yup from 'yup';
import useAPI from '../../composables/api';
import { useMutation, useQueryClient } from '@tanstack/vue-query';
import type { Bank } from '../../types/type';
import toast from '../../helpers/notify';

const props = defineProps({
  modal_id: {
    type: String,
    default: 'bank-modal'
  },
  title: {
    type: String,
    default: 'Tambah Data Bank'
  },
  modalClass: {
    type: String,
    default: 'modal-lg'
  },
  bank_code: {
    type: String,
    default: ''
  },
  bank_name: {
    type: String,
    default: ''
  },
  rekening: {
    type: String,
    default: ''
  },
  rekening_name: {
    type: String,
    default: ''
  },
  id: {
    type: String,
    default: ''
  }
});

const schema = yup.object().shape({
  bank_code: yup.number().required(),
  bank_name: yup.string().required(''),
  rekening: yup.number().required(),
  rekening_name: yup.string().required('')
});

const { meta } = useForm({
  initialValues: {
    bank_code: props.bank_code ,
    bank_name: props.bank_name,
    rekening: props.rekening,
    rekening_name: props.rekening_name
  },
  validationSchema: schema
});

const { value: bank_code } = useField<string>('bank_code');
const { value: bank_name } = useField<string>('bank_name');
const { value: rekening } = useField<string>('rekening');
const { value: rekening_name } = useField<string>('rekening_name');

const { postResource, putResource } = useAPI();

const queryClient = useQueryClient();

const mutation = useMutation({
  mutationFn: createOrUpdateBank,
  onSuccess: async (data) => {
    if(data?.data) {
      
      await queryClient.invalidateQueries({ queryKey: ['bank'] });
    }
  }
});


async function createOrUpdateBank() {
  const payload: Bank = {
    id: props.id ? Number(props.id) : 0,
    code: bank_code.value,
    bank_name: bank_name.value,
    rekening: rekening.value,
    rekening_name: rekening_name.value
  }

  let response: any = null;

  if(props.id) {
    response = await putResource(`/bank/${props.id}`, payload, true);
  } else {
    response = await postResource('/bank', payload, true);
  }
  if (response?.status) {
    toast.success('Data Bank Berhasil Disimpan!');
  }
  return response;
}

const clearForm = () => {
  bank_code.value = '';
  bank_name.value = '';
  rekening.value = '';
  rekening_name.value = '';
}

const emit = defineEmits(['refresh-value']);

const trySave = async () => {
  await mutation.mutateAsync();
  clearForm();
  emit('refresh-value', {});
}

watch(() => props.id, (newId) => {
  if(newId) {
    bank_code.value = props.bank_code;
    bank_name.value = props.bank_name;
    rekening.value = props.rekening;
    rekening_name.value = props.rekening_name;
  } else {
    bank_code.value = '';
    bank_name.value = '';
    rekening.value = '';
    rekening_name.value = '';
  }
});



</script>