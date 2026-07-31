<template>
  <Parent>
    <BreadCrumb title="Daftar Top-Up Saldo Peserta Binaan" subtitle="Kelola Top-Up Saldo dengan Verifikasi Penanggung Jawab">
      <div class="page-btn gap-2 d-flex">
        <RouterLink to="/prisoner-topup/form" class="btn btn-primary" v-if="session.active_role?.name === 'Administrator keuangan' || session.active_role?.name === 'Administrator'">
          <i class="ti ti-circle-plus me-1"></i>Top-Up Baru
        </RouterLink>
        <button class="btn btn-success" @click="exportData" v-if="data.length > 0">
          <i class="ti ti-file-spreadsheet me-1"></i>Export Excel
        </button>
      </div>
    </BreadCrumb>

    <!-- Tabs Navigation -->
    <div class="card mb-3">
      <div class="card-body pb-0">
        <ul class="nav nav-tabs border-bottom" role="tablist">
          <li class="nav-item" role="presentation">
            <button 
              class="nav-link" 
              :class="{ active: activeTab === 'active' }"
              @click="activeTab = 'active'; refresh()"
              type="button"
            >
              <i class="ti ti-alert-circle me-1"></i>
              Top-Up Aktif ({{ pendingCount }})
            </button>
          </li>
          <li class="nav-item" role="presentation">
            <button 
              class="nav-link" 
              :class="{ active: activeTab === 'history' }"
              @click="activeTab = 'history'; refreshHistory()"
              type="button"
            >
              <i class="ti ti-history me-1"></i>
              History ({{ historyCount }})
            </button>
          </li>
        </ul>
      </div>
    </div>

    <!-- Filter Section -->
    <div class="card mb-3">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-3">
            <label class="form-label">Pencarian</label>
            <input 
              type="text" 
              class="form-control" 
              placeholder="Cari nama, registrasi..." 
              v-model="search"
              @input="performSearch"
            >
          </div>
          <div class="col-md-3">
            <label class="form-label">Status</label>
            <select class="form-select" v-model="selectedStatus" @change="refresh">
              <option value="">Semua Status</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div class="col-md-6">
            <label class="form-label">Tanggal</label>
            <div class="input-group">
              <input 
                type="date" 
                class="form-control" 
                v-model="startDate"
                @change="filterByDate"
              >
              <span class="input-group-text">s/d</span>
              <input 
                type="date" 
                class="form-control" 
                v-model="endDate"
                @change="filterByDate"
              >
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Data Table -->
    <div class="card">
      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead class="table-light">
            <tr>
              <th>Tanggal</th>
              <th>Peserta Binaan</th>
              <th>Nominal</th>
              <th>Di-input oleh</th>
              <th>Penanggung Jawab</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <!-- Tab Active - Top Up Aktif (Pending) -->
          <tbody v-if="activeTab === 'active'">
            <tr v-if="!isLoading && data.length > 0" v-for="item in data" :key="item.id">
              <td>
                <small>{{ formatDate(item.created_at) }}</small>
              </td>
              <td>
                <div class="d-flex gap-2 align-items-center">
                  <div class="flex-shrink-0" style="width: 40px; height: 40px; overflow: hidden;">
                    <img 
                      v-if="item.prisoner?.photo" 
                      :src="baseURL + '/storage/' + item.prisoner.photo" 
                      alt="Foto" 
                      class="rounded-3 border"
                      style="width: 40px; height: 40px; object-fit: cover;"
                    >
                    <div v-else class="bg-light border rounded d-flex justify-content-center align-items-center" style="width: 40px; height: 40px;">
                      <i class="ti ti-user fs-16"></i>
                    </div>
                  </div>
                  <div>
                    <p class="mb-0 fw-bold">{{ item.prisoner?.name }}</p>
                    <small class="text-muted">{{ item.prisoner?.registration_number }}</small>
                  </div>
                </div>
              </td>
              <td>
                <strong>{{ formatRupiah(item.nominal) }}</strong>
              </td>
              <td>
                <small>{{ item.created_by?.name || item.created_by?.username }}</small>
              </td>
              <td>
                <small v-if="item.verified_by">
                  <span class="badge bg-info">{{ item.verified_by?.nama }}</span>
                  <br>
                  <small class="text-muted">{{ formatDate(item.verified_at) }}</small>
                </small>
                <span v-else class="badge bg-warning">Belum Diverifikasi</span>
              </td>
              <td>
                <span :class="getStatusBadge(item.status)">
                  {{ item.status }}
                </span>
              </td>
              <td>
                <div class="d-flex gap-1">
                  <button 
                    class="btn btn-sm btn-info" 
                    @click="showDetail(item)"
                    data-bs-toggle="modal"
                    data-bs-target="#detailModal"
                    title="Lihat Detail"
                  >
                    <i class="ti ti-eye"></i>
                  </button>
                  <!-- Delete button - only for pending items -->
                  <button 
                    v-if="item.status === 'pending' && canDelete"
                    class="btn btn-sm btn-danger" 
                    @click="confirmDelete(item)"
                    title="Hapus Top-Up"
                  >
                    <i class="ti ti-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
            <tr v-else-if="isLoading">
              <td colspan="7" class="text-center py-5">
                <div class="spinner-border spinner-border-sm" role="status">
                  <span class="visually-hidden">Loading...</span>
                </div>
              </td>
            </tr>
            <tr v-else>
              <td colspan="7" class="text-center py-5 text-muted">
                <i class="ti ti-inbox fs-28 mb-2 d-block"></i>
                Tidak ada top-up yang pending
              </td>
            </tr>
          </tbody>

          <!-- Tab History - Riwayat Top-Up -->
          <tbody v-if="activeTab === 'history'">
            <tr v-if="!isLoadingHistory && historyData.length > 0" v-for="item in historyData" :key="item.id">
              <td>
                <small>{{ formatDate(item.created_at) }}</small>
              </td>
              <td>
                <div class="d-flex gap-2 align-items-center">
                  <div class="flex-shrink-0" style="width: 40px; height: 40px; overflow: hidden;">
                    <img 
                      v-if="item.prisoner?.photo" 
                      :src="baseURL + '/storage/' + item.prisoner.photo" 
                      alt="Foto" 
                      class="rounded-3 border"
                      style="width: 40px; height: 40px; object-fit: cover;"
                    >
                    <div v-else class="bg-light border rounded d-flex justify-content-center align-items-center" style="width: 40px; height: 40px;">
                      <i class="ti ti-user fs-16"></i>
                    </div>
                  </div>
                  <div>
                    <p class="mb-0 fw-bold">{{ item.prisoner?.name }}</p>
                    <small class="text-muted">{{ item.prisoner?.registration_number }}</small>
                  </div>
                </div>
              </td>
              <td>
                <strong>{{ formatRupiah(item.nominal) }}</strong>
              </td>
              <td>
                <small>{{ item.created_by?.name || item.created_by?.username }}</small>
              </td>
              <td>
                <small v-if="item.verified_by">
                  <span class="badge bg-success">{{ item.verified_by?.nama }}</span>
                  <br>
                  <small class="text-muted">{{ formatDate(item.verified_at) }}</small>
                </small>
                <span v-else class="badge bg-secondary">-</span>
              </td>
              <td>
                <span :class="getStatusBadge(item.status)">
                  {{ item.status }}
                </span>
              </td>
              <td>
                <button 
                  class="btn btn-sm btn-info" 
                  @click="showDetail(item)"
                  data-bs-toggle="modal"
                  data-bs-target="#detailModal"
                >
                  <i class="ti ti-eye"></i>
                </button>
              </td>
            </tr>
            <tr v-else-if="isLoadingHistory">
              <td colspan="7" class="text-center py-5">
                <div class="spinner-border spinner-border-sm" role="status">
                  <span class="visually-hidden">Loading...</span>
                </div>
              </td>
            </tr>
            <tr v-else>
              <td colspan="7" class="text-center py-5 text-muted">
                <i class="ti ti-inbox fs-28 mb-2 d-block"></i>
                Tidak ada history top-up
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- ========== PREMIUM PAGINATION - Active Tab ========== -->
      <div v-if="activeTab === 'active' && totalPage > 0" class="card-footer border-top-0">
        <div class="pagination-wrapper">
          <div class="pagination-info">
            <div class="pagination-info-badge">
              <i class="ti ti-database me-1"></i>
              <span>{{ totalData }} data</span>
            </div>
            <span class="pagination-info-text">
              Menampilkan <strong>{{ startData }}</strong> - <strong>{{ endData }}</strong>
            </span>
          </div>
          
          <nav class="pagination-nav" v-if="totalPage > 1">
            <ul class="premium-pagination">
              <!-- First -->
              <li class="pp-item" :class="{ disabled: page === 1 }">
                <button class="pp-link pp-nav" @click="setPage(1)" :disabled="page === 1" title="Halaman Pertama">
                  <i class="ti ti-chevrons-left"></i>
                </button>
              </li>
              <!-- Prev -->
              <li class="pp-item" :class="{ disabled: page === 1 }">
                <button class="pp-link pp-nav" @click="prevPage" :disabled="page === 1" title="Sebelumnya">
                  <i class="ti ti-chevron-left"></i>
                </button>
              </li>
              
              <!-- Page Numbers with Ellipsis -->
              <template v-for="p in visiblePages" :key="p">
                <li v-if="p === '...'" class="pp-item pp-ellipsis">
                  <span class="pp-link">···</span>
                </li>
                <li v-else class="pp-item" :class="{ active: p === page }">
                  <button class="pp-link" @click="setPage(p as number)">{{ p }}</button>
                </li>
              </template>
              
              <!-- Next -->
              <li class="pp-item" :class="{ disabled: page === totalPage }">
                <button class="pp-link pp-nav" @click="nextPage" :disabled="page === totalPage" title="Selanjutnya">
                  <i class="ti ti-chevron-right"></i>
                </button>
              </li>
              <!-- Last -->
              <li class="pp-item" :class="{ disabled: page === totalPage }">
                <button class="pp-link pp-nav" @click="setPage(totalPage)" :disabled="page === totalPage" title="Halaman Terakhir">
                  <i class="ti ti-chevrons-right"></i>
                </button>
              </li>
            </ul>
          </nav>

          <div class="pagination-perpage">
            <label class="perpage-label">Per halaman:</label>
            <select class="perpage-select" v-model="perPage" @change="changePerPage">
              <option :value="5">5</option>
              <option :value="10">10</option>
              <option :value="25">25</option>
              <option :value="50">50</option>
            </select>
          </div>
        </div>
      </div>

      <!-- ========== PREMIUM PAGINATION - History Tab ========== -->
      <div v-if="activeTab === 'history' && totalPageHistory > 0" class="card-footer border-top-0">
        <div class="pagination-wrapper">
          <div class="pagination-info">
            <div class="pagination-info-badge">
              <i class="ti ti-database me-1"></i>
              <span>{{ totalDataHistory }} data</span>
            </div>
            <span class="pagination-info-text">
              Menampilkan <strong>{{ startDataHistory }}</strong> - <strong>{{ endDataHistory }}</strong>
            </span>
          </div>
          
          <nav class="pagination-nav" v-if="totalPageHistory > 1">
            <ul class="premium-pagination">
              <!-- First -->
              <li class="pp-item" :class="{ disabled: pageHistory === 1 }">
                <button class="pp-link pp-nav" @click="setPageHistory(1)" :disabled="pageHistory === 1" title="Halaman Pertama">
                  <i class="ti ti-chevrons-left"></i>
                </button>
              </li>
              <!-- Prev -->
              <li class="pp-item" :class="{ disabled: pageHistory === 1 }">
                <button class="pp-link pp-nav" @click="prevPageHistory" :disabled="pageHistory === 1" title="Sebelumnya">
                  <i class="ti ti-chevron-left"></i>
                </button>
              </li>
              
              <!-- Page Numbers with Ellipsis -->
              <template v-for="p in visiblePagesHistory" :key="p">
                <li v-if="p === '...'" class="pp-item pp-ellipsis">
                  <span class="pp-link">···</span>
                </li>
                <li v-else class="pp-item" :class="{ active: p === pageHistory }">
                  <button class="pp-link" @click="setPageHistory(p as number)">{{ p }}</button>
                </li>
              </template>
              
              <!-- Next -->
              <li class="pp-item" :class="{ disabled: pageHistory === totalPageHistory }">
                <button class="pp-link pp-nav" @click="nextPageHistory" :disabled="pageHistory === totalPageHistory" title="Selanjutnya">
                  <i class="ti ti-chevron-right"></i>
                </button>
              </li>
              <!-- Last -->
              <li class="pp-item" :class="{ disabled: pageHistory === totalPageHistory }">
                <button class="pp-link pp-nav" @click="setPageHistory(totalPageHistory)" :disabled="pageHistory === totalPageHistory" title="Halaman Terakhir">
                  <i class="ti ti-chevrons-right"></i>
                </button>
              </li>
            </ul>
          </nav>

          <div class="pagination-perpage">
            <label class="perpage-label">Per halaman:</label>
            <select class="perpage-select" v-model="perPageHistory" @change="changePerPageHistory">
              <option :value="5">5</option>
              <option :value="10">10</option>
              <option :value="25">25</option>
              <option :value="50">50</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- Detail Modal -->
    <div class="modal fade" id="detailModal" tabindex="-1">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Detail Top-Up</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div v-if="detailData" class="row">
              <!-- Prisoner Info -->
              <div class="col-md-6">
                <h6 class="mb-3">Informasi Peserta Binaan</h6>
                <div class="mb-3">
                  <label class="form-label small mb-1">Nama</label>
                  <p class="fw-bold">{{ detailData.prisoner?.name }}</p>
                </div>
                <div class="mb-3">
                  <label class="form-label small mb-1">No. Registrasi</label>
                  <p>{{ detailData.prisoner?.registration_number }}</p>
                </div>
                <div class="mb-3">
                  <label class="form-label small mb-1">NIK</label>
                  <p>{{ detailData.prisoner?.nik }}</p>
                </div>
                <div class="mb-3">
                  <label class="form-label small mb-1">Blok / Ruang</label>
                  <p>{{ detailData.prisoner?.block?.name }} / {{ detailData.prisoner?.room_number }}</p>
                </div>
              </div>

              <!-- Top-Up Info -->
              <div class="col-md-6">
                <h6 class="mb-3">Informasi Top-Up</h6>
                <div class="mb-3">
                  <label class="form-label small mb-1">Nominal</label>
                  <p class="fw-bold fs-5 text-success">{{ formatRupiah(detailData.nominal) }}</p>
                </div>
                <div class="mb-3">
                  <label class="form-label small mb-1">Status</label>
                  <p><span :class="getStatusBadge(detailData.status)">{{ detailData.status }}</span></p>
                </div>
                <div class="mb-3">
                  <label class="form-label small mb-1">Dibuat Oleh</label>
                  <p>{{ detailData.created_by?.name || detailData.created_by?.username }}</p>
                </div>
                <div class="mb-3">
                  <label class="form-label small mb-1">Tanggal Dibuat</label>
                  <p>{{ formatDate(detailData.created_at) }}</p>
                </div>
              </div>

              <!-- Verification Info -->
              <div class="col-12 mt-3">
                <h6 class="mb-3">Informasi Verifikasi</h6>
                <div v-if="detailData.verified_by" class="alert alert-success">
                  <div class="mb-2">
                    <label class="form-label small mb-1">Diverifikasi Oleh</label>
                    <p class="fw-bold">{{ detailData.verified_by?.nama }}</p>
                  </div>
                  <div>
                    <label class="form-label small mb-1">Tanggal Verifikasi</label>
                    <p>{{ formatDate(detailData.verified_at) }}</p>
                  </div>
                </div>
                <div v-else class="alert alert-warning">
                  <i class="ti ti-alert-circle me-2"></i>
                  Menunggu verifikasi penanggung jawab
                </div>
              </div>

              <!-- Description -->
              <div class="col-12" v-if="detailData.description">
                <h6 class="mb-2">Keterangan</h6>
                <p class="text-muted">{{ detailData.description }}</p>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Tutup</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div class="modal fade" id="deleteModal" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow">
          <div class="modal-body text-center py-4">
            <div class="delete-icon-wrapper mb-3">
              <div class="delete-icon-circle">
                <i class="ti ti-trash fs-1 text-danger"></i>
              </div>
            </div>
            <h5 class="fw-bold mb-2">Hapus Data Top-Up?</h5>
            <p class="text-muted mb-1">Anda akan menghapus top-up untuk:</p>
            <div v-if="deleteTarget" class="mb-3">
              <p class="fw-bold text-dark mb-0">{{ deleteTarget.prisoner?.name }}</p>
              <small class="text-muted">{{ deleteTarget.prisoner?.registration_number }}</small>
              <p class="fw-bold text-primary mt-1 mb-0">{{ formatRupiah(deleteTarget.nominal) }}</p>
            </div>
            <div class="alert alert-warning py-2 mb-3" style="font-size: 0.85rem;">
              <i class="ti ti-alert-triangle me-1"></i>
              Data yang sudah dihapus tidak dapat dikembalikan!
            </div>
            <div class="d-flex gap-2 justify-content-center">
              <button type="button" class="btn btn-light px-4" data-bs-dismiss="modal" :disabled="isDeleting">
                <i class="ti ti-x me-1"></i>Batal
              </button>
              <button 
                type="button" 
                class="btn btn-danger px-4" 
                @click="executeDelete"
                :disabled="isDeleting"
              >
                <span v-if="isDeleting">
                  <span class="spinner-border spinner-border-sm me-1" role="status"></span>
                  Menghapus...
                </span>
                <span v-else>
                  <i class="ti ti-trash me-1"></i>Ya, Hapus
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Parent>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import useAPI from '../../../composables/api';
import usePagination from '../../../composables/pagination';
import { sessionStore } from '../../../stores/session';
import toast from '../../../helpers/notify';

declare const bootstrap: any;

const { baseURL, deleteResource } = useAPI();
const session = sessionStore();

// Pagination
const endpoint = ref('/prisoner-topup');
const activeTab = ref<'active' | 'history'>('active');
const {
  data,
  refresh,
  setSearch,
  search,
  setPage,
  page,
  totalPage,
  nextPage,
  prevPage,
  startData,
  endData,
  totalData,
  isLoading,
  setFilter,
  setLimit
} = usePagination(['prisoner-topup'], endpoint.value);

// History pagination (separate)
const historyEndpoint = ref('/prisoner-topup/history');
const {
  data: historyData,
  refresh: refreshHistoryData,
  setPage: setPageHistory,
  page: pageHistory,
  totalPage: totalPageHistory,
  nextPage: nextPageHistory,
  prevPage: prevPageHistory,
  startData: startDataHistory,
  endData: endDataHistory,
  totalData: totalDataHistory,
  isLoading: isLoadingHistory,
  setFilter: setFilterHistory,
  setLimit: setLimitHistory
} = usePagination(['prisoner-topup-history'], historyEndpoint.value);

// Filters
const selectedStatus = ref('');
const startDate = ref('');
const endDate = ref('');
const detailData = ref<any>(null);

// Delete state
const deleteTarget = ref<any>(null);
const isDeleting = ref(false);

// Per page
const perPage = ref(10);
const perPageHistory = ref(10);

// Check if current user can delete
const canDelete = computed(() => {
  const role = session.active_role?.name;
  return role === 'Administrator' || role === 'Administrator keuangan' || role === 'Administrator Keuangan';
});

const pendingCount = computed(() => {
  if (activeTab.value === 'active') return totalData.value;
  return 0;
});

const historyCount = computed(() => {
  if (activeTab.value === 'history') return totalDataHistory.value;
  return 0;
});

// Smart visible pages with ellipsis
const visiblePages = computed(() => {
  return computeVisiblePages(page.value, totalPage.value);
});

const visiblePagesHistory = computed(() => {
  return computeVisiblePages(pageHistory.value, totalPageHistory.value);
});

function computeVisiblePages(current: number, total: number): (number | string)[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  
  const pages: (number | string)[] = [];
  
  // Always show first page
  pages.push(1);
  
  if (current <= 3) {
    // Near the beginning
    pages.push(2, 3, 4);
    pages.push('...');
    pages.push(total);
  } else if (current >= total - 2) {
    // Near the end
    pages.push('...');
    pages.push(total - 3, total - 2, total - 1, total);
  } else {
    // Middle
    pages.push('...');
    pages.push(current - 1, current, current + 1);
    pages.push('...');
    pages.push(total);
  }
  
  return pages;
}

// Format Rupiah
const formatRupiah = (value: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value);
};

// Format Date
const formatDate = (dateString: string): string => {
  if (!dateString) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(dateString));
};

// Get Status Badge
const getStatusBadge = (status: string): string => {
  switch (status) {
    case 'pending':
      return 'badge bg-warning text-dark';
    case 'verified':
      return 'badge bg-info';
    case 'completed':
      return 'badge bg-success';
    default:
      return 'badge bg-secondary';
  }
};

// Perform search
const performSearch = () => {
  setSearch(search.value);
};

// Filter by date
const filterByDate = () => {
  let filterRequest = '';
  if (startDate.value && endDate.value) {
    filterRequest = `start_date=${startDate.value}&end_date=${endDate.value}`;
  }
  if (selectedStatus.value) {
    filterRequest += (filterRequest ? '&' : '') + `status=${selectedStatus.value}`;
  }
  if (activeTab.value === 'active') {
    setFilter(filterRequest);
  } else {
    setFilterHistory(filterRequest);
  }
};

// Refresh history
const refreshHistory = () => {
  refreshHistoryData();
};

// Show detail
const showDetail = (item: any) => {
  detailData.value = item;
};

// Delete functions
const confirmDelete = (item: any) => {
  deleteTarget.value = item;
  const modal = new bootstrap.Modal(document.getElementById('deleteModal'));
  modal.show();
};

const executeDelete = async () => {
  if (!deleteTarget.value) return;
  
  isDeleting.value = true;
  try {
    const response = await deleteResource(`/prisoner-topup/${deleteTarget.value.id}`, true);
    if (response?.status) {
      toast.success('Top-Up berhasil dihapus');
      // Close modal
      const modalEl = document.getElementById('deleteModal');
      const modal = bootstrap.Modal.getInstance(modalEl);
      modal?.hide();
      // Refresh data
      refresh();
    }
  } catch (error: any) {
    toast.error(error.message || 'Gagal menghapus data');
  } finally {
    isDeleting.value = false;
    deleteTarget.value = null;
  }
};

// Per page change
const changePerPage = () => {
  setLimit(perPage.value);
};

const changePerPageHistory = () => {
  setLimitHistory(perPageHistory.value);
};

// Export data
const exportData = () => {
  let url = `${baseURL}/api/prisoner-topup/export`;
  if (startDate.value && endDate.value) {
    url += `?start_date=${startDate.value}&end_date=${endDate.value}`;
  }
  window.open(url, '_blank');
};

onMounted(() => {
  refresh();
});
</script>

<style scoped>
/* ========================================
   PREMIUM PAGINATION STYLES
   ======================================== */

.pagination-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  padding: 0.75rem 0;
}

.pagination-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.pagination-info-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  padding: 0.3rem 0.75rem;
  border-radius: 50px;
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
}

.pagination-info-text {
  font-size: 0.82rem;
  color: #6c757d;
}

.pagination-info-text strong {
  color: #344767;
}

/* Pagination Nav */
.pagination-nav {
  display: flex;
  align-items: center;
}

.premium-pagination {
  list-style: none;
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 0;
  padding: 0;
  background: #f8f9fa;
  border-radius: 12px;
  padding: 4px;
}

.pp-item {
  position: relative;
}

.pp-link {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  height: 36px;
  padding: 0 0.5rem;
  border: none;
  background: transparent;
  color: #495057;
  font-size: 0.85rem;
  font-weight: 500;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  text-decoration: none;
  position: relative;
  overflow: hidden;
}

.pp-link::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  opacity: 0;
  transition: opacity 0.25s ease;
  border-radius: 8px;
}

.pp-link:hover:not(:disabled) {
  color: #fff;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.pp-link:hover:not(:disabled)::before {
  opacity: 1;
}

.pp-link:hover:not(:disabled) i,
.pp-link:hover:not(:disabled) span {
  position: relative;
  z-index: 1;
}

.pp-link > * {
  position: relative;
  z-index: 1;
}

.pp-item.active .pp-link {
  color: #fff;
  font-weight: 700;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
  transform: translateY(-1px);
}

.pp-item.active .pp-link::before {
  opacity: 1;
}

.pp-item.disabled .pp-link {
  color: #ccc;
  cursor: not-allowed;
  pointer-events: none;
}

.pp-nav {
  font-size: 1rem;
  min-width: 32px;
  height: 32px;
}

.pp-ellipsis .pp-link {
  cursor: default;
  color: #adb5bd;
  min-width: 28px;
  font-weight: 700;
  letter-spacing: 2px;
}

.pp-ellipsis .pp-link::before {
  display: none;
}

/* Per Page Selector */
.pagination-perpage {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.perpage-label {
  font-size: 0.82rem;
  color: #6c757d;
  white-space: nowrap;
}

.perpage-select {
  width: auto;
  padding: 0.35rem 2rem 0.35rem 0.75rem;
  font-size: 0.82rem;
  border: 1.5px solid #e0e5ec;
  border-radius: 8px;
  background-color: #f8f9fa;
  color: #344767;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  appearance: auto;
}

.perpage-select:hover {
  border-color: #667eea;
  background-color: #fff;
}

.perpage-select:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.15);
  background-color: #fff;
}

/* Delete Icon Styling */
.delete-icon-wrapper {
  display: flex;
  justify-content: center;
}

.delete-icon-circle {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: linear-gradient(135deg, #fff5f5 0%, #fed7d7 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #feb2b2;
  animation: pulse-delete 2s infinite;
}

@keyframes pulse-delete {
  0% {
    box-shadow: 0 0 0 0 rgba(245, 101, 101, 0.3);
  }
  70% {
    box-shadow: 0 0 0 12px rgba(245, 101, 101, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(245, 101, 101, 0);
  }
}

/* Responsive */
@media (max-width: 768px) {
  .pagination-wrapper {
    flex-direction: column;
    text-align: center;
  }
  
  .premium-pagination {
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .pagination-info {
    flex-direction: column;
    gap: 0.25rem;
  }
}
</style>
