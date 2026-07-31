<script setup lang="ts">
import BreadCrumb from '../../../components/BreadCrumb.vue';
import Parent from '../../Layout/Parent.vue';


</script>

<template>
  <Parent>
    <BreadCrumb title="Dashboard" subtitle="Beranda Aplikasi"></BreadCrumb>

    <div class="card">
      <div class="card-body">
        <h3 class="mb-2 fw-bold">Selamat Datang di Aplikasi PRIMKOPOS</h3>
        <p class="card-text mb-0">Silahkan pilih menu yang ada di sebelah kiri untuk mengakses fitur-fitur yang tersedia. Jika ada pertanyaan atau kesulitan, silahkan hubungi admin.</p>
        <div class="d-flex justify-content-center align-items-center flex-column mt-4">
          <img src="/assets/dashboard.svg" alt="Dashboard" class="img-fluid mt-3" style="max-width: 100%; height: auto;" />
        </div>
      </div>
    </div>
  </Parent>
</template>