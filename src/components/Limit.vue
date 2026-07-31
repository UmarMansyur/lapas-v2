<template>
    <div class="d-flex table-dropdown my-xl-auto right-content align-items-center flex-wrap row-gap-3">
        <div class="dropdown me-2">
            <a href="javascript:void(0);" class="dropdown-toggle btn btn-white btn-md d-inline-flex align-items-center"
                data-bs-toggle="dropdown">
                {{ limit }} Data
            </a>
            <ul class="dropdown-menu  dropdown-menu-end p-3">
                <li v-for="(item, index) in limits" :key="index">
                    <a href="javascript:void(0);" class="dropdown-item rounded-1" :class="{ 'active text-primary': item === limit }"
                        @click="setLimit(item)">
                        {{ item }} Data
                    </a>
                </li>
            </ul>
        </div>

    </div>
</template>

<script setup lang="ts">
const { limit, setLimit } = defineProps<{
    limit: number;
    setLimit: (limit: number) => void;
}>();

const limits = [5, 10, 20, 30, 50, 100, 500];
</script>

<style scoped lang="css">

.btn-white > i {
    color: #000 !important;
}

.btn-white:hover {
    background-color: #f8f9fa !important;
    color: #000 !important;
    border-color: #e0e0e0 !important;
}

.dropdown .dropdown-toggle {
    background-color: #fff !important;
    color: #000 !important;
    border-color: #e0e0e0 !important;
}

.dropdown .dropdown-toggle:after {
  display: inline-block;
  margin-inline-start: 0.25rem;
  vertical-align: 0;
  content: "\f078";
  font-family: "Font Awesome 5 Free";
  border: 0;
  font-size: 0.6rem;
  font-weight: 600;
  color: #000 !important;
}


</style>