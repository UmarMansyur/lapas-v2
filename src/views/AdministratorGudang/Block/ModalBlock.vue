<template>
    <Modal modal_id="modal-block" :title="props.id ? 'Ubah Blok Cabang' : 'Tambah Blok Cabang'" modalClass="modal-md">
      <div class="modal-body">
        <div class="row">
          <div class="col-md-12">
            <div class="mb-3">
              <label for="name" class="form-label">Blok Cabang: <span class="text-danger">*</span></label>
              <input type="text" class="form-control" id="name" placeholder="Blok Cabang. Contoh: A - Z" v-model="name">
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
      default: 'modal-block'
    },
    title: {
      type: String,
      default: 'Tambah Data Blok Cabang'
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
        toast.success('Blok Cabang Berhasil Disimpan!');
        await queryClient.invalidateQueries({ queryKey: ['block'] });
      }
    }
  });
  
  
  async function apiResource() {
    const payload: ProductCategory = {
      id: props.id ? Number(props.id) : 0,
      name: name.value,
    }
  
    let response: any = null;
  
    if(props.id) {
      response = await putResource(`/block/${props.id}`, payload, true);
    } else {
      response = await postResource('/block', payload, true);
    }
    name.value = '';
    return response;
  }
  
  const emit = defineEmits(['refresh-value']);
  const trySave = async () => {
    await mutation.mutateAsync();
    emit('refresh-value');
  }
  
  watch(() => props.id, (newId) => {
    if(newId != '') {
      name.value = props.name;
    } else {
      name.value = '';
    }
  });
  
  
  
  </script>