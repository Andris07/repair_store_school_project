<script setup>
defineProps(
{
  variant:
  {
    type: String,
    default: `outline`,
    validator: (v) => [`primary`, `danger`, `outline`].includes(v)
  },
  disabled:
  {
    type: Boolean,
    default: false
  }
});

const classes =
{
  primary: `border-accent bg-accent text-accent-text hover:opacity-90`,
  danger: `border-danger bg-surface text-danger hover:bg-danger-soft`,
  outline: `border-border bg-surface text-text hover:bg-surface-2`
};
</script>

<template>
  <button type="button" :disabled :class="['cursor-pointer rounded-sm border px-3 py-1.5 text-[12px] leading-4 font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50', classes[variant]]">
    <slot />
  </button>
</template>
