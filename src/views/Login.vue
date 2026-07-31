<template>
	<div>
		<div class="main-wrapper">
			<Notification></Notification>
			<div class="account-content">
				<div class="login-wrapper login-new">
					<div class="row w-100">
						<div class="col-xxl-3 col-lg-5 col-xl-5 mx-auto">
							<div class="login-content user-login">
								<!-- <div class="login-logo"> -->
								<div class="d-flex justify-content-center align-items-center mb-3 flex-column">
									<img src="/assets/img/logo-app.png" alt="img" style="width: 15%; height: auto;"
										class="img-fluid" />
										<div class="d-flex">
											<h2 class="mb-0" style="font-size: 50px; font-family: Arial, Helvetica, sans-serif;">PRIMKO</h2> <h2 class="fw-bold text-primary mb-0" style="font-size: 50px; font-family: Arial, Helvetica, sans-serif;">POS</h2>
										</div>
									<!-- </div> -->
								</div>
								<form action="#" class="login-form" @submit.prevent="tryLogin()">
									<div class="card">
										<div class="card-body p-4">
											<div class="login-userheading">
												<h3>Masuk</h3>
												<h4>
													Akses PrimkoPOS menggunakan username dan password anda!
												</h4>
											</div>
											<div class="mb-3">
												<label class="form-label">Username
													<span class="text-danger">*</span>
												</label>
												<div class="input-group">
													<input type="text" v-model="username"
														class="form-control border-end-0"
														placeholder="Masukkan Username" required>
													<span class="input-group-text border-start-0">
														<i class="ti ti-mail"></i>
													</span>
												</div>
											</div>
											<div class="mb-3">
												<label class="form-label">Password <span class="text-danger">
														*</span></label>
												<div class="input-group">
													<input :type="showPassword ? 'text' : 'password'" v-model="password"
														class="form-control border-end-0"
														placeholder="Masukkan Password" required>
													<span class="input-group-text border-start-0 cursor-pointer"
														@click="showPassword = !showPassword">
														<i class="ti ti-eye-off" v-if="showPassword"></i>
														<i class="ti ti-eye" v-else></i>
													</span>
												</div>

											</div>

											<div class="form-login">
												<button type="submit" class="btn btn-primary w-100"
													:disabled="!meta.valid">
													<i class="ti ti-login"></i> Masuk
												</button>
											</div>
										</div>
									</div>
								</form>
							</div>
							<div class="d-flex justify-content-center align-items-center copyright-text">
								<p>Copyright © 2025 PrimkoPOS - Lapas II A Pamekasan</p>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { useField, useForm } from 'vee-validate';
import { ref } from 'vue';
import * as yup from 'yup';
import useAPI from '../composables/api';
import router from '../router';
import useToken from '../composables/token';
import Notification from '../components/Notification.vue';
import toast from '../helpers/notify';


const showPassword = ref<boolean>(false);

const schema = yup.object().shape({
	username: yup.string().required('Username is required'),
	password: yup.string().required('Password is required'),
});

const { meta } = useForm({
	initialValues: {
		username: '',
		password: ''
	},
	validationSchema: schema
});

const { value: username } = useField<string>('username');
const { value: password } = useField<string>('password');

const { postResource } = useAPI();
const { setToken } = useToken();

const tryLogin = async () => {
	const response = await postResource('/auth/login', {
		username: username.value,
		password: password.value
	});

	if (response?.data) {
		await setToken(response.data.access_token);
		router.push({
			name: 'Dashboard Administrator'
		})
		toast.success('Login Berhasil!');
	}

}
</script>