<template>
    <Modal modal_id="modal-karyawan" :title="props.id ? 'Ubah Karyawan' : 'Tambah Karyawan'" modalClass="modal-lg">
      <div class="modal-body">
        <form @submit.prevent="trySave">
          <div class="mb-3">
            <label for="nama" class="form-label">Nama Karyawan</label>
            <input type="text" id="nama" v-model="nama" class="form-control" placeholder="Nama Karyawan" />
          </div>
          <div class="mb-3">
            <label for="jenis_kelamin" class="form-label">Jenis Kelamin</label>
            <select id="jenis_kelamin" v-model="jenis_kelamin" class="form-select">
              <option value="">Pilih Jenis Kelamin</option>
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </select>
          </div>
          <div class="mb-3">
            <label for="tanggal_lahir" class="form-label">Tanggal Lahir</label>
            <input type="date" id="tanggal_lahir" v-model="tanggal_lahir" class="form-control" />
          </div>
          <div class="mb-3">
            <label for="status" class="form-label">Status</label>
            <select id="status" v-model="status" class="form-select">
              <option value="">Pilih Status</option>
              <option value="Aktif">Aktif</option>
              <option value="Tidak Aktif">Tidak Aktif</option>
            </select>
          </div>
          <div class="mb-3">
            <label for="alamat" class="form-label">Alamat</label>
            <textarea id="alamat" v-model="alamat" class="form-control"></textarea>
          </div>
          <div class="mb-3">
            <label for="nip" class="form-label">NIP</label>
            <input type="text" id="nip" v-model="nip" class="form-control" />
          </div>
          <div class="mb-3">
            <label for="password" class="form-label">Kata Sandi</label>
            <input type="password" id="password" v-model="password" class="form-control" placeholder="Kata Sandi (Opsional saat update)" />
          </div>
        </form>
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
    // id_karyawan', 'nama', 'jenis_kelamin', 'tanggal_lahir', 'status', 'alamat', 'nip
    nama: {
      type: String,
      default: ''
    },
    jenis_kelamin: {
      type: String,
      default: ''
    },
    tanggal_lahir: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      default: ''
    },
    alamat: {
      type: String,
      default: ''
    },
    nip: {
      type: String,
      default: ''
    },
    id: {
      type: String,
      default: ''
    }
  });
  
  const schema = yup.object().shape({
    nama: yup.string().required('Nama Karyawan harus diisi'),
    jenis_kelamin: yup.string().required('Jenis Kelamin harus diisi'),
    tanggal_lahir: yup.string().required('Tanggal Lahir harus diisi'),
    status: yup.string().required('Status harus diisi'),
    alamat: yup.string().required('Alamat harus diisi'),
    nip: yup.string().nullable('NIP harus diisi'),
    password: yup.string().nullable(),
  });
  
  const { meta } = useForm({
    initialValues: {
      nama: props.nama,
      jenis_kelamin: props.jenis_kelamin,
      tanggal_lahir: props.tanggal_lahir,
      status: props.status,
      alamat: props.alamat,
      nip: props.nip,
      password: ''
    },
    validationSchema: schema
  });
  
  const { value: nama } = useField<string>('nama');
  const { value: jenis_kelamin } = useField<string>('jenis_kelamin');
  const { value: tanggal_lahir } = useField<string>('tanggal_lahir');
  const { value: status } = useField<string>('status'); 
  const { value: alamat } = useField<string>('alamat');
  const { value: nip } = useField<string>('nip');
  const { value: password } = useField<string>('password');

  
  const { postResource, putResource } = useAPI();
  
  const queryClient = useQueryClient();
  
  const mutation = useMutation({
    mutationFn: apiResource,
    onSuccess: async (data) => {
      if(data?.data) {
        toast.success('Data Karyawan berhasil disimpan');
        await queryClient.invalidateQueries({ queryKey: ['karyawan'] });
      }
    }
  });
  
  
  async function apiResource() {
    const payload: any = {
      id_karyawan: props.id ? Number(props.id) : 0,
      nama: nama.value,
      jenis_kelamin: jenis_kelamin.value,
      tanggal_lahir: tanggal_lahir.value,
      status: status.value,
      alamat: alamat.value,
      nip: nip.value,
      password: password.value
    }
  
    let response: any = null;
  
    if(props.id) {
      response = await putResource(`/karyawan/${props.id}`, payload, true);
    } else {
      response = await postResource('/karyawan', payload, true);
    }
    return response;
  }
  
  const emit = defineEmits(['refresh-value']);
  const trySave = async () => {
    await mutation.mutateAsync();
    emit('refresh-value');
  }
  
  watch(() => props.id, (newId) => {
    if(newId != '') {
      nama.value = props.nama;
      jenis_kelamin.value = props.jenis_kelamin;
      tanggal_lahir.value = props.tanggal_lahir;
      status.value = props.status;
      alamat.value = props.alamat;
      nip.value = props.nip;
      password.value = '';
    } else {
      nama.value = '';
      jenis_kelamin.value = '';
      tanggal_lahir.value = '';
      status.value = '';
      alamat.value = '';
      nip.value = '';
      password.value = '';
    }
  });
  
  
  
  </script>