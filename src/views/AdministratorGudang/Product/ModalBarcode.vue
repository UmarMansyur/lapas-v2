<template>
  <Modal modal_id="modal-barcode" :title="props.barcode_id > 0 ? 'Ubah Data Barcode' : 'Tambah Data Barcode'" modalClass="modal-lg">
    <div class="modal-body">
      <div class="row">
        <div class="col-md-6">
          <div class="mb-3">
            <label for="name" class="form-label">Barcode:</label>
            <div class="input-group">
              <input type="text" class="form-control" id="barcode" placeholder="Barcode Produk. Contoh: 1234567890" v-model="barcode">
              <span class="input-group-text bg-primary text-white cursor-pointer">
                <i class="ti ti-barcode"></i>
              </span>
            </div>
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
import type { ProductCategory, Unit } from '../../../types/type';

const props = defineProps({
  modal_id: {
    type: String,
    default: 'modal-product'
  },
  title: {
    type: String,
    default: 'Tambah Data Bank'
  },
  modalClass: {
    type: String,
    default: 'modal-lg'
  },
  barcode_id: {
    type: Number,
    required: false,
    default: 0
  },
  product_id: {
    type: Number,
    required: true
  },
  name: {
    type: String,
    default: ''
  },
  barcode: {
    type: String,
    default: ''
  },
  unit_id: {
    type: Number,
    default: 0
  },
  price: {
    type: Number || String,
    required: false,
    default: 0
  },
  sale_price: {
    type: Number || String,
    required: false,
    default: 0
  },
  category_id: {
    type: Number,
    required: false,
    default: 0
  },
  units: {
    type: Array<Unit>,
    default: () => []
  },
  categories: {
    type: Array<ProductCategory>,
    default: () => []
  },
  is_cashback: {
    type: Boolean,
    default: false
  }

});

const schema = yup.object().shape({
  barcode: yup.string().nullable()
});

const { meta } = useForm({
  initialValues: {
    barcode: props.barcode
  },
  validationSchema: schema
});

const { value: barcode } = useField<string>('barcode');

const { patchResource } = useAPI();

const queryClient = useQueryClient();

const mutation = useMutation({
  mutationFn: apiResource,
  mutationKey: ['product'],
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['product'] });
  }
});


async function apiResource() {
  const payload: any = {
    barcode_id: props.barcode_id ? Number(props.barcode_id) : null,
    barcode: barcode.value || null
  }

  const response = await patchResource('/product/' + props.product_id + '/update-barcode', payload);
  document.getElementById('modal-close')?.click();
  return response;
}

const emit = defineEmits(['refresh-value']);
const trySave = async () => {
  await mutation.mutateAsync();
  emit('refresh-value', {
    id: props.product_id
  });
}

watch(() => props.barcode_id, (newId) => {
  if(newId) {
    barcode.value = props.barcode;
  } else {
    barcode.value = '';
  }
});



</script>