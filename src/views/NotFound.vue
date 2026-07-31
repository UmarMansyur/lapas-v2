<template>
    <div class="not-found d-flex flex-column justify-content-center align-items-center">
        <h1>404</h1>
        <p>Page not found</p>
        <button type="button" class="btn btn-primary" @click="goTo()">Go to Home</button>
    </div>
</template>

<script setup lang="ts">
import router from '../router';

const goTo = () => {
    router.replace({
        path: '/dashboard'
    });
}
</script>

<style scoped lang="css">
    .not-found {
        height: 100vh;
    }
    .not-found h1 {
        font-size: 100px;
        margin: 0;
    }
    .not-found p {
        font-size: 20px;
        margin: 0;
    }
</style>