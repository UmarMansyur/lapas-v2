<template>
    <div class="receipt" style="width: 57mm; font-size: 10px; font-family: 'Courier New', Courier, monospace;">
      <!-- Header -->
      <div style="text-align: center; margin-bottom: 5px;">
        <h3 style="margin: 0; font-size: 12px;">PRIMKOPOS</h3>
        <p style="margin: 0;">Lapas II A Pamekasan</p>
        <p style="margin: 2px 0; border-bottom: 1px dashed #000;">-------------</p>
      </div>
      
      <!-- Invoice Info -->
      <div style="margin-bottom: 5px;">
        <p style="margin: 0;">No: {{ data?.invoice_number }}</p>
        <p style="margin: 0;">Tgl: {{ formatDate(data?.created_at) }}</p>
        <p style="margin: 0;">Operator: {{ data?.user?.username }}</p>
        <p style="margin: 0; border-bottom: 1px dashed #000;">Cabang: {{ data?.outlet?.name }} ({{ data?.outlet?.block?.name }})</p>
      </div>
      
      <!-- Products -->
      <div style="margin-bottom: 5px;">
        <p style="margin: 0; text-align: center; font-weight: bold;">Daftar Barang</p>
        <div v-for="(item, index) in data?.detail" :key="index" style="margin-bottom: 2px;">
          <p style="margin: 0;">{{ item?.product?.name }} ({{ item?.product?.barcode || '- No Barcode' }})</p>
          <p style="margin: 0; display: flex; justify-content: space-between;">
            <span>{{ item?.product?.unit?.name }}</span>
            <span>x{{ item?.quantity }}</span>
          </p>
          <p v-if="Number(index) < Number(data?.detail.length) - 1" style="margin: 0; border-bottom: 1px dotted #000;"></p>
        </div>
      </div>
      
      <!-- Total -->
      <div style="margin-bottom: 5px; border-top: 1px dashed #000; padding-top: 2px;">
        <p style="margin: 0; display: flex; justify-content: space-between;">
          <span>Total Item:</span>
          <span>{{ data?.detail?.reduce((total: any, item: any) => total + item.quantity, 0) }}</span>
        </p>
      </div>
      
      <!-- Notes -->
      <div style="margin-bottom: 5px;" v-if="data?.notes">
        <p style="margin: 0; font-weight: bold;">Catatan:</p>
        <p style="margin: 0;">{{ data?.notes }}</p>
      </div>
      
      <!-- Footer -->
      <div style="text-align: center; margin-top: 5px; border-top: 1px dashed #000; padding-top: 5px;">
        <p style="margin: 0;">--- Terima Kasih ---</p>
        <p style="margin: 0;">Operator Gudang</p>
        <p style="margin: 5px 0;">.....................</p>
      </div>
    </div>
  </template>
  
  <script setup lang="ts">
  import { ref } from 'vue';
  import useAPI from '../../../composables/api';
  import { useRoute } from 'vue-router';
  
  const data = ref<any>();
  const { getResource } = useAPI();
  
  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  const loadInvoice = async () => {
    const route = useRoute();
    const invoice = await getResource('/sales/' + route.params.id);
    data.value = invoice.data;
    if(data.value !== null) {
      setTimeout(() => {
        window.print();
        // jika print selesai, tutup jendela
        window.close();
      }, 1000);
    }
  };
  
  loadInvoice();


  </script>

<style>
@media print {
  @page {
    size: 58mm auto;
    margin: 0;
  }

  body {
    margin: 0;
    padding: 0;
  }

  .receipt {
    width: 58mm;
    font-size: 10px;
    font-family: 'Courier New', Courier, monospace;
  }

  * {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
}
</style>
