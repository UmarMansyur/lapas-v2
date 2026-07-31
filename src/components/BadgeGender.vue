<template>
    <span v-if="gender == 'male'" class="badge badge-soft-info border-0 shadow-none text-info">
        Laki-laki
    </span>
    <span v-if="gender == 'female'" class="badge badge-soft-danger border-0 shadow-none text-danger">
        Perempuan
    </span>
    <span v-if="gender == 'other'" class="badge badge-soft-secondary border-0 shadow-none text-secondary">
        Tidak Diketahui
    </span>
</template>

<script setup lang="ts">
const { gender } = defineProps({
    gender: {
        type: String,
        required: true,
        default: 'other'
    }
})
</script>