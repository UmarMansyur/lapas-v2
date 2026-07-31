<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import ModalDetail from './ModalDetail.vue';
import { sessionStore } from '../../../stores/session';
import useAPI from '../../../composables/api';
import axios from 'axios';
import toast from '../../../helpers/notify';

const sales = ref<any>();
const session = sessionStore();
const { getResource, printerURL } = useAPI();
const { meta, data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['sales'], '/outlet-sale?outlet_id=' + session.active_outlet?.id);

const setProduct = (item: any) => {
    sales.value = item;
}

const isPrinting = ref<string | null>(null);

const reprintInvoice = async (invoice: string) => {
    try {
        isPrinting.value = invoice;
        const response = await getResource('/outlet-sales/' + invoice, true);
        if (response?.status && response?.data) {
            const sale = response.data;
            await axios.post(printerURL + '/sale.php', {
                invoice: sale.invoice,
                outlet: sale.outlet?.name,
                kasir: sale.user?.username,
                tanggal: new Date(sale.created_at).toLocaleString('id-ID', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                }),
                details: sale.details?.map((item: any) => ({
                    product_id: item.product_id,
                    product_name: item.product?.name,
                    quantity: item.quantity,
                    price: item.price,
                    unit: item.product?.unit?.name,
                    sub_total: item.sub_total,
                })),
                total: sale.nominal,
                bayar: sale.payment,
                kembali: sale.remaining,
                payment: sale.payment,
                pembeli: sale.prisoner?.name || null,
                pajak: sale.cashback || 0,
                cashback: 0,
                saldo: 0,
                catatan: sale.notes || '',
                motivasi: '',
            });
            toast.success('Struk berhasil dicetak ulang');
        } else {
            toast.error('Data transaksi tidak ditemukan');
        }
    } catch (error: any) {
        toast.error('Gagal mencetak ulang: ' + (error?.message || 'Printer tidak terhubung'));
    } finally {
        isPrinting.value = null;
    }
}
</script>

<template>
    <Parent>
        <BreadCrumb title="Data Penjualan" subtitle="Manajemen Data Penjualan"></BreadCrumb>
        <ModalDetail :invoice="sales?.invoice_number" :sales="sales"></ModalDetail>
        <div class="row">
            <div class="col-xl-4 col-sm-4 col-4 d-flex">
                <div class="card dash-widget w-100">
                    <div class="card-body d-flex align-items-center">
                        <div class="dash-widgetimg">
                            <span><img src="/assets/img/icons/dash1.svg" alt="img"></span>
                        </div>
                        <div class="dash-widgetcontent">
                            <h5 class="mb-1">Rp.
                                <span class="counters" data-count="307144.00"> {{ new Intl.NumberFormat('id-ID', {
                                    style: 'decimal',
                                    currency: 'IDR',
                                    }).format(meta.total_penjualan_hari_ini) }}</span>
                            </h5>
                            <p class="mb-0">Total Penjualan Warung Hari Ini</p>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-xl-4 col-sm-4 col-4 d-flex">
                <div class="card dash-widget w-100">
                    <div class="card-body d-flex align-items-center">
                        <div class="dash-widgetimg">
                            <span><img src="/assets/img/icons/dash1.svg" alt="img"></span>
                        </div>
                        <div class="dash-widgetcontent">
                            <h5 class="mb-1">Rp.
                                <span class="counters" data-count="307144.00"> {{ new Intl.NumberFormat('id-ID', {
                                    style: 'decimal',
                                    currency: 'IDR',
                                    }).format(meta.total_retur_penjualan_hari_ini) }}</span>
                            </h5>
                            <p class="mb-0">Total Retur Penjualan Warung Hari Ini</p>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-xl-4 col-sm-4 col-4 d-flex">
                <div class="card dash-widget w-100">
                    <div class="card-body d-flex align-items-center">
                        <div class="dash-widgetimg">
                            <span><img src="/assets/img/icons/dash1.svg" alt="img"></span>
                        </div>
                        <div class="dash-widgetcontent">
                            <h5 class="mb-1">Rp.
                                <span class="counters" data-count="307144.00"> {{ new Intl.NumberFormat('id-ID', {
                                    style: 'decimal',
                                    currency: 'IDR',
                                    }).format(meta.total_pendapatan) }}</span>
                            </h5>
                            <p class="mb-0">Total Pendapatan Hari ini</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'created_at', label: 'Tanggal', sort: 'created_at' },
                { key: 'invoice', label: 'No. Invoice', sort: 'invoice' },
                { key: 'user', label: 'Kasir', sort: '' },
                { key: 'item', label: 'Item', sort: '' },
                { key: 'outlet_id', label: 'Total', sort: 'outlet.name', className: 'justify-content-end' },
                { key: 'action', label: 'Aksi', sort: '', className: 'text-center' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>
                    {{ new Date(item?.created_at).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'long',
                        day: '2-digit',
                    }) }}
                </td>
                <td>{{ item?.invoice }}</td>
                <td>{{ item.user?.username }}</td>
                <td style="width: 200px;">
                    <div class="d-flex flex-column">
                        <!-- tampilkan jumlah pembelian dan nama produk -->
                        <span class="fs-12">
                           <!-- jumlah terjual perproduk -->
                            {{item?.details?.map((product: any) => `${product?.quantity} ${product?.product?.name}`).join(',')}}
                        </span>
                        

                    </div>
                </td>
                <td class="text-end">
                    Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item?.nominal)
                    }}
                </td>

                <td class="text-center gap-2 d-flex justify-content-center">
                    <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                        data-bs-target="#modal-view-detail" @click="setProduct(item)">
                        <i class="ti ti-eye fs-16"></i>
                    </button>
                    <button type="button" class="btn btn-white p-2" @click="reprintInvoice(item?.invoice)"
                        :disabled="isPrinting === item?.invoice">
                        <i v-if="isPrinting === item?.invoice" class="ti ti-loader fs-16 spin"></i>
                        <i v-else class="ti ti-printer fs-16"></i>
                    </button>

                </td>
            </tr>

        </DataTable>
    </Parent>
</template>

<style scoped lang="css">
.spin {
    animation: spin 1s linear infinite;
}
@keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}
</style>