<template>
  <Modal :modal_id="modal_id" :title="'Penarikan Saldo Tahanan'" modalClass="modal-md">
    <div class="modal-body">
      <div class="row">
        <div class="col-md-12">
          <div class="mb-3">
            <label for="amount" class="form-label">
              Jumlah Penarikan (Rp): <span class="text-danger">*</span>
            </label>
            <input type="number" class="form-control" id="amount" v-model="amount"
              placeholder="Masukkan nominal penarikan" />
          </div>
        </div>
      </div>
    </div>

    <div class="modal-footer d-flex justify-content-between">
      <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
        <i class="ti ti-x"></i> <span>Tutup</span>
      </button>
      <button type="button" class="btn btn-primary" @click="tryWithdraw"
        :disabled="!meta.valid || mutation.isPending.value" data-bs-dismiss="modal">
        <i class="ti ti-send"></i> Tarik
      </button>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import { useField, useForm } from 'vee-validate'
import * as yup from 'yup'
import useAPI from '../../../composables/api'
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import toast from '../../../helpers/notify'
import Modal from '../../../components/Modal.vue'

const props = defineProps({
  prisonerId: {
    type: [String, Number],
    required: true,
  },
  modal_id: {
    type: String,
    default: 'modal-withdraw-prisoner',
  },
})

const emit = defineEmits(['refresh-value'])

const schema = yup.object({
  amount: yup
    .number()
    .typeError('Harus berupa angka')
    .required('Jumlah harus diisi')
    .min(1, 'Minimal Rp1'),
})

const { meta, handleSubmit } = useForm({
  validationSchema: schema,
  initialValues: {
    amount: '',
  },
})

const { value: amount } = useField<number | string>('amount')

const { putResource } = useAPI()
const queryClient = useQueryClient();

const mutation = useMutation({
  mutationFn: async () => {
    return await putResource(`/balance-prisoner-withdraw/${props.prisonerId}`, {
      amount: Number(amount.value),
    }, true)
  },
  onSuccess: (res) => {
    if (res?.status) {
      toast.success(res.data.message || 'Penarikan berhasil!')
      emit('refresh-value')
    } else {
      toast.error(res?.data?.message || 'Penarikan gagal')
    }
    queryClient.invalidateQueries({
      queryKey: ['balance-prisoner'],
    })
  },
  onError: (err: any) => {
    toast.error(err?.response?.data?.message || 'Terjadi kesalahan pada server')
  },
})
const tryWithdraw = handleSubmit(async () => {
  await mutation.mutateAsync();
  amount.value = '' // Reset amount after successful withdrawal
})
</script>
