<script setup lang="ts">
import Modal from '../../../components/Modal.vue';
import useAPI from '../../../composables/api';

const { prisoner } = defineProps({
    prisoner: {
        type: Object,
        required: true
    }
});

const { baseURL } = useAPI();

</script>

<template>
    <Modal modal-class="modal-lg" modal_id="detail-prisoner" title="Detail Data Peserta Binaan">
        <div class="modal-body">
            <div v-if="prisoner?.photo" class="text-center">
                <img :src="baseURL + '/storage/' + prisoner?.photo" alt="Foto" class="img-fluid" style="width: 100px; height: 100px; object-fit: cover;" />
            </div>
            <div v-else class="text-center">
                <img src="https://ik.imagekit.io/8zmr0xxik/blob_c2rRi4vdU?updatedAt=1709077347010" alt="Foto" class="rounded-circle p-1 border" style="width: 100px; height: 100px; object-fit: cover;" />
            </div>
            <div class="text-center mb-3">
                <h5 class="text-dark mb-0">{{ prisoner?.name }}</h5>
                <div>
                    <i class="ti ti-id fs-12"></i> {{ prisoner?.nik }}
                </div>
                <div>
                    <i class="ti ti-building fs-12 me-1"></i> {{ prisoner?.block?.name }} / {{ prisoner?.room_number }}
                </div>
                <div>
                    <i class="ti ti-gender-bigender fs-12 me-1"></i> 
                    <!-- jika male == Laki-Laki -->
                     <span v-if="prisoner?.gender === 'male'">Laki-Laki</span>
                     <span v-else>Perempuan</span>
                </div>
            </div>

            <div v-if="prisoner">
                <div class="table-responsive">
                    <table class="table table-bordered table-hover">
                        <thead class="table-light">
                            <tr>
                                <th class="text-dark fw-semibold">Data Diri</th>
                                <th class="text-dark fw-semibold">Keterangan</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td class="text-dark fw-semibold">No. Registrasi</td>
                                <td>{{ prisoner?.registration_number }}</td>
                            </tr>
                            <tr>
                                <td>
                                    <span class="text-dark fw-semibold">Usia</span>
                                </td>
                                <td>
                                    <span v-if="new Date().getMonth() < new Date(prisoner?.birth_date).getMonth()">
                                        {{ new Date().getFullYear() - new Date(prisoner?.birth_date).getFullYear() - 1 }}
                                    </span>
                                    <span v-else>
                                        {{ new Date().getFullYear() - new Date(prisoner?.birth_date).getFullYear() }}
                                    </span>
                                </td>
                            </tr>
                            <tr>
                                <td class="text-dark fw-semibold">Tempat, Tanggal Lahir</td>
                                <td> 
                                    {{ prisoner?.birth_place }}, 
                                    {{ new Date(prisoner?.birth_date).toLocaleDateString('id-ID', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: '2-digit'
                                    }) }} 
                                </td>
                            </tr>
                            <tr>
                                <td class="text-dark fw-semibold">Kota</td>
                                <td>{{ prisoner?.city }}</td>
                            </tr>
                            <tr>
                                <td class="text-dark fw-semibold">Alamat</td>
                                <td style="width: 70%; text-overflow: ellipsis; white-space: wrap;"> 
                                    {{ prisoner?.address }}
                                </td>
                            </tr>
                            <!-- agama -->
                            <tr>
                                <td class="text-dark fw-semibold">Agama</td>
                                <td>{{ prisoner?.religion }}</td>
                            </tr>
                            <tr>
                                <td class="text-dark fw-semibold">Status</td>
                                <td>{{ prisoner?.status }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
        <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
                <i class="ti ti-x"></i> Tutup
            </button>
        </div>
    </Modal>
</template>