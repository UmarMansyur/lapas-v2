<template>
  <Modal modal_id="modal-purchase" :title="`Pembayaran / ${props.invoice}`" modalClass="modal-xl">
    <div class="modal-body">
      <div class="row">
        <div class="col-md-6">
          <div class="row mb-3">
            <h1 class="fs-16">Informasi Pembelian</h1>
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
            <div class="col-md-4">
              Supplier
            </div>
            <div class="col-md-8">
              : {{ props?.purchase?.supplier }}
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
              }).format(props?.purchase?.total_pembelian) }}</strong>
            </div>
            <div>
              Tanggal Pembelian : <strong>{{ new Date(props?.purchase?.created_at).toLocaleDateString('id-ID', {
                year: 'numeric', month: 'long', day: '2-digit' }) }}</strong>
            </div>
          </div>
          <div class="border bg-secondary rounded-3 p-3 mb-3 d-flex justify-content-center align-items-center">
            <div class="text-white fs-24 text-uppercase fw-bold">
              Sisa Pembayaran : Rp. <strong>{{ new Intl.NumberFormat('id-ID', {
                style: 'decimal', currency: 'IDR'
              }).format(props?.purchase?.sisa_pembayaran) }}</strong>
            </div>
          </div>
        </div>
      </div>
       <div class="row mb-3">
        <div class="col-md-12">
          <h1 class="fs-16 mb-3">Detail Pembelian</h1>
          <div class="table-responsive">
            <table class="table table-bordered table-hover">
              <thead>
                <tr>
                  <th>Nama Produk</th>
                  <th class="text-end">Jumlah</th>
                  <th class="text-end">Jumlah Retur</th>
                  <th class="text-end">Harga</th>
                  <th class="text-end">Total</th>
                  <th class="text-end">Total Retur</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in props?.purchase?.detail" :key="index">
                  <td>{{ item?.product?.name }}</td>
                  <td class="text-end">{{ item?.jumlah }} {{ item?.product?.unit?.name }}</td>
                  <td class="text-end">{{ item?.jumlah_retur }} {{ item?.product?.unit?.name }}</td>
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item?.harga_beli) }}</td>
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item?.total_harga) }}</td>
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item?.total_harga_retur) }}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="4" class="text-end"><strong>Total Pembelian</strong></td>
                  <td class="text-end">
                    <strong>Rp. {{ new Intl.NumberFormat('id-ID', {
                      style: 'decimal', currency: 'IDR'
                    }).format(props?.purchase?.total_pembelian) }}</strong>
                  </td>
                  <td class="text-end">
                    <strong>Rp. {{ new Intl.NumberFormat('id-ID', {
                      style: 'decimal', currency: 'IDR'
                    }).format(props?.purchase?.total_retur) }}</strong>
                  </td>
                </tr>
                <tr>
                  <td colspan="4" class="text-end"><strong>Sisa Pembayaran</strong></td>
                  <td class="text-end">
                    <strong>Rp. {{ new Intl.NumberFormat('id-ID', {
                      style: 'decimal', currency: 'IDR'
                    }).format(props?.purchase?.sisa_pembayaran) }}</strong>
                  </td>
                  <td class="text-end"></td>
                </tr>
              </tfoot>
            </table>
            </div>
            
        </div>
       </div>
      <div class="row">
        <div class="col-md-6">
          <label class="form-label">Nominal Pembayaran: </label>
          <input type="text" class="form-control" 
            v-model="inputNominal"
            @input="validateInput"
            placeholder="Masukkan Nominal Pembayaran" />
        </div>
        <div class="col-md-6">
          <label class="form-label">Catatan: </label>
          <input type="text" class="form-control" 
            v-model="catatan"
            placeholder="Catatan Pembayaran" />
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
                  <th>Catatan</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in props?.purchase?.pembayaran" :key="index">
                  <td>{{ new Date(item.created_at).toLocaleDateString('id-ID', {
                    year: 'numeric', month: 'long', day:
                    '2-digit' }) }}</td>
                  <td>{{ item.user?.username }}</td>
                  <td class="text-end">
                    Rp. {{ new Intl.NumberFormat('id-ID', {
                      style: 'decimal', currency: 'IDR'
                    }).format(item.nominal_pembayaran) }}
                  </td>
                  <td class="text-end">
                    Rp. {{ new Intl.NumberFormat('id-ID', {
                      style: 'decimal', currency: 'IDR'
                    }).format(item.sisa_pembayaran) }}
                  </td>
                  <td>{{ item.notes }}</td>
                </tr>
                <tr v-if="props?.purchase?.pembayaran.length === 0">
                  <td colspan="5" class="text-center">Tidak ada riwayat pembayaran</td>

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
import { sessionStore } from '../../../stores/session';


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
});

const schema = yup.object().shape({
  nominal: yup.string().required(),
  catatan: yup.string().optional(),
});

const { meta } = useForm({
  validationSchema: schema,
  initialValues: {
    nominal: 0,
  },
});

const { value: nominal } = useField<string>('nominal');
const { value: catatan } = useField<string>('catatan', '');

const inputNominal = computed({
  get: () => nominal.value,
  set: (value: any) => {
    nominal.value = toIDR(value);
  },
});

const { postResource } = useAPI();

const queryClient = useQueryClient();
const session = sessionStore();

const savePayment = async () => {
  if (!nominal.value) {
    toast.error('Nominal Pembayaran Harus Diisi!');
    return;
  }
  const response = await postResource(`/pembelian-kantin/pembayaran`, {
    pembelian_kantin_id: props.purchase?.id,
    user_id: session.user?.id,
    nominal_pembayaran: convertToNumber(nominal.value),
    notes: catatan.value,
  }, true);
  if (response?.status == true) {
    toast.success('Pembayaran Berhasil Disimpan!');
    document.getElementById('modal-close')?.click();
    nominal.value = '';
    await queryClient.invalidateQueries({ queryKey: ['pembelian-kantin'] });
  }
  queryClient.invalidateQueries({ queryKey: ['pembelian-kantin'] });
}

</script>