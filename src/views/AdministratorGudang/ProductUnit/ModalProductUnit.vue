<template>
    <Modal modal_id="modal-product-unit" :title="props.id ? 'Ubah Satuan Produk' : 'Tambah Satuan Produk'" modalClass="modal-md">
      <div class="modal-body">
        <div class="row">
          <div class="col-md-12">
            <div class="mb-3">
              <label for="name" class="form-label">Satuan: <span class="text-danger">*</span></label>
              <input type="text" class="form-control" id="name" placeholder="Satuan Produk. Contoh: Pcs" v-model="name">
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
      default: 'modal-product-unit'
    },
    title: {
      type: String,
      default: 'Tambah Data Satuan Produk'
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
    onSuccess: async (data) => {
      if(data?.data) {
        toast.success('Satuan Produk Berhasil Disimpan!');
        await queryClient.invalidateQueries({ queryKey: ['product-unit'] });
      }
    },
    onError: (_error) => {
      toast.error('Satuan Produk Gagal Disimpan!');
    }
  });
  
  
  async function apiResource() {
    const payload: ProductCategory = {
      id: props.id ? Number(props.id) : 0,
      name: name.value,
    }
  
    let response: any = null;
  
    if(props.id) {
      response = await putResource(`/product-unit/${props.id}`, payload);
    } else {
      response = await postResource('/product-unit', payload);
    }
    name.value = '';
    return response;
  }
  
  const trySave = async () => {
    await mutation.mutateAsync();
  }
  
  watch(() => props.id, (newId) => {
    if(newId != '') {
      name.value = props.name;
    } else {
      name.value = '';
    }
  });
  
  
  
  </script>