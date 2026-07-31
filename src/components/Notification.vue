<template>
    <div class="toast-container position-fixed top-0 end-0 p-3">
        <div id="successToast" class="toast colored-toast bg-success-transparent border-0" role="alert" aria-live="assertive"
            aria-atomic="true">
            <div class="toast-header bg-success text-fixed-white border-0">
                <strong class="me-auto">Berhasil!</strong>
                <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
            <div class="toast-body">
                {{ session.toast }}
            </div>
        </div>
        <div id="dangerToast" class="toast colored-toast bg-danger-transparent border-0" role="alert" aria-live="assertive"
            aria-atomic="true">
            <div class="toast-header bg-danger text-fixed-white border-0">
                <strong class="me-auto">Terjadi kesalahan!</strong>
                <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
            <div class="toast-body">
                {{ session.toast }}
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { sessionStore } from '../stores/session';
const session = sessionStore();
</script>