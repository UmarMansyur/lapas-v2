import { ref } from "vue";

export default function useFingerprint() {
  const result = ref<any>(null);

  return {
    result
  }
}
