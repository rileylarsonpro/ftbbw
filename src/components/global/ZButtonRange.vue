<template>
  <div class="flex gap-2">
    <button
      v-for="n in max"
      :key="n"
      @click.prevent="select(n)"
      :class="[
        'px-2 py-1 rounded',
        modelValue === n ? 'bg-purple-500' : 'bg-gray-700'
      ]"
    >
      {{ n }}
    </button>
  </div>
</template>

<script lang="ts">
export default {
  props: {
    max: { type: Number, required: true },
    modelValue: { type: Number, default: 0 }
  },
  methods: {
    select(val: number) {
      this.$emit('update:modelValue', val);
    }
  }
};
</script>
