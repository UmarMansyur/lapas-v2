<template>
    <div class="search-set">
        <div class="search-input">
            <span class="btn-searchset">
                <i class="ti ti-search fs-14 feather-search"></i>
            </span>
            <div id="DataTables_Table_0_filter" class="dataTables_filter">
                <label>
                    <input type="search" class="form-control form-control-sm" placeholder="Masukkan Kata Kunci"
                        aria-controls="DataTables_Table_0" v-model="search" @input="setSearch(search)">
                </label>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
const { setSearch, search: s } = defineProps({
    setSearch: {
        type: Function,
        required: true
    },
    search: {
        type: String,
        default: ''
    }
});
const search = ref(s);
</script>