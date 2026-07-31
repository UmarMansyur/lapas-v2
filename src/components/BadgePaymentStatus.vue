<template>
    <span class="badge badge-success" v-if="status == 'success'">
        <i class="ti ti-check"></i> <span>Lunas</span>
    </span>
    <span class="badge badge-danger" v-else-if="status == 'failed'">
        <i class="ti ti-x"></i> <span>Dibatalkan</span>
    </span>
    <span class="badge badge-warning" v-else-if="status == 'pending'">
        <i class="ti ti-clock"></i> <span>Proses</span>
    </span>
</template>

<script setup lang="ts">
const { status } = defineProps({
  status: {
    type: String,
    default: 'success'
  }
});
</script>