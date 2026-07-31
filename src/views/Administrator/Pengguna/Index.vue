<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import DeleteButton from '../../../components/DeleteButton.vue';
import DataTable from '../../../components/DataTable.vue';
import BadgeGender from '../../../components/BadgeGender.vue';
import { ref } from 'vue';
import useAPI from '../../../composables/api';
import router from '../../../router';
import ModalUpdateAccount from './ModalUpdateAccount.vue';


const user = ref<any>({});
const { baseURL } = useAPI();
const { data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['user'], '/user');

const setUser = (item: any) => {
    user.value = {
        id: item.id.toString(),
        username: item.username,
        email: item.email,
        phone: item.phone,
        gender: item.gender,
        birth_date: item.birth_date,
        address: item.address,
        thumbnail: item.thumbnail,
        role: item.roles?.[0]?.name,
        outlet_id: item.outlet_id,
    }
}

const goToStore = (item: any) => {
    sessionStorage.setItem('user', JSON.stringify(item));
    router.push({
        name: 'Store User'
    });
}

const toCreate = () => {
    sessionStorage.removeItem('user');
    router.push({
        name: 'Store User'
    });
}


</script>

<template>
    <Parent>
        <BreadCrumb title="Data Pengguna" subtitle="Manajemen Data Pengguna">
            <div class="page-btn gap-2 d-flex">
                <button type="button" class="btn btn-primary" @click="toCreate()">
                    <i class="ti ti-circle-plus me-1"></i>
                    Tambah Data Pengguna
                </button>
            </div>
        </BreadCrumb>
        <ModalUpdateAccount :id="user?.id" :username="user?.username"></ModalUpdateAccount>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'name', label: 'Pengguna', sort: 'username' },
                { key: 'gender', label: 'Jenis Kelamin', sort: 'gender' },
                { key: 'birth_date', label: 'Tanggal Lahir', sort: 'birth_date' },
                { key: 'address', label: 'Alamat', sort: 'address' },
                { key: 'role', label: 'Role', sort: 'roles.name' },
                { key: 'action', label: 'Aksi', sort: '', className: 'text-center' }
            ]
                " :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>
                    <div class="d-flex gap-2 align-items-center">
                        <div class="flex-shrink-0" style="width: 50px; height: 50px; overflow: hidden;">
                            <img :src="baseURL + '/storage/' + item.thumbnail" alt="Foto" class="border p-2 rounded-3" v-if="item.thumbnail != null && item.thumbnail != ''" style="width: 50px; overflow: hidden;" />
                            <div class="rounded-3 bg-light border d-flex justify-content-center align-items-center" v-else style="width: 50px; height: 50px; overflow: hidden;">
                                <i class="ti ti-user fs-22 text-primary"></i>
                            </div>
                        </div>
                        <div class="flex-grow-1">
                            <p class="text-dark fs-14 fw-semibold mb-0" style="line-height: 17px;">
                                {{ item.username }}
                            </p>
                            <p class="text-muted fs-12 mb-0" style="line-height: 17px;">
                                <i class="ti ti-id fs-12"></i>
                                {{ item.email }}
                            </p>
                            <p class="text-muted fs-12" style="line-height: 1px;">
                                <i class="ti ti-building fs-12 me-1"></i>
                                {{ item.phone }}
                            </p>
                        </div>
                    </div>
                </td>
                <td>
                    <BadgeGender :gender="item.gender"/>
                </td>
                <td>{{ item.birth_date }}</td>
                <td>{{ item.address }}</td>
                <td>
                    <div class="d-flex flex-wrap gap-1">
                        <span
                            v-for="role in item.roles"
                            :key="role.id"
                            class="badge bg-soft-primary text-primary"
                        >
                            <i class="ti ti-shield-check me-1"></i>
                            {{ role.name }}
                        </span>
                        <span v-if="!item.roles?.length" class="text-muted">Belum ada role</span>
                    </div>
                </td>
                <td>
                    <div class="text-center gap-2 d-flex justify-content-center align-items-center">
                        <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                            data-bs-target="#account-modal" @click="setUser(item)">
                            <i class="ti ti-key fs-16 text-dark"></i>
                        </button>
                        <button type="button" class="btn btn-white p-2" @click="goToStore(item)">
                            <i class="ti ti-edit fs-16 text-dark"></i>
                        </button>
                        <DeleteButton :endpoint="`/user/${item.id}`" queryKey="user"></DeleteButton>
                    </div>
                </td>
            </tr>
        </DataTable>
    </Parent>
</template>
