<script setup lang="ts">
import { useForm, useField } from 'vee-validate';
import { useMutation, useQueryClient } from '@tanstack/vue-query';
import * as yup from 'yup';
import useAPI from '../../../composables/api';
import toast from '../../../helpers/notify';
import { watch } from 'vue';

const props = defineProps({
    id: {
        type: String,
        default: null
    },
    quote: {
        type: String,
        default: null
    }
});

const { postResource, putResource } = useAPI();

const schema = yup.object({
    quote: yup.string().required('Kata Motivasi is Required'),
});

const { handleSubmit, errors, resetForm, meta, setValues } = useForm({
    validationSchema: schema,
    initialValues: {
        quote: '',
    }
});
const { value: quote } = useField<string>('quote');
const queryClient = useQueryClient();
const emit = defineEmits(['refresh-value']);

const store = async (values: any) => {
    try {
        if (props.id != null && props.id != '') {
            return await putResource('/motivasi/' + props.id, values, true);
        }
        return await postResource('/motivasi', values, true);
    } catch (error: any) {
        throw error;
    }
}

const { mutate, isPending } = useMutation(
    {
        mutationFn: store,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['motivasi'] });
            resetForm();
            emit('refresh-value', true)
            document.getElementById('close-modal-motivasi')?.click();
            toast.success(props.id ? 'Data Motivasi Berhasil Diubah' : 'Data Motivasi Berhasil Ditambahkan');
        },
        onError: (error: any) => {
            toast.error(error.message || 'Terjadi kesalahan saat menyimpan kata motivasi');
        }
    }
);

const onSubmit = handleSubmit((values) => {
    mutate(values);
});

watch(() => props.id, (value) => {
    if (value != null && value != '') {
        setValues({
            quote: props.quote,
        });
    } else {
        resetForm();
    }
});

</script>

<template>
    <div class="modal fade" id="motivasi-modal">
        <div class="modal-dialog modal-dialog-centered custom-modal-two">
            <div class="modal-content">
                <div class="page-wrapper-new p-0">
                    <div class="content">
                        <div class="modal-header border-0 custom-modal-header">
                            <div class="page-title">
                                <h4>Tambah Data Kat Motivasi</h4>
                            </div>
                            <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close" id="close-modal-motivasi"
                                @click="resetForm(); emit('refresh-value', true)">
                                <span aria-hidden="true">&times;</span>
                            </button>
                        </div>
                        <div class="modal-body custom-modal-body">
                            <form @submit="onSubmit">
                                <div class="row">
                                    <div class="col-lg-12">
                                        <div class="mb-3">
                                            <label class="form-label">Kata Motivasi</label>
                                            <textarea rows="4" class="form-control" v-model="quote"
                                                :class="{ 'is-invalid': errors.quote }"></textarea>
                                            <div class="invalid-feedback text-danger">
                                                {{ errors.quote }}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div class="modal-footer-btn">
                                    <button type="button" class="btn btn-cancel me-2" data-bs-dismiss="modal"
                                        @click="resetForm(); emit('refresh-value', true)">Batal</button>
                                    <button type="submit" class="btn btn-submit" :disabled="!meta.valid || isPending">
                                        <template v-if="isPending">
                                            <span class="spinner-border spinner-border-sm me-2" role="status"
                                                aria-hidden="true"></span>
                                        </template>
                                        Simpan
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped></style>
