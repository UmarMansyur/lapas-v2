<template>
    <div class="card-footer border-top-0 d-flex justify-content-between align-items-center flex-wrap row-gap-3">
      <div>
        <p>Menampilkan {{ startData }} sampai {{ endData }} dari {{ totalData }} data</p>
      </div>
      <div>
        <nav aria-label="Page navigation" class="pagination-style-1">
          <ul class="pagination mb-0">
            <li class="page-item" :class="{ 'disabled': page === 1 }">
              <a class="page-link" href="javascript:void(0);" aria-label="Previous" @click="handlePrevPage">
                <i class="fas fa-angle-left align-middle"></i>
              </a>
            </li>
            <li class="page-item" v-for="index in listButton" :key="index">
              <a class="page-link" href="javascript:void(0);" @click="setPage(index)" :class="{ 'bg-primary text-white': page == index }">
                {{ Number(index) }}
              </a>
            </li>
            <li class="page-item" :class="{ 'disabled': page === totalPage }">
              <a class="page-link" href="javascript:void(0);" aria-label="Next" @click="handleNextPage">
                <i class="fas fa-angle-right align-middle"></i>
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  </template>
  
  <script setup lang="ts">
  
  const props = defineProps({
    page: {
      type: Number,
      default: 1
    },
    totalPage: {
      type: Number,
      default: 1
    },
    startData: {
      type: Number,
      default: 0
    },
    endData: {
      type: Number,
      default: 0
    },
    totalData: {
      type: Number,
      default: 0
    },
    nextPage: {
      type: Function,
      required: true
    },
    prevPage: {
      type: Function,
      required: true
    },
    setPage: {
      type: Function,
      required: true
    },
    listButton: {
      type: Array<number>,
      default: false
    },
  });
  
  const handlePrevPage = () => {
    if (props.page > 1) {
      props.prevPage();
    }
  };
  
  const handleNextPage = () => {
    if (props.page < props.totalPage) {
      props.nextPage();
    }
  };
  </script>