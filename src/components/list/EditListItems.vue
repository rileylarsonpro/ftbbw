<template>
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
    <div v-for="(item, index) in items" :key="item.id">
      <div class="flex items-center gap-3 mt-6">
        <div>{{ index + 1 }}.</div>
        <MediaSearch
          v-model="item.media"
          :search-type="item.media?.media_type || defaultSearchType"
          :placeholder="placeholder"
          @update:modelValue="update"
        />
        <div v-if="isAdvanced">({{ calculateScore(item) }})</div>
      </div>
      <!-- <ZInput
        isTextarea
        v-model="item.note"
        placeholder="Notes"
        @input="update"
      /> -->

      <div v-if="isAdvanced" class="mt-3">
        <div v-for="metric in metrics" :key="metric.id" class="mb-2">
          <div class="mb-1 text-sm text-gray-300">
            {{ metric.text }}
          </div>

          <ZButtonRange
            :max="metric.maxValue"
            :model-value="getMetricValue(item, metric.id)"
            @update:modelValue="
              (val: number) => setMetricValue(item, metric.id, val)
            "
          />
        </div>
      </div>

      <button class="mt-2 text-red-400" @click.prevent="removeItem(index)">
        Remove
      </button>
    </div>
  </div>
  <div class="flex gap-3 mt-6">
    <ZButton @click.prevent="addItem">+ Add Item</ZButton>
    <ZButton v-if="isAdvanced" @click.prevent="sortItems">Sort</ZButton>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import ZButton from '../global/ZButton.vue';
import ZInput from '../global/ZInput.vue';
import ZButtonRange from '../global/ZButtonRange.vue';
import MediaSearch from '../media/MediaSearch.vue';

export default {
  name: 'EditListItems',

  components: {
    ZButton,
    ZInput,
    ZButtonRange,
    MediaSearch
  },

  props: {
    modelValue: {
      type: Array as PropType<EditableListItem[]>,
      required: true
    },
    metrics: {
      type: Array as PropType<MetricForm[]>,
      default: () => []
    },
    isAdvanced: {
      type: Boolean,
      default: false
    },
    defaultSearchType: {
      type: String as PropType<TMDBMediaType>,
      default: 'movie'
    },
    placeholder: {
      type: String,
      default: 'Search...'
    }
  },

  data() {
    return {
      items: [] as EditableListItem[]
    };
  },

  watch: {
    modelValue: {
      immediate: true,
      deep: true,
      handler(val: EditableListItem[]) {
        this.items = val ?? [];
      }
    }
  },

  methods: {
    update() {
      this.$emit('update:modelValue', this.items);
    },

    addItem() {
      this.items.push({
        id: Date.now(),
        media: null,
        note: '',
        imgSrcPath: null,
        metrics: []
      } as any);

      this.update();
    },

    removeItem(index: number) {
      this.items.splice(index, 1);
      this.update();
    },

    getMetricValue(item: EditableListItem, metricId: number): number {
      return item.metrics?.find((m) => m.listMetricId === metricId)?.value ?? 0;
    },

    setMetricValue(item: EditableListItem, metricId: number, value: number) {
      if (!item.metrics) item.metrics = [];

      const existing = item.metrics.find((m) => m.listMetricId === metricId);

      if (existing) {
        existing.value = value;
      } else {
        item.metrics.push({ listMetricId: metricId, value });
      }

      this.update();
    },

    calculateScore(item: EditableListItem): number {
      return (item.metrics ?? []).reduce((sum, m) => {
        const metric = this.metrics.find((x) => x.id === m.listMetricId);
        if (!metric) return sum;
        if (m.value > metric.maxValue) return sum;
        return sum + m.value;
      }, 0);
    },

    sortItems() {
      this.items.sort(
        (a, b) => this.calculateScore(b) - this.calculateScore(a)
      );

      this.update();
    }
  }
};
</script>
