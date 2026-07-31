<template>
  <Modal modal_id="modal-sale-return" :title="`Detail Retur Penjualan ${props?.sale?.invoice_return}`"
    modalClass="modal-xl">
    <div class="modal-body">
      <div class="row">
        <div class="col-md-6">
          <div class="row mb-3">
            <h1 class="fs-16">Penanggung Jawab</h1>
            <div class="col-md-4">
              Nama
            </div>
            <div class="col-md-8">
              : {{ props?.sale?.user?.username }}
            </div>
            <div class="col-md-4">
              Jenis Kelamin
            </div>
            <div class="col-md-8">
              : {{ props?.sale?.user?.gender === 'male' ? 'Laki-laki' : 'Perempuan' }}
            </div>
            <div class="col-md-4">
              Email
            </div>
            <div class="col-md-8">
              : {{ props?.sale?.user?.email }}
            </div>
            <div class="col-md-4">
              Alamat
            </div>
            <div class="col-md-8">
              : {{ props?.sale?.user?.address }}
            </div>
          </div>
        </div>
        <div class="col-md-6">
          <div class="row mb-3">
            <h1 class="fs-16">Cabang</h1>
            <div class="col-md-4">
              Nama Cabang
            </div>
            <div class="col-md-8">
              : {{ props?.sale?.outlet?.name }}
            </div>
            <!-- narahubung -->
            <div class="col-md-4">
              Blok
            </div>
            <div class="col-md-8">
              : {{ props?.sale?.outlet?.block?.name }}
            </div>
          </div>
        </div>
      </div>
      <div class="row">
        <div class="col-md-12">
          <h1 class="fs-16 mb-3">Detail Penjualan</h1>
          <div class="table-responsive">
            <table class="table table-bordered table-hover">
              <thead>
                <tr>
                  <th>Nama Produk</th>
                  <th>Satuan</th>
                  <th class="text-end">Jumlah</th>
                  <th class="text-end">Harga</th>
                  <th class="text-end">Total</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in props?.sale?.outlet_purchase?.detail" :key="index">
                  
                  <td>{{ item?.product?.name }}</td>
                  <td>
                    {{ item?.product?.unit?.name }}
                  </td>
                  <td class="text-end">{{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                  }).format(Number(item.quantity)) }} {{ item?.product?.unit?.name }}</td>
                  <!-- Diskon -->
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                  }).format(item.price) }}</td>
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                  }).format(item.total) }}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="3" class="text-end">Total Pembelian</td>
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                  }).format(props?.sale?.outlet_purchase?.total) }}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
      <div class="row mt-3">
        <h1 class="fs-16 py-3">Detail Retur</h1>
        <div class="col-md-12">
          <div class="table-responsive">
            <table class="table table-bordered table-hover">
              <thead>
                <tr>
                  <th>Nama Produk</th>
                  <th>Satuan</th>
                  <th class="text-end">Jumlah</th>
                  <th class="text-end">Harga</th>
                  <th class="text-end">Total</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in props?.sale?.detail" :key="index">
                  <td>{{ item?.product?.name }}</td>
                  <td>
                    {{ item?.product?.unit?.name }}
                  </td>
                  <td class="text-end">{{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                  }).format(Number(item.quantity)) }}</td>
                  <!-- Diskon -->
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                  }).format(item.price) }}</td>
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                  }).format(item.sub_total) }}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="3" class="text-end">Total Pembelian</td>
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal', currency: 'IDR'
                  }).format(props?.sale?.total) }}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-footer d-flex justify-content-end">
      <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
        <i class="ti ti-x"></i> <span>Tutup</span>
      </button>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import Modal from '../../../components/Modal.vue';

const props = defineProps({
  modal_id: {
    type: String,
    default: 'modal-view-notes'
  },
  title: {
    type: String,
    default: 'Tambah Data Bank'
  },
  modalClass: {
    type: String,
    default: 'modal-lg'
  },
  sale: {
    type: Object,
    default: () => ({})
  }
});
</script>