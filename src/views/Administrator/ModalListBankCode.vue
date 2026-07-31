<template>
    <a href="add-product.html" class="btn btn-info" data-bs-toggle="modal" data-bs-target="#modal-list-data-bank"><i
            class="ti ti-file-import me-1"></i>List Kode Bank</a>
    <Modal modal_id="modal-list-data-bank" title="List Kode Bank" modalClass="modal-xl">
        <div class="modal-body">
            <h2 class="text-center">List Kode Bank</h2>
            <p class="text-center">Gunakan CTRL + F untuk mencari nama bank </p>
            <div v-html="renderedMarkdown" id="markdown-bank"></div>
        </div>
    </Modal>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import bankMarkdown from '../../documentations/bank.md?raw';
import { marked } from 'marked';
import Modal from '../../components/Modal.vue';

const renderedMarkdown = ref('');

const processMarkdown = () => {
    const rawHtml: any = marked(bankMarkdown);
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml, 'text/html');
    const elements = [...doc.querySelectorAll('h3, table')];
    let row: HTMLDivElement | null = null;
    let wrapper: HTMLDivElement | null = null;
    elements.forEach(element => {
        if (element.tagName.toLowerCase() === 'h3') {
            if (!row || row.children.length >= 2) {
                row = document.createElement('div');
                row.classList.add('row', 'mb-3');
                element.parentNode?.insertBefore(row, element);
            }

            wrapper = document.createElement('div');
            wrapper.classList.add('col-md-6');
            row.appendChild(wrapper);
        }
        if (element.tagName.toLowerCase() === 'table') {
            element.classList.add('table', 'table-bordered');
        }
        wrapper?.appendChild(element);
    });

    renderedMarkdown.value = doc.body.innerHTML;
};

processMarkdown();
</script>
<style scoped lang="css">

#markdown-bank {
    max-height: 600px;
    overflow-y: auto;
    overflow-x: hidden;
}


</style>