<script setup lang="ts">
import BreadCrumb from '../../../components/BreadCrumb.vue';
import useAPI from '../../../composables/api';
import Parent from '../../Layout/Parent.vue';
import { ref, onMounted, computed } from 'vue';

const { getResource } = useAPI();
const data = ref<any>(null);
const loading = ref(true);
const selectedOutlet = ref<string>('');
const outlets = ref<any[]>([]);
const tanggal = ref(new Date().toISOString().split('T')[0]);
const expandedItems = ref<Set<string>>(new Set());

const fmt = (v: number): string => new Intl.NumberFormat('id-ID').format(v || 0);

const toggleExpand = (key: string) => {
  if (expandedItems.value.has(key)) expandedItems.value.delete(key);
  else expandedItems.value.add(key);
};
const isExpanded = (key: string) => expandedItems.value.has(key);

const ratios = computed(() => {
  if (!data.value) return null;
  const a = data.value.aset.total, l = data.value.liabilitas.total, e = data.value.ekuitas.total;
  return {
    currentRatio: l > 0 ? (a / l).toFixed(2) : '∞',
    debtToEquity: e > 0 ? (l / e).toFixed(2) : '0',
    workingCapital: a - l,
  };
});

const loadOutlets = async () => {
  const r = await getResource('/outlet', true);
  if (r?.status) outlets.value = r.data?.data || [];
};

const loadData = async () => {
  loading.value = true;
  const p = new URLSearchParams();
  p.append('tanggal', tanggal.value || '');
  if (selectedOutlet.value) p.append('outlet_id', selectedOutlet.value);
  const r = await getResource(`/neraca?${p.toString()}`, true);
  if (r?.status) data.value = r.data;
  loading.value = false;
};

const fmtDate = (d: string): string => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
const fmtShortDate = (d: string): string => new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });

onMounted(async () => { await loadOutlets(); await loadData(); });
const print = () => {
  window.print();
}
</script>

<template>
  <Parent>
    <BreadCrumb title="Neraca" subtitle="Laporan Posisi Keuangan Detail"></BreadCrumb>

    <!-- Filter Card -->
    <div class="card border-0 shadow-sm rounded-4 mb-4">
      <div class="card-body p-4">
        <div class="row g-3 align-items-center">
          <div class="col-md-4">
            <label class="form-label fw-semibold text-muted small mb-1">Tanggal Laporan</label>
            <input type="date" v-model="tanggal" class="form-control form-control-lg bg-light border-0 rounded-3">
          </div>
          <div class="col-md-4">
            <label class="form-label fw-semibold text-muted small mb-1">Pilih Outlet</label>
            <select v-model="selectedOutlet" class="form-select form-select-lg bg-light border-0 rounded-3">
              <option value="">Pusat (Gudang)</option>
              <option v-for="o in outlets" :key="o.id" :value="o.id">{{ o.name }}</option>
            </select>
          </div>
          <div class="col-md-4 d-flex align-items-end gap-2 mt-md-0 mt-3">
            <button @click="loadData" class="btn btn-primary btn-lg w-100 fw-semibold rounded-3 shadow-sm d-flex align-items-center justify-content-center" :disabled="loading">
              <i class="ti ti-search me-2 fs-5"></i>{{ loading ? 'Memuat...' : 'Tampilkan' }}
            </button>
            <button @click="print()" class="btn btn-outline-secondary btn-lg px-4 rounded-3 shadow-sm" :disabled="!data || loading" title="Cetak Laporan">
              <i class="ti ti-printer fs-5"></i>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-5 my-5">
      <div class="spinner-border text-primary" role="status" style="width: 3rem; height: 3rem; border-width: 0.25em;"></div>
      <h5 class="mt-4 text-muted fw-semibold">Menyusun Laporan Keuangan...</h5>
      <p class="text-muted small">Mengambil dan mengkalkulasi data dari server</p>
    </div>

    <div v-else-if="data" class="neraca-content">

      <!-- Ratio Cards -->
      <div v-if="ratios" class="row g-4 mb-4">
        <div class="col-md-4">
          <div class="card border-0 shadow-sm rounded-4 h-100 overflow-hidden">
            <div class="card-body p-4 position-relative">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <span class="badge bg-primary-subtle text-primary fw-bold px-3 py-2 rounded-pill letter-spacing-1">CURRENT RATIO</span>
                <i class="ti ti-chart-pie text-primary fs-2 opacity-50"></i>
              </div>
              <h2 class="fw-bolder text-dark mb-1">{{ ratios.currentRatio }}</h2>
              <p class="text-muted small mb-0 fw-medium">Kapasitas pelunasan (Aset / Hutang)</p>
            </div>
            <div class="progress rounded-0" style="height: 4px;"><div class="progress-bar bg-primary" style="width: 100%"></div></div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="card border-0 shadow-sm rounded-4 h-100 overflow-hidden">
            <div class="card-body p-4 position-relative">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <span class="badge bg-danger-subtle text-danger fw-bold px-3 py-2 rounded-pill letter-spacing-1">DEBT TO EQUITY</span>
                <i class="ti ti-scale text-danger fs-2 opacity-50"></i>
              </div>
              <h2 class="fw-bolder text-dark mb-1">{{ ratios.debtToEquity }}</h2>
              <p class="text-muted small mb-0 fw-medium">Rasio hutang (Hutang / Ekuitas)</p>
            </div>
            <div class="progress rounded-0" style="height: 4px;"><div class="progress-bar bg-danger" style="width: 100%"></div></div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="card border-0 shadow-sm rounded-4 h-100 overflow-hidden">
            <div class="card-body p-4 position-relative">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <span class="badge bg-success-subtle text-success fw-bold px-3 py-2 rounded-pill letter-spacing-1">MODAL KERJA</span>
                <i class="ti ti-cash text-success fs-2 opacity-50"></i>
              </div>
              <h2 class="fw-bolder text-dark mb-1">Rp {{ fmt(ratios.workingCapital) }}</h2>
              <p class="text-muted small mb-0 fw-medium">Likuiditas (Aset - Hutang)</p>
            </div>
            <div class="progress rounded-0" style="height: 4px;"><div class="progress-bar bg-success" style="width: 100%"></div></div>
          </div>
        </div>
      </div>

      <!-- Main Balance Sheet Header -->
      <div class="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden">
        <div class="card-body p-4 p-md-5 text-center bg-white border-bottom border-light border-2">
          <h3 class="fw-bolder text-dark mb-2 text-uppercase letter-spacing-1">Laporan Posisi Keuangan</h3>
          <h6 class="text-muted fw-medium mb-0">
            Per Tanggal {{ fmtDate(data.tanggal) }}
            <span v-if="data.outlet_name" class="badge bg-light text-dark ms-2 border px-2 py-1">{{ data.outlet_name }}</span>
          </h6>
          <div class="mt-4">
            <span :class="data.balance_check ? 'bg-success text-white shadow-sm' : 'bg-danger text-white shadow-sm'" class="badge px-4 py-2 rounded-pill fw-bold fs-6">
              <i :class="data.balance_check ? 'ti ti-check' : 'ti ti-alert-triangle'" class="me-2"></i>
              {{ data.balance_check ? 'STATUS: BALANCE' : 'STATUS: TIDAK BALANCE' }}
            </span>
          </div>
        </div>
        
        <!-- Balance Sheet Split View -->
        <div class="card-body p-0">
          <div class="row g-0">
            <!-- LEFT: ASET -->
            <div class="col-xl-6 border-end-xl border-light border-2 d-flex flex-column">
              <div class="p-4 bg-primary bg-opacity-10">
                <h5 class="fw-bolder text-primary mb-0 d-flex align-items-center letter-spacing-1">
                  <i class="ti ti-wallet me-2 fs-4"></i> ASET
                </h5>
              </div>
              
              <div class="flex-grow-1">
                <template v-for="(section, si) in data.aset.sections" :key="si">
                  <div class="px-4 py-3 bg-light border-bottom border-light border-2 d-flex justify-content-between align-items-center">
                    <h6 class="mb-0 fw-bold text-dark">{{ section.title }}</h6>
                    <span class="fw-bolder text-primary">Rp {{ fmt(section.total) }}</span>
                  </div>
                  <div class="table-responsive">
                    <table class="table table-hover table-borderless mb-0 align-middle">
                      <tbody>
                        <template v-for="(item, ii) in section.items" :key="item.code">
                          <tr class="cursor-pointer border-bottom border-light border-1" @click="toggleExpand(`aset-${si}-${ii}`)"
                              :class="isExpanded(`aset-${si}-${ii}`) ? 'bg-primary-subtle' : ''">
                            <td class="ps-4 py-3 w-75">
                              <div class="d-flex align-items-center">
                                <div class="bg-white rounded-circle shadow-sm p-1 me-3 d-flex text-muted" style="width:28px;height:28px;justify-content:center;align-items:center;">
                                  <i class="ti" :class="isExpanded(`aset-${si}-${ii}`) ? 'ti-chevron-down text-primary' : 'ti-chevron-right'"></i>
                                </div>
                                <div>
                                  <span class="fw-bold text-dark">{{ item.name }}</span>
                                  <span class="text-muted ms-2 small">({{ item.code }})</span>
                                  <span v-if="item.jumlah_produk" class="badge bg-secondary-subtle text-secondary ms-2 rounded-pill">{{ item.jumlah_produk }} item</span>
                                </div>
                              </div>
                            </td>
                            <td class="text-end pe-4 py-3 fw-bold text-dark text-nowrap">Rp {{ fmt(item.nominal) }}</td>
                          </tr>

                          <!-- Expanded Detail for Aset -->
                          <template v-if="isExpanded(`aset-${si}-${ii}`)">
                            <template v-if="item.breakdown && item.breakdown.length">
                              <tr class="bg-white">
                                <td colspan="2" class="ps-5 py-2 border-bottom border-light">
                                  <span class="badge bg-light text-muted fw-bold text-uppercase letter-spacing-1">Rincian per Kategori</span>
                                </td>
                              </tr>
                              <tr v-for="(b, bi) in item.breakdown" :key="bi" class="bg-white">
                                <td class="ps-5 py-2 text-secondary small border-0">
                                  <div class="d-flex align-items-center ms-3">
                                    <i class="ti ti-point-filled me-2 text-primary opacity-50"></i>
                                    <span>
                                      {{ b.kategori || b.outlet_name || b.product_name || b.nama || '-' }}
                                      <span v-if="b.jumlah_transaksi" class="text-muted ms-1">({{ b.jumlah_transaksi }} trx)</span>
                                      <span v-if="b.jumlah_invoice" class="text-muted ms-1">({{ b.jumlah_invoice }} inv)</span>
                                      <span v-if="b.stock" class="text-muted ms-1">· {{ b.stock }} {{ b.unit_name || 'pcs' }} × Rp {{ fmt(b.price) }}</span>
                                      <span v-if="b.jumlah_produk" class="text-muted ms-1">({{ b.jumlah_produk }} produk, {{ fmt(b.total_stok) }} unit)</span>
                                    </span>
                                  </div>
                                </td>
                                <td class="text-end pe-4 py-2 text-secondary small border-0 text-nowrap fw-medium">
                                  <template v-if="b.total_masuk !== undefined">
                                    <span class="text-success bg-success-subtle px-2 py-1 rounded me-1">+{{ fmt(b.total_masuk) }}</span>
                                    <span class="text-danger bg-danger-subtle px-2 py-1 rounded">-{{ fmt(b.total_keluar) }}</span>
                                  </template>
                                  <template v-else>
                                    Rp {{ fmt(b.nominal || b.total_hutang || b.total_penjualan || b.nilai || 0) }}
                                  </template>
                                </td>
                              </tr>
                              <tr v-if="item.has_more" class="bg-white">
                                <td colspan="2" class="ps-5 py-2 text-center border-0">
                                  <small class="text-muted fw-medium bg-light px-3 py-1 rounded-pill">...dan {{ item.total_items - 20 }} produk lainnya</small>
                                </td>
                              </tr>
                            </template>

                            <template v-if="item.summary">
                              <tr class="bg-white">
                                <td class="ps-5 py-2 small text-muted border-0">
                                  <div class="d-flex align-items-center ms-3">
                                    <i class="ti ti-arrow-down-circle me-2 text-success fs-5"></i>Total Pemasukan
                                  </div>
                                </td>
                                <td class="text-end pe-4 py-2 small text-success fw-bold border-0">Rp {{ fmt(item.summary.total_masuk) }}</td>
                              </tr>
                              <tr class="bg-white">
                                <td class="ps-5 py-2 small text-muted border-0">
                                  <div class="d-flex align-items-center ms-3">
                                    <i class="ti ti-arrow-up-circle me-2 text-danger fs-5"></i>Total Pengeluaran
                                  </div>
                                </td>
                                <td class="text-end pe-4 py-2 small text-danger fw-bold border-0">Rp {{ fmt(item.summary.total_keluar) }}</td>
                              </tr>
                            </template>

                            <template v-if="item.history && item.history.length">
                              <tr class="bg-white">
                                <td colspan="2" class="ps-5 py-2 border-top border-light">
                                  <span class="badge bg-light text-muted fw-bold text-uppercase letter-spacing-1">Riwayat Transaksi Terakhir</span>
                                </td>
                              </tr>
                              <tr v-for="h in item.history.slice(0, 10)" :key="h.id" class="bg-white">
                                <td class="ps-5 py-2 text-secondary small border-0">
                                  <div class="d-flex align-items-start ms-3">
                                    <i class="ti mt-1 me-2 fs-5" :class="h.type === 'credit' ? 'ti-arrow-down-circle text-success' : 'ti-arrow-up-circle text-danger'"></i>
                                    <div>
                                      <div class="fw-medium text-dark">{{ h.description }}</div>
                                      <small class="text-muted">{{ fmtShortDate(h.created_at) }}</small>
                                    </div>
                                  </div>
                                </td>
                                <td class="text-end pe-4 py-2 small border-0 text-nowrap" :class="h.type === 'credit' ? 'text-success' : 'text-danger'">
                                  <div class="fw-bold bg-opacity-10 px-2 py-1 rounded d-inline-block" :class="h.type === 'credit' ? 'bg-success text-success' : 'bg-danger text-danger'">
                                    {{ h.type === 'credit' ? '+' : '-' }}Rp {{ fmt(h.nominal) }}
                                  </div>
                                  <div class="text-muted mt-1" style="font-size: 0.75rem;">Saldo: Rp {{ fmt(h.saldo) }}</div>
                                </td>
                              </tr>
                            </template>

                            <template v-if="item.penjualan_per_outlet && item.penjualan_per_outlet.length">
                              <tr class="bg-white">
                                <td colspan="2" class="ps-5 py-2 border-top border-light">
                                  <span class="badge bg-light text-muted fw-bold text-uppercase letter-spacing-1">Penjualan per Outlet</span>
                                </td>
                              </tr>
                              <tr v-for="(p, pi) in item.penjualan_per_outlet" :key="pi" class="bg-white">
                                <td class="ps-5 py-2 text-secondary small border-0">
                                  <div class="d-flex align-items-center ms-3">
                                    <i class="ti ti-building-store me-2 text-primary"></i>
                                    <span class="fw-medium text-dark">{{ p.outlet_name }}</span>
                                    <span class="text-muted ms-2 badge bg-light text-dark">{{ p.jumlah_invoice }} inv</span>
                                  </div>
                                </td>
                                <td class="text-end pe-4 py-2 fw-bold text-dark small border-0">Rp {{ fmt(p.total_penjualan) }}</td>
                              </tr>
                            </template>
                          </template>
                        </template>
                      </tbody>
                    </table>
                  </div>
                </template>
              </div>

              <!-- Total Aset Footer -->
              <div class="p-4 bg-primary text-white mt-auto">
                <div class="d-flex justify-content-between align-items-center">
                  <span class="fw-bold letter-spacing-1">TOTAL ASET</span>
                  <h4 class="fw-bolder mb-0">Rp {{ fmt(data.aset.total) }}</h4>
                </div>
              </div>
            </div>

            <!-- RIGHT: LIABILITAS & EKUITAS -->
            <div class="col-xl-6 d-flex flex-column">
              <!-- Liabilitas Section -->
              <div class="p-4 bg-danger bg-opacity-10">
                <h5 class="fw-bolder text-danger mb-0 d-flex align-items-center letter-spacing-1">
                  <i class="ti ti-file-invoice me-2 fs-4"></i> LIABILITAS (HUTANG)
                </h5>
              </div>
              
              <template v-for="(section, si) in data.liabilitas.sections" :key="'l'+si">
                <div class="px-4 py-3 bg-light border-bottom border-light border-2 d-flex justify-content-between align-items-center">
                  <h6 class="mb-0 fw-bold text-dark">{{ section.title }}</h6>
                  <span class="fw-bolder text-danger">Rp {{ fmt(section.total) }}</span>
                </div>
                <div class="table-responsive">
                  <table class="table table-hover table-borderless mb-0 align-middle">
                    <tbody>
                      <template v-for="(item, ii) in section.items" :key="item.code">
                        <tr class="cursor-pointer border-bottom border-light border-1" @click="toggleExpand(`liab-${si}-${ii}`)"
                            :class="isExpanded(`liab-${si}-${ii}`) ? 'bg-danger-subtle' : ''">
                          <td class="ps-4 py-3 w-75">
                            <div class="d-flex align-items-center">
                              <div class="bg-white rounded-circle shadow-sm p-1 me-3 d-flex text-muted" style="width:28px;height:28px;justify-content:center;align-items:center;">
                                <i class="ti" :class="isExpanded(`liab-${si}-${ii}`) ? 'ti-chevron-down text-danger' : 'ti-chevron-right'"></i>
                              </div>
                              <div>
                                <span class="fw-bold text-dark">{{ item.name }}</span>
                                <span class="text-muted ms-2 small">({{ item.code }})</span>
                              </div>
                            </div>
                          </td>
                          <td class="text-end pe-4 py-3 fw-bold text-dark text-nowrap">Rp {{ fmt(item.nominal) }}</td>
                        </tr>
                        <template v-if="isExpanded(`liab-${si}-${ii}`)">
                          <template v-if="item.breakdown && item.breakdown.length">
                            <tr class="bg-white">
                              <td colspan="2" class="ps-5 py-2 border-bottom border-light">
                                <span class="badge bg-light text-muted fw-bold text-uppercase letter-spacing-1">Rincian per Supplier</span>
                              </td>
                            </tr>
                            <tr v-for="(b, bi) in item.breakdown" :key="bi" class="bg-white">
                              <td class="ps-5 py-2 text-secondary small border-0">
                                <div class="d-flex align-items-center ms-3">
                                  <i class="ti ti-building me-2 text-danger opacity-75"></i>
                                  <span class="fw-medium text-dark">{{ b.supplier_name }}</span>
                                  <span class="text-muted ms-2 badge bg-light text-dark">{{ b.jumlah_invoice }} inv</span>
                                </div>
                              </td>
                              <td class="text-end pe-4 py-2 fw-bold text-dark small border-0">Rp {{ fmt(b.total_hutang) }}</td>
                            </tr>
                          </template>
                          <template v-if="item.history && item.history.length">
                            <tr class="bg-white">
                              <td colspan="2" class="ps-5 py-2 border-top border-light">
                                <span class="badge bg-light text-muted fw-bold text-uppercase letter-spacing-1">Riwayat Terakhir</span>
                              </td>
                            </tr>
                            <tr v-for="h in item.history.slice(0, 10)" :key="h.id" class="bg-white">
                              <td class="ps-5 py-2 text-secondary small border-0">
                                <div class="d-flex align-items-start ms-3">
                                  <i class="ti mt-1 me-2 fs-5" :class="h.type === 'credit' ? 'ti-arrow-up-circle text-danger' : 'ti-arrow-down-circle text-success'"></i>
                                  <div>
                                    <div class="fw-medium text-dark">{{ h.description }}</div>
                                    <small class="text-muted">{{ fmtShortDate(h.created_at) }}</small>
                                  </div>
                                </div>
                              </td>
                              <td class="text-end pe-4 py-2 small border-0 text-nowrap" :class="h.type === 'credit' ? 'text-danger' : 'text-success'">
                                <div class="fw-bold bg-opacity-10 px-2 py-1 rounded d-inline-block" :class="h.type === 'credit' ? 'bg-danger text-danger' : 'bg-success text-success'">
                                  {{ h.type === 'credit' ? '+' : '-' }}Rp {{ fmt(h.nominal) }}
                                </div>
                                <div class="text-muted mt-1" style="font-size: 0.75rem;">Saldo: Rp {{ fmt(h.saldo) }}</div>
                              </td>
                            </tr>
                          </template>
                        </template>
                      </template>
                    </tbody>
                  </table>
                </div>
              </template>
              <div class="p-4 bg-danger text-white">
                <div class="d-flex justify-content-between align-items-center">
                  <span class="fw-bold letter-spacing-1">TOTAL LIABILITAS</span>
                  <h4 class="fw-bolder mb-0">Rp {{ fmt(data.liabilitas.total) }}</h4>
                </div>
              </div>

              <!-- Ekuitas Section -->
              <div class="p-4 bg-success bg-opacity-10 border-top border-light border-2 mt-auto">
                <h5 class="fw-bolder text-success mb-0 d-flex align-items-center letter-spacing-1">
                  <i class="ti ti-businessplan me-2 fs-4"></i> EKUITAS (MODAL)
                </h5>
              </div>
              
              <template v-for="(section, si) in data.ekuitas.sections" :key="'e'+si">
                <div class="px-4 py-3 bg-light border-bottom border-light border-2 d-flex justify-content-between align-items-center">
                  <h6 class="mb-0 fw-bold text-dark">{{ section.title }}</h6>
                  <span class="fw-bolder text-success">Rp {{ fmt(section.total) }}</span>
                </div>
                <div class="table-responsive">
                  <table class="table table-hover table-borderless mb-0 align-middle">
                    <tbody>
                      <template v-for="(item, ii) in section.items" :key="item.code || ii">
                        <tr class="cursor-pointer border-bottom border-light border-1" @click="toggleExpand(`eq-${si}-${ii}`)"
                            :class="isExpanded(`eq-${si}-${ii}`) ? 'bg-success-subtle' : ''">
                          <td class="ps-4 py-3 w-75">
                            <div class="d-flex align-items-center">
                              <div class="bg-white rounded-circle shadow-sm p-1 me-3 d-flex text-muted" style="width:28px;height:28px;justify-content:center;align-items:center;">
                                <i class="ti" :class="isExpanded(`eq-${si}-${ii}`) ? 'ti-chevron-down text-success' : 'ti-chevron-right'"></i>
                              </div>
                              <div>
                                <span class="fw-bold text-dark">{{ item.name }}</span>
                                <span class="text-muted ms-2 small">({{ item.code }})</span>
                              </div>
                            </div>
                          </td>
                          <td class="text-end pe-4 py-3 fw-bold text-dark text-nowrap">Rp {{ fmt(item.nominal) }}</td>
                        </tr>
                        <template v-if="isExpanded(`eq-${si}-${ii}`) && item.breakdown">
                          <tr v-for="(b, bi) in item.breakdown" :key="bi" class="bg-white">
                            <td class="ps-5 py-2 text-secondary small border-0">
                              <div class="d-flex align-items-center ms-3">
                                <i class="ti ti-point-filled me-2 text-success opacity-50"></i>
                                <span class="fw-medium text-dark">{{ b.kategori || b.name }}</span>
                              </div>
                            </td>
                            <td class="text-end pe-4 py-2 small border-0 text-nowrap" :class="(b.nominal || 0) < 0 ? 'text-danger' : 'text-success'">
                              <span class="fw-bold bg-opacity-10 px-2 py-1 rounded" :class="(b.nominal || 0) < 0 ? 'bg-danger text-danger' : 'bg-success text-success'">
                                Rp {{ fmt(Math.abs(b.nominal || 0)) }}
                              </span>
                              <span v-if="(b.nominal || 0) < 0" class="text-danger ms-1">(beban)</span>
                            </td>
                          </tr>
                        </template>
                        <template v-if="isExpanded(`eq-${si}-${ii}`) && item.children && item.children.length">
                          <tr v-for="c in item.children" :key="c.code" class="bg-white">
                            <td class="ps-5 py-2 text-secondary small border-0">
                              <div class="d-flex align-items-center ms-3">
                                <i class="ti ti-point-filled me-2 text-success opacity-50"></i>
                                <span class="fw-medium text-dark">{{ c.name }} <span class="text-muted">({{ c.code }})</span></span>
                              </div>
                            </td>
                            <td class="text-end pe-4 py-2 fw-bold text-dark small border-0">Rp {{ fmt(c.nominal) }}</td>
                          </tr>
                        </template>
                      </template>
                    </tbody>
                  </table>
                </div>
              </template>
              <div class="p-4 bg-success text-white">
                <div class="d-flex justify-content-between align-items-center">
                  <span class="fw-bold letter-spacing-1">TOTAL EKUITAS</span>
                  <h4 class="fw-bolder mb-0">Rp {{ fmt(data.ekuitas.total) }}</h4>
                </div>
              </div>
            </div>
          </div>

          <!-- Grand Total Row -->
          <div class="bg-dark text-white p-4">
            <div class="row align-items-center">
              <div class="col-md-6 text-center text-md-start mb-3 mb-md-0 border-end-md border-secondary">
                <div class="px-md-3">
                  <small class="text-white-50 d-block fw-bold letter-spacing-1 mb-1">TOTAL ASET</small>
                  <h3 class="fw-bolder text-white mb-0">Rp {{ fmt(data.aset.total) }}</h3>
                </div>
              </div>
              <div class="col-md-6 text-center text-md-end">
                <div class="px-md-3">
                  <small class="text-white-50 d-block fw-bold letter-spacing-1 mb-1">TOTAL LIABILITAS & EKUITAS</small>
                  <h3 class="fw-bolder text-white mb-0">Rp {{ fmt(data.total_liabilitas_ekuitas) }}</h3>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Ringkasan Laba Rugi -->
      <div v-if="data.ringkasan_laba_rugi" class="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden">
        <div class="card-body p-4 bg-white border-bottom border-light border-2 d-flex justify-content-between align-items-center">
          <div>
            <h4 class="mb-1 fw-bolder text-dark d-flex align-items-center">
              <i class="ti ti-report-analytics text-primary me-2 fs-3"></i>Ringkasan Laba Rugi
            </h4>
            <span class="text-muted fw-medium small">Periode hingga {{ fmtDate(data.tanggal) }}</span>
          </div>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover table-borderless mb-0 align-middle">
              <tbody>
                <tr>
                  <td colspan="2" class="p-0">
                    <div class="bg-success bg-opacity-10 px-4 py-3 fw-bolder text-success letter-spacing-1 border-bottom border-light">
                      PENDAPATAN
                    </div>
                  </td>
                </tr>
                <tr v-for="(p, i) in data.ringkasan_laba_rugi.pendapatan" :key="'p'+i" class="border-bottom border-light">
                  <td class="ps-5 py-3 fw-bold text-dark">
                    <i class="ti ti-point-filled text-success me-2 opacity-50"></i>{{ p.name }}
                  </td>
                  <td class="text-end pe-4 py-3 fw-bold text-dark">Rp {{ fmt(p.nominal) }}</td>
                </tr>
                <tr class="bg-light">
                  <td class="ps-5 py-3 fw-bolder text-dark">Total Pendapatan</td>
                  <td class="text-end pe-4 py-3 fw-bolder text-success fs-6">Rp {{ fmt(data.ringkasan_laba_rugi.total_pendapatan) }}</td>
                </tr>
                
                <tr>
                  <td colspan="2" class="p-0">
                    <div class="bg-danger bg-opacity-10 px-4 py-3 fw-bolder text-danger letter-spacing-1 border-bottom border-light border-top border-light">
                      BEBAN (PENGELUARAN)
                    </div>
                  </td>
                </tr>
                <tr v-for="(b, i) in data.ringkasan_laba_rugi.beban" :key="'b'+i" class="border-bottom border-light">
                  <td class="ps-5 py-3 fw-bold text-dark">
                    <i class="ti ti-point-filled text-danger me-2 opacity-50"></i>{{ b.name }}
                  </td>
                  <td class="text-end pe-4 py-3 fw-bold text-dark">Rp {{ fmt(b.nominal) }}</td>
                </tr>
                <tr class="bg-light">
                  <td class="ps-5 py-3 fw-bolder text-dark">Total Beban</td>
                  <td class="text-end pe-4 py-3 fw-bolder text-danger fs-6">Rp {{ fmt(data.ringkasan_laba_rugi.total_beban) }}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr :class="data.ringkasan_laba_rugi.laba_bersih >= 0 ? 'bg-success text-white' : 'bg-danger text-white'">
                  <td class="ps-4 py-4 fw-bolder fs-5 letter-spacing-1">LABA / RUGI BERSIH</td>
                  <td class="text-end pe-4 py-4 fw-bolder fs-4">Rp {{ fmt(data.ringkasan_laba_rugi.laba_bersih) }}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>
  </Parent>
</template>

<style scoped>
.letter-spacing-1 { letter-spacing: 1px; }
.cursor-pointer { cursor: pointer; transition: all 0.2s ease; }
.cursor-pointer:hover { background-color: rgba(0,0,0,0.03); }

/* Utility classes to support borders in responsive */
@media (min-width: 1200px) {
  .border-end-xl { border-right: var(--bs-border-width) var(--bs-border-style) var(--bs-border-color) !important; }
}
@media (min-width: 768px) {
  .border-end-md { border-right: var(--bs-border-width) var(--bs-border-style) var(--bs-border-color) !important; }
}

@media print {
  .btn, .form-control, .form-select, .breadcrumb, .card-body:first-child .row { display: none !important; }
  .card { box-shadow: none !important; border: 1px solid #dee2e6 !important; border-radius: 0 !important; }
  .bg-primary, .bg-danger, .bg-success, .bg-dark { background-color: transparent !important; color: #000 !important; }
  .text-white { color: #000 !important; }
  .badge { border: 1px solid #000; color: #000 !important; background: transparent !important; }
  .bg-opacity-10 { background-color: rgba(0,0,0,0.05) !important; }
  body { background-color: #fff; }
}
</style>
