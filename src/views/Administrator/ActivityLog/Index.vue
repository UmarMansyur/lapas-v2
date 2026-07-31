<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';

const endpoint = ref('/activity-logs');
const { data, refresh, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy, setFilter } = usePagination(['activity-logs'], endpoint.value);

const dateRange = ref<any>([]);
const filterDate = () => {
    if (dateRange.value === null || dateRange.value.length === 0) {
        refresh();
        return;
    }
    const startDate = dateRange.value[0].toLocaleDateString('en-CA');
    const endDate = dateRange.value[1].toLocaleDateString('en-CA');
    endpoint.value = `start_date=${startDate}&end_date=${endDate}`;
    setFilter(endpoint.value);
};

const getActionBadge = (action: string) => {
    if (action.includes('Tambah') || action.includes('Top Up')) return 'badge bg-success-light text-success';
    if (action.includes('Edit')) return 'badge bg-warning-light text-warning';
    if (action.includes('Hapus')) return 'badge bg-danger-light text-danger';
    return 'badge bg-info-light text-info';
};

const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
    }) + ' ' + d.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
    });
};
</script>

<template>
    <Parent>
        <BreadCrumb title="Activity Log" subtitle="Log Aktivitas Sistem">
        </BreadCrumb>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'created_at', label: 'Waktu', sort: 'created_at' },
                { key: 'user', label: 'User', sort: '' },
                { key: 'action', label: 'Aksi', sort: 'action' },
                { key: 'description', label: 'Deskripsi', sort: '' },
                { key: 'ip_address', label: 'IP Address', sort: '' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>
                    <small>{{ formatDate(item?.created_at) }}</small>
                </td>
                <td>
                    <strong>{{ item?.user?.username || '-' }}</strong>
                </td>
                <td>
                    <span :class="getActionBadge(item?.action)">{{ item?.action }}</span>
                </td>
                <td>
                    <span class="text-muted" :title="item?.description">
                        {{ item?.description }}
                    </span>
                </td>
                <td>
                    <code>{{ item?.ip_address || '-' }}</code>
                </td>
            </tr>
            <template #button>
                <div>
                    <VueDatePicker v-model="dateRange" range :enable-time-picker="false"
                        @update:model-value="filterDate" :auto-apply="true" placeholder="Pilih Rentang Tanggal" />
                </div>
            </template>
        </DataTable>
    </Parent>
</template>

<style scoped lang="css"></style>
