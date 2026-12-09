import { ref } from 'vue';
import { get, patch } from '@utils/requests.mjs';
import { toast } from '@utils/notification.mjs';

export function useWorkerRepairs()
{
  const repairs = ref([]);
  const loading = ref(true);
  const saving = ref(false);

  async function load()
  {
    const response = await get(`worker/repairs`);
    repairs.value = response?.data ?? [];
    loading.value = false;
  }

  async function save({ id, status, note })
  {
    saving.value = true;
    const response = await patch(`worker/repairs/${id}`, { status, note });
    saving.value = false;

    if (response?.data)
    {
      repairs.value = repairs.value.map((r) => (r.id === id ? response.data : r));
      toast.success(`A javítás mentve.`);
    }
    return response?.data ?? null;
  }

  return { repairs, loading, saving, load, save };
}
