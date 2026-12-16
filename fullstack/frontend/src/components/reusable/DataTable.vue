<script setup>
const props = defineProps({
  columns:
  {
    type: Array,
    required: true,
    validator: (columns) => columns.every((c) => c && typeof c.key === `string` && typeof c.label === `string`)
  },
  rows: { type: Array, default: () => [] },
  rowKey: { type: String, default: `id` },
  selectedKey: { type: [String, Number], default: null },
  clickable: { type: Boolean, default: false },
  caption: { type: String, default: `` },
  emptyText: { type: String, default: `Nincs megjeleníthető adat.` }
})

const emit = defineEmits([`row-click`])

const alignClass = (align) => ({ right: `text-right`, center: `text-center` })[align] ?? `text-left`

function onRowClick(row)
{
  if (props.clickable) emit(`row-click`, row)
}

function onRowKey(event, row)
{
  if (!props.clickable) return
  event.preventDefault()
  emit(`row-click`, row)
}
</script>

<template>
  <div data-slot="data-table" class="overflow-hidden rounded-xl border border-border bg-surface">
    <div class="overflow-x-auto">
      <table class="w-full min-w-[40rem] border-collapse text-sm leading-5">
        <caption v-if="caption" class="sr-only">{{ caption }}</caption>
        <thead>
          <tr class="border-b border-border">
            <th
              v-for="column in columns"
              :key="column.key"
              scope="col"
              :class="[
                'px-4 py-3 text-[11px] leading-4 font-medium tracking-[0.08em] whitespace-nowrap text-text-muted uppercase',
                alignClass(column.align)
              ]"
            >
              {{ column.label }}
            </th>
          </tr>
        </thead>

        <tbody>
          <tr v-if="!rows.length">
            <td :colspan="columns.length" class="px-4 py-10 text-center text-text-muted">
              <slot name="empty">{{ emptyText }}</slot>
            </td>
          </tr>

          <tr
            v-for="row in rows"
            v-else
            :key="row[rowKey]"
            :tabindex="clickable ? 0 : undefined"
            :aria-selected="clickable ? row[rowKey] === selectedKey : undefined"
            :class="[
              'border-b border-border last:border-b-0',
              row[rowKey] === selectedKey ? 'bg-accent-soft' : '',
              clickable ? 'cursor-pointer hover:bg-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent' : ''
            ]"
            @click="onRowClick(row)"
            @keydown.enter="onRowKey($event, row)"
            @keydown.space="onRowKey($event, row)"
          >
            <td
              v-for="column in columns"
              :key="column.key"
              :class="['px-4 py-3 align-middle text-text', alignClass(column.align), column.class]"
            >
              <slot :name="`cell-${column.key}`" :row="row" :value="row[column.key]">
                {{ row[column.key] }}
              </slot>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="$slots.footer" class="border-t border-border px-4 py-3">
      <slot name="footer" />
    </div>
  </div>
</template>
