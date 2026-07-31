<template>
  <Modal modal_id="modal-purchase" :title="`Pembayaran / ${props.invoice}`" modalClass="modal-xl">
    <div class="modal-body">
      <div class="row">
        <div class="col-md-6">
          <div class="row mb-3">
            <h1 class="fs-16">Penanggung Jawab</h1>
            <div class="col-md-4">
              Nama
            </div>
            <div class="col-md-8">
              : {{ props?.purchase?.user?.username }}
            </div>
            <div class="col-md-4">
              Jenis Kelamin
            </div>
            <div class="col-md-8">
              : {{ props?.purchase?.user?.gender === 'male' ? 'Laki-laki' : 'Perempuan' }}
            </div>
            <div class="col-md-4">
              Email
            </div>
            <div class="col-md-8">
              : {{ props?.purchase?.user?.email }}
            </div>
            <div class="col-md-4">
              Alamat
            </div>
            <div class="col-md-8">
              : {{ props?.purchase?.user?.address }}
            </div>
          </div>
        </div>
        <div class="col-md-6">
          <div class="row mb-3">
            <h1 class="fs-16">Supplier</h1>
            <div class="col-md-4">
              Nama Perusahaan
            </div>
            <div class="col-md-8">
              : {{ props?.purchase?.supplier?.company_name }}
            </div>
            <!-- narahubung -->
            <div class="col-md-4">
              Nama Kontak
            </div>
            <div class="col-md-8">
              : {{ props?.purchase?.supplier?.name }}
            </div>
            <div class="col-md-4">
              Email
            </div>
            <div class="col-md-8">
              : {{ props?.purchase?.supplier?.email }}
            </div>
            <div class="col-md-4">
              Alamat
            </div>
            <div class="col-md-8">
              : {{ props?.purchase?.supplier?.address }}
            </div>
          </div>
        </div>
      </div>
      <div class="row">
        <div class="col-md-12">
          <div class="border rounded-3 p-3 mb-3 d-flex justify-content-between align-items-center">
            <div>
              Total Pembelian : Rp. <strong>{{ new Intl.NumberFormat('id-ID', {
                style: 'decimal', currency: 'IDR'
              }).format(props?.purchase?.grand_total) }}</strong>
            </div>
            <div>
              Jumlah Dibayar : Rp. <strong>{{ new Intl.NumberFormat('id-ID', {
                style: 'decimal', currency: 'IDR'
              }).format(props?.purchase?.amount_paid) }}</strong>
            </div>
            <div>
              Tanggal Pembelian : <strong>{{ new Date(props?.purchase?.purchase_date).toLocaleDateString('id-ID', {
                year: 'numeric', month: 'long', day: '2-digit' }) }}</strong>
            </div>
            <div>
              Jatuh Tempo : <strong>{{ props?.purchase?.maturity_date ? new
                Date(props?.purchase?.maturity_date).toLocaleDateString('id-ID', {
                  year: 'numeric', month: 'long', day:
                    '2-digit'
                }) : 'Tidak ada Jatuh Tempo' }}</strong>
            </div>
          </div>
          <div class="border bg-secondary rounded-3 p-3 mb-3 d-flex justify-content-center align-items-center">
            <div class="text-white fs-24 text-uppercase fw-bold">
              Sisa Pembayaran : Rp. <strong>{{ new Intl.NumberFormat('id-ID', {
                style: 'decimal', currency: 'IDR'
              }).format(props?.purchase?.remaining_amount) }}</strong>
            </div>
          </div>
        </div>
      </div>
      <div class="row">
        <div class="col-md-6">
          <label class="form-label">Sisa Kas: </label>
          <div class="input-group"></div>
          <input type="text" class="form-control" disabled
            :value="'Rp ' + new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(props.kas)">
        </div>
        <div class="col-md-6">
          <label class="form-label">Nominal Pembayaran: </label>
          <input type="text" class="form-control" 
            v-model="inputNominal"
            @input="validateInput"
            placeholder="Masukkan Nominal Pembayaran" />
        </div>
      </div>
      <div class="row">
        <h1 class="fs-16 py-3">Riwayat Pembayaran</h1>
        <div class="col-md-12">
          <div class="mb-3">
            <table class="table table-bordered table-hover">
              <thead>
                <tr>
                  <th>Tanggal Pembayaran</th>
                  <th>Operator</th>
                  <th class="text-end">Jumlah Pembayaran</th>
                  <th class="text-end">Sisa Pembayaran</th>
                  <!-- <th>Catatan</th> -->
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in props?.purchase?.purchase_payments" :key="index">
                  <td>{{ new Date(item.created_at).toLocaleDateString('id-ID', {
                    year: 'numeric', month: 'long', day:
                    '2-digit' }) }}</td>
                  <td>{{ item.user?.username }}</td>
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                  }).format(item.amount) }}</td>
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                  }).format(item.remaining_amount) }}</td>
                  <!-- <td>{{ item.notes }}</td> -->
                </tr>
              </tbody>

            </table>
          </div>
        </div>
      </div>

    </div>
    <div class="modal-footer d-flex justify-content-between">
      <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close" id="modal-close">
        <i class="ti ti-x"></i> <span>Tutup</span>
      </button>
      <button type="button" class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close" @click="savePayment"
        :disabled="!meta.valid">
        <i class="ti ti-send"></i> <span>Simpan</span>
      </button>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import { useField, useForm } from 'vee-validate';
import Modal from '../../../components/Modal.vue';
import * as yup from 'yup';
import { computed } from 'vue';
import { convertToNumber, toIDR, validateInput } from '../../../helpers/function';
import useAPI from '../../../composables/api';
import { useQueryClient } from '@tanstack/vue-query';
import toast from '../../../helpers/notify';


const props = defineProps({
  title: {
    type: String,
    default: 'Tambah Data Bank'
  },
  purchase: {
    type: Object,
  },
  invoice: {
    type: String,
    default: ''
  },
  kas: {
    type: Number,
    default: 0
  }
});

const schema = yup.object().shape({
  nominal: yup.string().required(),
});

const { meta } = useForm({
  validationSchema: schema,
  initialValues: {
    nominal: 0,
  },
});

const { value: nominal } = useField<string>('nominal');

const inputNominal = computed({
  get: () => nominal.value,
  set: (value: any) => {
    nominal.value = toIDR(value);
  },
});

const { patchResource } = useAPI();

const queryClient = useQueryClient();

const savePayment = async () => {
  if (!nominal.value) {
    toast.error('Nominal Pembayaran Harus Diisi!');
    return;
  }
  const response = await patchResource(`/purchase/${props.purchase?.id}/payment-purchase`, {
    nominal: convertToNumber(nominal.value),
  }, true);
  if (response?.status == true) {
    toast.success('Pembayaran Berhasil Disimpan!');
    document.getElementById('modal-close')?.click();
    nominal.value = '';
    await queryClient.invalidateQueries({ queryKey: ['purchase'] });
  }
  queryClient.invalidateQueries({ queryKey: ['purchase'] });
}

</script>