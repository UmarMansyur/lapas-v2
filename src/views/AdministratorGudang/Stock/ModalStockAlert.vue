<template>
  <Modal modal_id="modal-stock-alert"
    :title="props.id ? 'Ubah Jumlah Notifikasi Produk' : 'Tambah Jumlah Notifikasi Produk'" modalClass="modal-md">
    <div class="modal-body">
      <div class="row">
        <div class="col-md-12" v-if="session.user?.username === 'Super Administrator'">
          <div class="mb-3">
            <label for="stock-alert" class="form-label">Jumlah Stok: <span class="text-danger">*</span></label>
            <input type="text" class="form-control" id="stock-alert" placeholder="0" v-model="inputStock" />
          </div>
        </div>
        <div class="col-md-12">
          <div class="mb-3">
            <label for="stock-alert" class="form-label">Jumlah Notifikasi Stok: <span
                class="text-danger">*</span></label>
            <input type="text" class="form-control" id="stock-alert" placeholder="0" v-model="inputStockAlert" />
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
import { computed, watch } from 'vue';
import * as yup from 'yup';
import useAPI from '../../../composables/api';
import { useMutation, useQueryClient } from '@tanstack/vue-query';
import toast from '../../../helpers/notify';
import { convertToNumber, toIDR } from '../../../helpers/function';
import { sessionStore } from '../../../stores/session';
const session = sessionStore();

const props = defineProps({
  modal_id: {
    type: String,
    default: 'modal-stock-alert'
  },
  title: {
    type: String,
    default: 'Tambah Data Bank'
  },
  modalClass: {
    type: String,
    default: 'modal-lg'
  },
  stock_alert: {
    type: String,
    default: ''
  },
  stock: {
    type: String,
    default: ''
  },
  id: {
    type: String,
    default: ''
  }
});

const schema = yup.object().shape({
  stock_alert: yup.string().required(),
  stock: yup.string().nullable(),
});

const { meta } = useForm({
  initialValues: {
    stock_alert: props.stock_alert,
    stock: '',
  },
  validationSchema: schema
});

const { value: stock_alert } = useField<string>('stock_alert');
const { value: stock } = useField<string>('stock');

const { patchResource } = useAPI();

const queryClient = useQueryClient();

const mutation = useMutation({
  mutationFn: apiResource,
  mutationKey: ['stock'],
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['stock'] });
  }
});

const inputStockAlert = computed({
  get: () => stock_alert.value,
  set: (value: any) => {
    stock_alert.value = toIDR(value);
  },
});

const inputStock = computed({
  get: () => stock.value,
  set: (value: any) => {
    stock.value = toIDR(value);
  },
});


async function apiResource() {
  const payload: any= {
    id: props.id ? Number(props.id) : 0,
    stock_alert: convertToNumber(stock_alert.value),
  }

  if(stock.value !== '') {
    payload.stock = convertToNumber(stock.value);
  }

  let response: any = null;

  if (props.id) {
    response = await patchResource(`/stock/${props.id}/update-stock-alert`, payload);
    if (response?.status) {
      toast.success('Berhasil mengubah jumlah notifikasi produk');
    }
  }
  stock_alert.value = '';
  document.getElementById('modal-close')?.click();
  return response;
}

const emit = defineEmits(['refresh-value']);
const trySave = async () => {
  await mutation.mutateAsync();
  emit('refresh-value', {
    stock_alert: stock_alert.value,
    id: props.id
  });
}

watch(() => props.id, (newId) => {
  if (newId) {
    stock_alert.value = props.stock_alert;
    inputStock.value = props.stock;
    inputStock.value += "";
    inputStockAlert.value += "";
  } else {
    stock_alert.value = '';
  }
});



</script>