<template>
  <Modal modal_id="modal-special-order" :title="props.data?.id ? 'Ubah Spesial Order' : 'Tambah Spesial Order'"
    modalClass="modal-lg">
    <div class="modal-body">
      <div class="row">
        <div class="col-md-12">
          <div class="mb-3">
            <label for="product" class="form-label fw-bold">Pilih Produk</label>
            <select class="form-select" id="product" data-placeholder="Pilih Produk" data-allow-clear="true"
              data-select2-id="product" v-model="data.product_id">
              <option value="">Pilih Produk</option>
            </select>
          </div>
        </div>
        <div class="col-md-6">
          <div class="mb-3">
            <label for="harga-beli" class="form-label fw-bold">Harga Jual</label>
            <input type="text" class="form-control" id="harga-beli" placeholder="Masukkan harga beli"
              v-model="inputPrice" />
          </div>
        </div>
        <div class="col-md-6">
          <div class="mb-3">
            <label for="quantity" class="form-label fw-bold">Jumlah: </label>
            <input type="text" class="form-control" id="quantity" placeholder="Masukkan jumlah"
              v-model="inputQuantity" />
          </div>
        </div>
        <div class="col-md-6 mb-3">
          <label for="total" class="form-label fw-bold">Total: </label>
          <input type="text" class="form-control" id="total" placeholder="Masukkan total" :value="computedTotal"
            readonly />
        </div>
        <div class="col-md-6 mb-3" v-if="props.data?.id">
          <label for="return-amount" class="form-label fw-bold">Jumlah Retur: </label>
          <input type="text" class="form-control" id="return-amount" placeholder="Masukkan jumlah retur"
            v-model="data.return_amount" />
        </div>
      </div>
    </div>
    <div class="modal-footer d-flex justify-content-between">
      <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
        <i class="ti ti-x"></i> <span>Tutup</span>
      </button>
      <div class="d-flex gap-2">
        <button type="button" class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close" @click="saveOrder">
          <i class="ti ti-send"></i> Simpan
        </button>
        <button type="button" class="btn btn-info" data-bs-dismiss="modal" aria-label="Close" @click="savePermanentOrder" v-if="props.data?.id">
          <i class="ti ti-send"></i> Simpan Permanent
        </button>
      </div>
    </div>
  </Modal>
</template>

<script setup lang="ts">
declare const $: any;
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import useAPI from '../../../composables/api';
import { sessionStore } from '../../../stores/session';
import { convertToNumber, loadSelect2Modal, toIDR } from '../../../helpers/function';
import { useQueryClient } from '@tanstack/vue-query';
import toast from '../../../helpers/notify';
import Modal from '../../../components/Modal.vue';

const props = defineProps({
  data: {
    type: Object,
    default: () => ({})
  },
  products: {
    type: Array,
    default: () => []
  }
});

const session = sessionStore();

const data = ref<any>({
  id: props.data?.id || null,
  outlet_id: session.active_outlet?.id || null,
  product_id: props.data?.product_id || null,
  quantity: props.data?.quantity || '0',
  price: props.data?.price || '0',
  total: props.data?.total || null,
  return_amount: props.data?.return_amount || null,
});

const { postResource, putResource } = useAPI();

const saveOrder = async () => {
  let response: any = null;
  const body: any = {
    outlet_id: session.active_outlet?.id || null,
    product_id: data.value.product_id,
    quantity: convertToNumber(data.value.quantity),
    price: convertToNumber(data.value.price),
  }

  if (data.value.return_amount > 0) {
    body.return_amount = convertToNumber(data.value.return_amount);
  }

  if (!data.value.id) {
    response = await postResource('/special-order', body, true);
  } else {
    response = await putResource(`/special-order/${data.value.id}`, body, true);
  }
  await queryClient.invalidateQueries({ queryKey: ['special-order'] });
  if (response?.status) {
    toast.success('Berhasil menyimpan data spesial order');
  }
  emit('refresh-value', {});
}

const queryClient = useQueryClient();

const savePermanentOrder = async () => {
  const body: any = {
    outlet_id: session.active_outlet?.id || null,
    product_id: data.value.product_id,
    quantity: convertToNumber(data.value.quantity),
    price: convertToNumber(data.value.price),
    is_saved: true,
  }

  if (data.value.return_amount > 0) {
    body.return_amount = convertToNumber(data.value.return_amount);
  }
  const response = await putResource(`/special-order/${data.value.id}`, body, true);
  if (response?.status === true) {
    toast.success('Berhasil menyimpan data spesial order');
  }
  await queryClient.invalidateQueries({ queryKey: ['special-order'] });
}

const inputPrice = computed({
  get: () => data.value.price,
  set: (value: any) => {
    data.value.price = toIDR(value);
  },
});

const inputQuantity = computed({
  get: () => data.value.quantity,
  set: (value: any) => {
    data.value.quantity = toIDR(value);
  },
});

const computedTotal = computed(() => {
  return toIDR(convertToNumber(data.value.price || "0") * convertToNumber(data.value.quantity || "0"));
});

onMounted(async () => {
  await nextTick();
  loadSelect2Modal('product', 'product', 'Pilih Produk', '#modal-special-order');
  $('#product').on('change', function (this: any) {
    const selectedOption = $(this).find('option:selected');
    data.value.product_id = selectedOption.val();
  });
})


const emit = defineEmits(['refresh-value']);


watch(() => props.data, async (newData) => {
  if (newData.id != null) {
    data.value = {
      id: newData.id,
      outlet_id: session.active_outlet?.id || null,
      product_id: newData.product_id,
      quantity: newData.quantity,
      price: newData.price,
      total: newData.total,
      return_amount: newData.return_amount || null,
    }
    await nextTick();
    if (props.data?.product_id && props.data?.product_name) {
      const newOption = new Option(props.data.product_name, props.data.product_id, true, true);
      $('#product').append(newOption).trigger('change');
    }
  } else {
    data.value = {
      id: null,
      outlet_id: session.active_outlet?.id || null,
      product_id: null,
      quantity: '0',
      price: '0',
      total: null,
      return_amount: null
    }
  }
});


</script>