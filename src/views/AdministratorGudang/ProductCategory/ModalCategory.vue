<template>
  <Modal modal_id="modal-category" :title="props.id ? 'Ubah Kategori Produk' : 'Tambah Kategori Produk'" modalClass="modal-md">
    <div class="modal-body">
      <div class="row">
        <div class="col-md-12">
          <div class="mb-3">
            <label for="name" class="form-label">Nama Kategori: <span class="text-danger">*</span></label>
            <input type="text" class="form-control" id="name" placeholder="Kategori Produk. Contoh: Makanan" v-model="name">
          </div>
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
import { useField, useForm } from 'vee-validate';
import Modal from '../../../components/Modal.vue';
import { watch } from 'vue';
import * as yup from 'yup';
import useAPI from '../../../composables/api';
import { useMutation, useQueryClient } from '@tanstack/vue-query';
import type { ProductCategory } from '../../../types/type';
import toast from '../../../helpers/notify';

const props = defineProps({
  modal_id: {
    type: String,
    default: 'modal-category'
  },
  title: {
    type: String,
    default: 'Tambah Data Bank'
  },
  modalClass: {
    type: String,
    default: 'modal-lg'
  },
  name: {
    type: String,
    default: ''
  },
  id: {
    type: String,
    default: ''
  }
});

const schema = yup.object().shape({
  name: yup.string().required(),
});

const { meta } = useForm({
  initialValues: {
    name: props.name,
  },
  validationSchema: schema
});

const { value: name } = useField<string>('name');

const { postResource, putResource } = useAPI();

const queryClient = useQueryClient();

const mutation = useMutation({
  mutationFn: apiResource,
  mutationKey: ['product-category'],
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['product-category'] });
  }
});


async function apiResource() {
  const payload: ProductCategory = {
    id: props.id ? Number(props.id) : 0,
    name: name.value,
  }

  let response: any = null;

  if(props.id) {
    response = await putResource(`/product-category/${props.id}`, payload, true);
    toast.success('Berhasil mengubah kategori produk');
  } else {
    response = await postResource('/product-category', payload, true);
    toast.success('Berhasil menambah kategori produk');
  }
  name.value = '';
  document.getElementById('modal-close')?.click();
  return response;
}

const emit = defineEmits(['refresh-value']);
const trySave = async () => {
  await mutation.mutateAsync();
  emit('refresh-value', {
    name: name.value,
    id: props.id
  });
}

watch(() => props.id, (newId) => {
  if(newId) {
    name.value = props.name;
  } else {
    name.value = '';
  }
});



</script>