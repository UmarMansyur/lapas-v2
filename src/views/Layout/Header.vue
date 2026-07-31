<template>
    <div class="header">
        <div class="main-header">
            <!-- Logo -->
            <div class="header-left active">
                <RouterLink to="/dashboard" class="logo logo-normal">
                    <img src="/assets/img/logo-app.png" alt="Img" />
                </RouterLink>
                <RouterLink to="/dashboard" class="logo logo-white">
                    <img src="/assets/img/logo-app.png" alt="Img" />
                </RouterLink>
                <RouterLink to="/dashboard" class="logo-small">
                    <img src="/assets/img/logo-app.png" alt="Img" />
                </RouterLink>
            </div> 
            <!-- /Logo -->

            <a id="mobile_btn" class="mobile_btn" href="#sidebar">
                <span class="bar-icon">
                    <span></span>
                    <span></span>
                    <span></span>
                </span>
            </a>

            <!-- Header Menu -->
            <ul class="nav user-menu">
                <li class="nav-item nav-searchinputs" v-if="session.outlet && session.outlet?.length > 0">
                    <select class="form-select" aria-label="Default select example">
                        <option v-for="item in session.outlet" :key="item.id">{{ item.name }}</option>
                    </select>
                </li>
                <li v-else class="nav-item nav-searchinputs">
                   

                </li>

                <li class="nav-item dropdown has-arrow main-drop profile-nav">
                    <a href="javascript:void(0);" class="nav-link userset" data-bs-toggle="dropdown">
                        <div class="user-info p-0 d-flex gap-2">
                            <span class="user-letter">
                                <img src="/assets/img/profiles/avator1.jpg" alt="Img" class="img-fluid" />
                            </span>
                            <span>{{ session.user?.username }}</span>
                        </div>
                    </a>
                    <div class="dropdown-menu menu-drop-user">
                        <div class="profileset d-flex align-items-center">
                            <span class="user-img me-2">
                                <img src="/assets/img/profiles/avator1.jpg" alt="Img" />
                            </span>
                            <div>
                                <h6 class="fw-medium">
                                    {{ session.user?.username }}
                                </h6>
                                <p>
                                    {{ session.active_role?.name }}
                                </p>
                            </div>
                        </div>
                        <hr class="my-2" />
                        <p class="text-muted text-uppercase fw-bold mb-1 mx-3" style="font-size: .7rem; letter-spacing: .06em;">Gunakan aplikasi sebagai</p>
                        <button
                            type="button"
                            class="dropdown-item d-flex align-items-center gap-2 mx-1 rounded"
                            v-for="item in session.role"
                            :key="item.id"
                            :class="{ 'text-primary bg-primary bg-opacity-10 fw-semibold': item.id === session.active_role?.id }"
                            :disabled="switchingRoleId !== null"
                            :aria-pressed="item.id === session.active_role?.id"
                            @click="switchRole(item)"
                        >
                            <span class="d-inline-flex align-items-center justify-content-center" style="width: 1.4rem;">
                                <i class="ti ti-shield-check" v-if="item.id === session.active_role?.id"></i>
                                <i class="ti ti-shield" v-else></i>
                            </span>
                            <span class="flex-grow-1">{{ item.name }}</span>
                            <span
                                v-if="switchingRoleId === item.id"
                                class="spinner-border spinner-border-sm"
                                aria-hidden="true"
                            ></span>
                            <small v-else-if="item.id === session.active_role?.id">Aktif</small>
                        </button>
                        <hr class="my-2" />
                        <a class="dropdown-item logout pb-0" href="javascript:void(0)" @click="tryLogout"><i
                                class="ti ti-logout me-2"></i>Logout</a>
                    </div>
                </li>

                <li class="nav-item dropdown has-arrow main-drop" v-if="session.role && session.role.length > 1">
                    <a href="javascript:void(0);" class="nav-link d-flex align-items-center gap-2 px-3 py-2 border rounded" data-bs-toggle="dropdown" style="border-color: #e5e7eb; background: #fff;">
                        <span class="d-flex align-items-center justify-content-center rounded-2 text-white" style="width: 32px; height: 32px; background: linear-gradient(135deg, #f59e0b, #d97706); font-size: .95rem;">
                            <i class="ti ti-shield-check"></i>
                        </span>
                        <span class="d-flex flex-column" style="line-height: 1.2;">
                            <small class="text-muted fw-bold text-uppercase" style="font-size: .6rem; letter-spacing: .08em;">Role</small>
                            <span class="fw-semibold text-dark text-truncate" style="font-size: .82rem; max-width: 110px;">{{ session.active_role?.name }}</span>
                        </span>
                        <i class="ti ti-chevron-down text-muted" style="font-size: .75rem;"></i>
                    </a>
                    <div class="dropdown-menu dropdown-menu-end p-2 shadow-sm" style="min-width: 240px; border-radius: 14px;">
                        <div class="d-flex align-items-center gap-2 px-3 py-2 text-muted fw-bold text-uppercase" style="font-size: .68rem; letter-spacing: .1em;">
                            <i class="ti ti-switch-horizontal" style="font-size: .9rem;"></i>
                            <span>Switch Role</span>
                        </div>
                        <div class="d-flex flex-column gap-1">
                            <button
                                type="button"
                                class="dropdown-item d-flex align-items-center gap-2 rounded-2 py-2 px-3"
                                v-for="item in session.role"
                                :key="item.id"
                                :class="{ 'text-warning fw-semibold': item.id === session.active_role?.id }"
                                :disabled="switchingRoleId !== null"
                                @click="switchRole(item)"
                            >
                                <span class="d-flex align-items-center justify-content-center rounded-2" :class="item.id === session.active_role?.id ? 'text-white' : 'bg-light'" style="width: 30px; height: 30px; font-size: .95rem;" :style="item.id === session.active_role?.id ? 'background: linear-gradient(135deg, #f59e0b, #d97706)' : ''">
                                    <i class="ti ti-shield-check" v-if="item.id === session.active_role?.id"></i>
                                    <i class="ti ti-shield" v-else></i>
                                </span>
                                <span class="flex-grow-1 text-start">{{ item.name }}</span>
                                <span v-if="switchingRoleId === item.id" class="spinner-border spinner-border-sm" aria-hidden="true"></span>
                                <span v-else-if="item.id === session.active_role?.id" class="d-flex align-items-center justify-content-center rounded-circle text-white" style="width: 22px; height: 22px; background: #10b981; font-size: .7rem;">
                                    <i class="ti ti-check"></i>
                                </span>
                            </button>
                        </div>
                    </div>
                </li>
                <li class="nav-item nav-item-box">
                    <a href="javascript:void(0)" class="bg-white" @click="tryLogout"><i class="ti ti-power" style="font-size: 19px !important;"></i></a>
                </li>
            </ul>
            <!-- /Header Menu -->

            <!-- Mobile Menu -->
            <div class="dropdown mobile-user-menu">
                <a href="javascript:void(0);" class="nav-link dropdown-toggle" data-bs-toggle="dropdown"
                    aria-expanded="false"><i class="fa fa-ellipsis-v"></i></a>
                <div class="dropdown-menu dropdown-menu-right">
                    <h6 class="dropdown-header">Role aktif: {{ session.active_role?.name }}</h6>
                    <button
                        type="button"
                        class="dropdown-item"
                        v-for="item in session.role"
                        :key="`mobile-role-${item.id}`"
                        :class="{ active: item.id === session.active_role?.id }"
                        :disabled="switchingRoleId !== null"
                        @click="switchRole(item)"
                    >
                        <i class="ti ti-shield-check me-2" v-if="item.id === session.active_role?.id"></i>
                        <i class="ti ti-shield me-2" v-else></i>
                        {{ item.name }}
                    </button>
                    <div class="dropdown-divider"></div>
                    <a class="dropdown-item" href="javascript:void(0)" @click="tryLogout">Logout</a>
                </div>
            </div>
            <!-- /Mobile Menu -->
        </div>
    </div>
</template>

<script setup lang="ts">
import useAPI from '../../composables/api';
import router from '../../router';
import { sessionStore } from '../../stores/session';
import type { Role } from '../../types/type';
import { isOutletRole } from '../../helpers/roleAccess';
import toast from '../../helpers/notify';
import { ref } from 'vue';

const session = sessionStore();
const switchingRoleId = ref<number | null>(null);
const { deleteResource, putResource } = useAPI();

const switchRole = async (role: Role) => {
    if (role.id === session.active_role?.id || switchingRoleId.value !== null) {
        return;
    }

    switchingRoleId.value = role.id;

    try {
        const response = await putResource('/auth/active-role', {
            role_id: role.id,
        }, true);

        if (!response?.data) {
            return;
        }

        session.setActiveRole(response.data);
        toast.success(response.message || `Role aktif diubah menjadi ${role.name}`);

        await router.replace({
            name: isOutletRole(response.data.name)
                ? 'Outlet Dashboard'
                : 'Dashboard Administrator',
        });
    } finally {
        switchingRoleId.value = null;
    }
};

const tryLogout = async () => {
    const response = await deleteResource('/auth/logout', true);
    if(response?.message) {
        session.$reset();
        localStorage.clear();
        router.push({
            name: 'Login'
        });
    }
}
</script>
