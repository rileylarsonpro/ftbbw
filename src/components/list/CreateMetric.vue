<template>
  <div
    class="relative block w-full p-4 mt-4 text-white bg-gray-800 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 ring-inset ring-1 ring-gray-500"
  >
    <button
      v-if="!hideRemove"
      @click.prevent="removeMetric"
      class="absolute right-3 top-5 transform -translate-y-1/2 w-4"
    >
      X
    </button>

    <div class="md:grid md:grid-cols-2 gap-3">
      <div>
        <ZInput
          v-model="form.text"
          placeholder="Metric Title"
          :rules="[rules.required]"
          @update-modelValue="updateForm"
          show-label
        />
      </div>

      <div>
        <ZSelect
          v-model="form.maxValue"
          placeholder="Max Value"
          :rules="[rules.required]"
          :items="items"
          @update-modelValue="updateForm"
          show-label
          :readonly="true"
        />
      </div>
    </div>

    <ZInput
      show-label
      placeholder="Description (optional)"
      v-model="form.description"
      @update-modelValue="updateForm"
      class="mb-2"
    />
  </div>
</template>

<script lang="ts">
import ZInput from '../global/ZInput.vue';
import ZSelect from '../global/ZSelect.vue';
import rules from '../../helpers/rules.helper';
import type { PropType } from 'vue';

export default {
  name: 'CreateMetric',

  props: {
    modelValue: {
      type: Object as PropType<MetricForm>,
      required: true
    },
    index: {
      type: Number,
      required: true
    },
    hideRemove: {
      type: Boolean,
      default: false
    }
  },

  components: {
    ZInput,
    ZSelect
  },

  data() {
    return {
      form: this.modelValue,
      rules,
      items: [
        { label: '5', value: 5 },
        { label: '10', value: 10 }
      ]
    };
  },

  methods: {
    updateForm() {
      this.$emit('update:model-value', this.form);
    },

    removeMetric() {
      this.$emit('remove-metric', this.index);
    }
  }
};
</script>
