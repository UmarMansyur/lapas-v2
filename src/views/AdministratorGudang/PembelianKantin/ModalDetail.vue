<template>
  <Modal modal_id="modal-view-detail" :title="`Catatan / ${props?.sales?.invoice_number}`" modalClass="modal-xl">
    <div class="modal-body">
      <div class="row">
        <div class="col-md-6">
          <div class="row mb-3">
            <h1 class="fs-16">Penanggung Jawab</h1>
            <div class="col-md-4">
              Nama
            </div>
            <div class="col-md-8">
              : {{ props?.sales?.user?.username }}
            </div>
            <div class="col-md-4">
              Jenis Kelamin
            </div>
            <div class="col-md-8">
              : {{ props?.sales?.user?.gender === 'male' ? 'Laki-laki' : 'Perempuan' }}
            </div>
            <div class="col-md-4">
              Email
            </div>
            <div class="col-md-8">
              : {{ props?.sales?.user?.email }}
            </div>
            <div class="col-md-4">
              Alamat
            </div>
            <div class="col-md-8">
              : {{ props?.sales?.user?.address }}
            </div>
          </div>
        </div>
        <div class="col-md-6">
          <div class="row mb-3">
            <h1 class="fs-16">Outlet</h1>
            <div class="col-md-4">
              Nama
            </div>
            <div class="col-md-8">
              : {{ props?.sales?.outlet?.name }}
            </div>
            <!-- narahubung -->
           
            <div class="col-md-4">
              Block
            </div>
            <div class="col-md-8">
              : {{ props?.sales?.outlet?.block?.name }}
            </div>
            <div class="col-md-4">
              Alamat
            </div>
            <div class="col-md-8">
              : {{ props?.sales?.outlet?.address }}
            </div>
          </div>
        </div>
      </div>
      <div class="row">
        <div class="col-md-12">
          <div class="border rounded-3 p-3 mb-3 d-flex justify-content-between align-items-center">
            <div>
              Total Pembelian : Rp. <strong>{{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(props?.sales?.total_pembelian) }}</strong>
            </div>
           
            <div>
              Tanggal Pembelian : <strong>{{ new Date(props?.sales?.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: '2-digit' }) }}</strong>
            </div>
           
          </div>
         
        </div>
      </div>
      <!-- detail pembelian -->
       <div class="row">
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
                <tr v-for="(item, index) in props?.sales?.detail" :key="index">
                  <td>{{ item?.product?.name }}</td>
                  <td class="text-end">{{ item?.jumlah }} {{ item?.product?.unit?.name }}</td>
                  <td class="text-end">{{ item?.jumlah_retur }} {{ item?.product?.unit?.name }}</td>
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item?.harga_beli) }}</td>
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item?.total_harga) }}</td>
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item?.total_harga_retur) }}</td>
                </tr>
              </tbody>
            </table>
            </div>
            
        </div>
       </div>
    </div>
    <div class="modal-footer d-flex justify-content-end">
      <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close" id="modal-close">
        <i class="ti ti-x"></i> <span>Tutup</span>
      </button>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import Modal from '../../../components/Modal.vue';

const props = defineProps({
  title: {
    type: String,
    default: 'Tambah Data Bank'
  },
  modalClass: {
    type: String,
    default: 'modal-lg'
  },
  sales: {
    type: Object,
    default: () => ({})
  },
  invoice: {
    type: String,
    default: ''
  }
});
</script>