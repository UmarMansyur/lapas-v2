<template>
  <Modal modal_id="modal-product" :title="props.id > 0 ? 'Ubah Data produk' : 'Tambah Data produk'" modalClass="modal-lg">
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
        <div class="col-md-6">
          <div class="mb-3">
            <label for="name" class="form-label">Nama Produk: <span class="text-danger">*</span></label>
            <input type="text" class="form-control" id="name" placeholder="Nama Produk" v-model="name">
          </div>
        </div>
        <div class="col-md-6">
          <div class="mb-3">
            <label for="name" class="form-label">Kategori Produk: <span class="text-danger">*</span></label>
            <select class="form-select" id="category_id" v-model="category_id">
              <option :value="0" disabled>Pilih Kategori</option>
              <option v-for="(item, index) in categories" :key="index" :value="item.id">{{ item.name }}</option>
            </select>
          </div>
        </div>
        <div class="col-md-6">
          <div class="mb-3">
            <label for="name" class="form-label">Satuan Produk: <span class="text-danger">*</span></label>
            <select class="form-select" id="unit_id" v-model="unit_id">
              <option :value="0" disabled>Pilih Satuan</option>
              <option v-for="(item, index) in units" :key="index" :value="item.id">{{ item.name }}</option>
            </select>
          </div>
        </div>
        <div class="col-md-6">
          <div class="mb-3">
            <label for="name" class="form-label">Harga Beli: <span class="text-danger">*</span></label>
            <input type="text" class="form-control" id="price" placeholder="Harga Beli" v-model="inputPrice" >
          </div>
        </div>
        <div class="col-md-6">
          <div class="mb-3">
            <label for="name" class="form-label">Harga Jual: <span class="text-danger">*</span></label>
            <input type="text" class="form-control" id="sale_price" placeholder="Harga Jual" v-model="inputSalePrice">
          </div>
        </div>
        <div class="col-md-12">
          <!-- checklist -->
           
          <div class="form-check">
            <input class="form-check-input" type="checkbox" id="checklist" v-model="is_cashback">
            <label class="form-check-label" for="checklist">Cashback</label>
          </div>
          <div class="mb-3 form-check form-switch mt-4">
            <input class="form-check-input" type="checkbox" id="is_active" v-model="is_active">
            <label class="form-check-label" for="is_active">Produk Aktif (Tampil di Outlet)</label>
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
import type { Product, ProductCategory, Unit } from '../../../types/type';
import toast from '../../../helpers/notify';
import { convertToNumber, toIDR } from '../../../helpers/function';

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
  id: {
    type: Number,
    required: false,
    default: 0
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
  },
  is_active: {
    type: Boolean,
    default: true
  }

});

const schema = yup.object().shape({
  name: yup.string().required(),
  barcode: yup.string().nullable(),
  unit_id: yup.number().required(),
  price: yup.string().required(),
  sale_price: yup.string().required(),
  category_id: yup.number().required(),
  is_cashback: yup.boolean().required(),
  is_active: yup.boolean().required()
});

const { meta } = useForm({
  initialValues: {
    name: props.name,
    id: props.id,
    barcode: props.barcode,
    unit_id: props.unit_id,
    price: props.price,
    sale_price: props.sale_price,
    category_id: props.category_id,
    is_cashback: false,
    is_active: true
  },
  validationSchema: schema
});

const { value: name } = useField<string>('name');
const { value: barcode } = useField<string>('barcode');
const { value: unit_id } = useField<number>('unit_id');
const { value: price } = useField<string | number>('price');
const { value: sale_price } = useField<string | number>('sale_price');
const { value: category_id } = useField<number>('category_id');
const { value: is_cashback } = useField<boolean>('is_cashback');
const { value: is_active } = useField<boolean>('is_active');

const inputPrice = computed({
  get: () => price.value,
  set: (value: any) => {
    price.value = toIDR(value);
  },
});

const inputSalePrice = computed({
  get: () => sale_price.value,
  set: (value: any) => {
    sale_price.value = toIDR(value);
  },
});

const { postResource, putResource } = useAPI();

const queryClient = useQueryClient();

const mutation = useMutation({
  mutationFn: apiResource,
  mutationKey: ['product'],
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['product'] });
  }
});


async function apiResource() {
  const payload: Product = {
    id: props.id ? Number(props.id) : 0,
    name: name.value,
    barcode: barcode.value,
    unit_id: unit_id.value,
    sale_price: convertToNumber(sale_price.value.toString()),
    price: convertToNumber(price.value.toString()),
    category_id: category_id.value,
    is_cashback: is_cashback.value ? true : false,
    is_active: is_active.value ? true : false
  }

  let response: any = null;

  if(props.id) {
    response = await putResource(`/product/${props.id}`, payload, true);
    if(response?.status === true) {
      toast.success('Berhasil mengubah data produk!');
    }
  } else {
    response = await postResource('/product', payload, true);
    if(response?.status === true) {
      toast.success('Berhasil menambah data produk!');
    }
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
    barcode.value = props.barcode;
    unit_id.value = props.unit_id;
    price.value = props.price;
    sale_price.value = props.sale_price;
    category_id.value = props.category_id;
    inputPrice.value += '';
    inputSalePrice.value += '';
    is_cashback.value = props.is_cashback ? true : false;
    is_active.value = props.is_active !== undefined ? props.is_active : true;
  } else {
    name.value = '';
    barcode.value = '';
    unit_id.value = 0;
    price.value = 0;
    sale_price.value = 0;
    category_id.value = 0;
    is_cashback.value = false;
    is_active.value = true;
  }
});



</script>