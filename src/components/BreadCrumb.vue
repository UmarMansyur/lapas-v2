<template>
    <div class="page-header">
        <div class="page-title">
            <h4>{{ props.title }}</h4>
            <h6>{{ props.subtitle }}</h6>
        </div>
        <slot></slot>
    </div>
    
</template>

<script setup lang="ts">
const props = defineProps({
    title: {
        type: String,
        default: 'Main'
    },
    subtitle: {
        type: String,
        default: 'Dashboard'
    }
});
</script>