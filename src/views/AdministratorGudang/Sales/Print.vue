<template>
    <div class="card">
        <div class="card-body">
            <div class="row justify-content-between align-items-center border-bottom mb-3">
                <div class="col-md-6">
                    <div class="mb-2 d-flex align-items-center">
                        <img src="/assets/img/logo-app.png" width="70" class="img-fluid" alt="logo">
                        <div class="ms-3">
                            <h4 class="mb-0">PRIMKOPOS</h4>
                            <p>
                                Lapas II A Pamekasan
                            </p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class=" text-end mb-3">
                        <h5 class="text-gray mb-1">Invoice No <span class="text-primary">{{ data?.invoice_number
                        }}</span></h5>
                        <p class="mb-1 fw-medium">Created Date : <span class="text-dark">{{ new
                            Date(data?.created_at).toLocaleDateString('id-ID', {
                                year: 'numeric',
                                month: 'long',
                                day: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit',
                                second: '2-digit',
                            }) }}</span></p>
                    </div>
                </div>
            </div>
            <div class="row border-bottom mb-3">
                <div class="col-md-5">
                    <p class="text-dark mb-2 fw-semibold">Dari</p>
                    <div>
                        <h4 class="mb-1">Gudang Lapas II A Pamekasan</h4>
                        <!-- opeartornya -->
                        <p class="mb-1">Operator : <span class="text-dark">{{ data?.user?.username }}</span></p>
                        <p class="mb-1">No. Telepon : <span class="text-dark">{{ data?.user?.phone }}</span></p>
                    </div>
                </div>
                <div class="col-md-5">
                    <p class="text-dark mb-2 fw-semibold">Cabang: </p>
                    <div>
                        <h4 class="mb-1">
                            Nama Cabang : <span class="text-dark">{{ data?.outlet?.name }}</span>
                            <br>
                            Blok: <span class="text-dark">{{ data?.outlet?.block?.name }}</span>
                        </h4>

                    </div>
                </div>
            </div>
            <div>
                <p class="fw-medium">Invoice Pemindahan Barang ke Warung/Cabang</p>
                <div class="table-responsive mb-3">
                    <table class="table">
                        <thead class="thead-light">
                            <tr>
                                <th>Keterangan Produk</th>
                                <th class="text-end">Qty</th>
                                <th>Satuan Produk</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="(item, index) in data?.detail" :key="index">
                                <td>
                                    <h6>
                                        {{ item?.product?.name }} <br>
                                        <span class="text-gray-9">Barcode : {{ item?.product?.barcode ? item?.product?.barcode : '-' }}</span>
                                    </h6>
                                </td>
                                <td class="text-gray-9 fw-medium text-end">{{ item?.quantity }}</td>
                                <td>
                                    <h6>{{ item?.product?.unit?.name }}</h6>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            <div class="row border-bottom mb-3">
                <div class="col-md-5 ms-auto mb-3">
                    <div class="d-flex justify-content-between align-items-center border-bottom mb-2 pe-3">
                        <p class="mb-0">Total Item</p>
                        <p class="text-dark fw-medium mb-2">
                            {{ data?.detail?.reduce((total: any, item: any) => total + item.quantity, 0) }}   
                        </p>
                    </div>
                   
                </div>
            </div>
            <div class="row align-items-center mb-3">
                <div class="col-md-7">
                    <div>
                        <div class="mb-3">
                            <h6 class="mb-1">
                                Syarat dan Ketentuan
                            </h6>
                            <p>
                                Invoice ini adalah bukti transaksi yang sah dan harus disimpan dengan baik.
                            </p>
                        </div>
                        <div class="mb-3">
                            <h6 class="mb-1">Catatan: </h6>
                            <p>
                                {{ data?.notes ? data?.notes : '-' }}
                            </p>
                        </div>
                    </div>
                </div>
                <div class="col-md-5">
                    <div class="text-end mb-5 pb-5">
                    </div>
                    <div class="text-end mb-3">
                        <div class="text-center">
                            <h6 class="fs-14 fw-medium">(___________________________)</h6>
                            <p>
                                Operator Gudang
                            </p>
                        </div>
                    </div>
                </div>
            </div>

        </div>
    </div>
</template>

<script setup lang="ts">

import { ref } from 'vue';
import useAPI from '../../../composables/api';
import { useRoute } from 'vue-router';
const data = ref<any>();

const { getResource } = useAPI();

const loadPhurcase = async () => {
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
}

loadPhurcase();
</script>