<template>
    <Modal modal_id="modal-supplier" :title="props.id ? 'Ubah Data Supplier' : 'Tambah Data Supplier'" modalClass="modal-lg">
      <div class="modal-body">
        <div class="row">
          <div class="col-md-6">
            <div class="mb-3">
              <label for="company_name" class="form-label">Nama Perusahaan: </label>
              <input type="text" class="form-control" id="name" placeholder="Nama Supplier" v-model="company_name">
            </div>
          </div>
          <div class="col-md-6">
            <div class="mb-3">
              <label for="name" class="form-label">Narahubung: <span class="text-danger">*</span></label>
              <input type="text" class="form-control" id="name" placeholder="Narahubung" v-model="name">
            </div>
          </div>
          <div class="col-md-6">
            <div class="mb-3">
              <label for="name" class="form-label">No. Telepon: </label>
              <input type="text" class="form-control" id="name" placeholder="Narahubung" v-model="phone">
            </div>
          </div>
          <div class="col-md-6">
            <div class="mb-3">
              <label for="name" class="form-label">Email: </label>
              <input type="text" class="form-control" id="name" placeholder="Narahubung" v-model="email">
            </div>
          </div>
          
          <div class="col-md-12">
            <div class="mb-3">
              <label for="name" class="form-label">Alamat: </label>
              <textarea class="form-control" id="name" placeholder="Narahubung" v-model="address" rows="5"></textarea>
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
  import type { Supplier } from '../../../types/type';
  import toast from '../../../helpers/notify';
import { sessionStore } from '../../../stores/session';
  
  const props = defineProps({
    modal_id: {
      type: String,
      default: 'modal-supplier'
    },
    title: {
      type: String,
      default: 'Tambah Data Data Supplier'
    },
    modalClass: {
      type: String,
      default: 'modal-lg'
    },
    id: {
      type: String,
      default: ''
    },
    name: {
      type: String,
      default: ''
    },
    phone: {
      type: String,
      default: ''
    },
    email: {
      type: String,
      default: ''
    },
    type: {
      type: String,
      default: ''
    },
    address: {
      type: String,
      default: ''
    },
    company_name: {
      type: String,
      default: ''
    }
  });
  const schema = yup.object().shape({
    company_name: yup.string().required(),
    name: yup.string().required(),
    phone: yup.string().required(),
    email: yup.string().email().required(),  
    address: yup.string().required()
  });
  
  const { meta } = useForm({
    initialValues: {
      company_name: props.company_name,
      name: props.name,
      phone: props.phone,
      email: props.email,
      address: props.address
    },
    validationSchema: schema
  });
  
  const { value: name } = useField<string>('name');
  const { value: phone } = useField<string>('phone');
  const { value: email } = useField<string>('email');
  const { value: address } = useField<string>('address');
  const { value: company_name } = useField<string>('company_name');

  
  const { postResource, putResource } = useAPI();
  
  const queryClient = useQueryClient();
  
  const mutation = useMutation({
    mutationFn: apiResource,
    onSuccess: async (data) => {
      if(data?.status) {
        await queryClient.invalidateQueries({ queryKey: ['outlet-supplier'] });
      }
    }
  });
  
  
  const session = sessionStore();
  async function apiResource() {
    const payload: Supplier = {
      outlet_id: session.active_outlet?.id.toString(),
      id: props.id ? Number(props.id) : 0,
      name: name.value,
      phone: phone.value,
      email: email.value,
      address: address.value,
      company_name: company_name.value
    }
  
    let response: any = null;
  
    if(props.id) {
      response = await putResource(`/outlet-supplier/${props.id}`, payload);
      if(response?.status) {
        toast.success('Data supplier berhasil diubah!');
      }
    } else {
      response = await postResource('/outlet-supplier', payload);
      if(response?.status) {
        toast.success('Data supplier berhasil ditambahkan!');
      }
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
      phone.value = props.phone;
      email.value = props.email;
      address.value = props.address;
      company_name.value = props.company_name;
    } else {
      name.value = '';
      phone.value = '';
      email.value = '';
      address.value = '';
      company_name.value = '';
    }
  });
  
  
  
  </script>