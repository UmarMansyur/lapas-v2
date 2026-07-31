<template>
  <Modal modal_id="modal-sale-return" :title="`Detail Retur Pembelian ${props?.sale?.invoice_return}`" modalClass="modal-xl">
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
            <h1 class="fs-16">Supplier</h1>
            <div class="col-md-4">
              Nama Perusahaan
            </div>
            <div class="col-md-8">
              : {{ props?.sale?.sale?.supplier?.company_name }}
            </div>
            <!-- narahubung -->
            <div class="col-md-4">
              Nama Kontak
            </div>
            <div class="col-md-8">
              : {{ props?.sale?.sale?.supplier?.name }}
            </div>
            <div class="col-md-4">
              Email
            </div>
            <div class="col-md-8">
              : {{ props?.sale?.sale?.supplier?.email }}
            </div>
            <div class="col-md-4">
              Alamat
            </div>
            <div class="col-md-8">
              : {{ props?.sale?.sale?.supplier?.address }}
            </div>
          </div>
        </div>
      </div>
       <div class="row">
        <div class="col-md-12">
          <h1 class="fs-16 mb-3">Detail Pembelian</h1>
          <div class="table-responsive">
            <table class="table table-bordered table-hover">
              <thead>
                <tr>
                  <th>Nama Produk</th>
                  <th class="text-end">Jumlah</th>
                  <th class="text-end">Harga Satuan</th>
                  <th class="text-end">Diskon</th>
                  <th class="text-end">Sub Total</th>
                  <th class="text-end">Total</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in props?.sale?.sale?.details" :key="index">
                  <td>{{ item?.product?.name }}</td>
                  <td class="text-end">{{  new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(Number(item.quantity)) }} {{ item?.product?.unit?.name }}</td>
                  <!-- Diskon -->
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item.price) }}</td>
                  <td class="text-end">
                    <span v-if="item?.discount > 0"> Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item.discount) }}</span>
                    <span v-else>Rp. 0</span>
                  </td>
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item.sub_total) }}</td>
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item.total) }}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="5" class="text-end">Total Pembelian</td>
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(props?.sale?.sale?.grand_total) }}</td>
                </tr>
                <tr>
                  <td colspan="5" class="text-end">Jumlah Dibayar</td>
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(props?.sale?.sale?.amount_paid) }}</td>
                </tr>
                <tr>
                  <td colspan="5" class="text-end">Sisa Pembayaran</td>
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(props?.sale?.sale?.remaining_amount) }}</td>
                </tr>
              </tfoot>
            </table>
            </div>
            
        </div>
       </div>
      <div class="row mt-3">
        <h1 class="fs-16 py-3">Detail Retur</h1>
        <div class="col-md-12">
          <div class="mb-3">
            <table class="table table-bordered table-hover">
              <thead>
                <tr>
                  <th>Nama Produk</th>
                  <th class="text-end">Jumlah</th>
                  <th class="text-end">Harga Satuan</th>
                  <th class="text-end">Diskon</th>
                  <th class="text-end">Sub Total</th>
                  <th class="text-end">Total</th>
                </tr>
              </thead>
              
              <tbody>
                <tr v-for="(item, index) in props?.sale?.details" :key="index">
                  <td>{{ item?.product?.name }}</td>
                  <td class="text-end">{{  new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(Number(item.quantity)) }} {{ item?.product?.unit?.name }}</td>
                  <!-- Diskon -->
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item.price) }}</td>
                  <td class="text-end">
                    <span v-if="item?.discount > 0"> Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item.discount) }}</span>
                    <span v-else>Rp. 0</span>
                  </td>
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item.sub_total) }}</td>
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item.total) }}</td>
                </tr>
              </tbody>
              <tfoot>
                <!-- tampilkan total retur dan total yang harus dikembalikan -->
                <tr>
                  <td colspan="5" class="text-end">Total Retur</td>
                  <td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(props?.sale?.nominal) }}</td>
                </tr>
              </tfoot>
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
  },
  invoice: {
    type: String,
    default: ''
  }
});
</script>