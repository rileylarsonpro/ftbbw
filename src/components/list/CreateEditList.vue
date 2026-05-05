<template>
  <div>
    <ZForm @form-submit="createList">
      <div class="md:grid md:grid-cols-3 gap-3">
        <div>
          <ZInput
            v-model="form.name"
            placeholder="List Name"
            :rules="[rules.required]"
            show-label
          />
        </div>
        <div v-if="!isEditMode">
          <ZSelect
            v-model="form.type"
            placeholder="List Type"
            :rules="[rules.required]"
            :items="typeChoices"
            show-label
          />
        </div>
        <div>
          <ZSelect
            :key="form.visibility"
            v-model="form.visibility"
            placeholder="List Visibility"
            :rules="[rules.required]"
            :items="visibilityChoices"
            show-label
          />
        </div>
      </div>
      <div class="mb-4">
        <ZInput
          placeholder="Description"
          v-model="form.description"
          show-label
        />
      </div>

      <div v-if="form.type === 'ADVANCED_RANKED' && !isEditMode">
        <div v-for="(metric, index) in form.metrics" :key="metric.id">
          <CreateMetric
            :hide-remove="form.metrics.length <= 1"
            v-model="form.metrics[index]"
            :index="index"
            @removeMetric="removeMetric(index)"
          />
        </div>

        <div
          v-if="!isEditMode"
          class="flex items-center justify-center my-4 gap-3"
        >
          <ZButton @click.prevent="addMetric">+ Add Metric</ZButton>
        </div>
      </div>
      <EditListItems
        v-else
        v-model="items"
        :metrics="form.type === 'ADVANCED_RANKED' ? form.metrics : []"
        :list-type="list?.listItemType ?? 'MOVIE'"
        :is-advanced="form.type === 'ADVANCED_RANKED'"
      />

      <div class="flex items-center justify-center my-4 gap-3">
        <ZButton type="submit"
          >{{ isEditMode ? 'Save' : 'Create' }} List</ZButton
        >
      </div>
    </ZForm>
  </div>
</template>

<script lang="ts">
import { actions } from 'astro:actions';
import { navigate } from 'astro:transitions/client';
import type { PropType } from 'vue';
import ZButton from '../global/ZButton.vue';
import ZForm from '../global/ZForm.vue';
import ZInput from '../global/ZInput.vue';
import CreateMetric from './CreateMetric.vue';
import ZSelect from '../global/ZSelect.vue';
import EditListItems from './EditListItems.vue';

import rules from '../../helpers/rules.helper';
import type { List } from '../../models/list.model';
import type { ListMetric } from '../../models/listMetric.model';
import type { ListItemWithMetricsAndMedia } from '../../models/listItem.model';

type ListForm =
  | {
      type: 'RANKED';
      name: string;
      description: string;
      visibility: 'PUBLIC' | 'PRIVATE';
    }
  | {
      type: 'ADVANCED_RANKED';
      name: string;
      description: string;
      metrics: MetricForm[];
      visibility: 'PUBLIC' | 'PRIVATE';
    };

const emptyMetric = {
  text: '',
  description: '',
  maxValue: 10
} as Omit<MetricForm, 'id'>;

const DEFAULT_METRICS = [
  {
    text: 'Score',
    maxValue: 10
  },
  {
    text: 'Technical Craft',
    maxValue: 5
  },
  {
    text: 'Rewatchability',
    maxValue: 5
  },
  {
    text: 'Emotional Resonance',
    maxValue: 5
  },
  {
    text: 'Uniqueness',
    maxValue: 5
  },
  {
    text: 'Bonus Points',
    maxValue: 5
  }
] as const;

function generateEmptyMetrics(): MetricForm[] {
  return DEFAULT_METRICS.map((metric) => ({
    ...metric,
    id: Date.now() + Math.random()
  }));
}
export default {
  props: {
    list: {
      type: Object as PropType<List> | null,
      default: null
    },
    listMetrics: {
      type: Array as PropType<ListMetric[]>,
      default: () => []
    },
    listItems: {
      type: Array as PropType<ListItemWithMetricsAndMedia[]>,
      default: () => []
    }
  },

  components: {
    ZInput,
    ZButton,
    ZForm,
    ZSelect,
    CreateMetric,
    EditListItems
  },

  data(): {
    form: ListForm;
    rules: typeof rules;
    typeChoices: { value: string; label: string }[];
    visibilityChoices: { value: string; label: string }[];
    items: EditableListItem[];
  } {
    return {
      form: {
        type: 'ADVANCED_RANKED',
        name: '',
        description: '',
        metrics: generateEmptyMetrics(),
        visibility: 'PUBLIC'
      },
      rules,
      typeChoices: [
        { value: 'RANKED', label: 'Ranked' },
        { value: 'ADVANCED_RANKED', label: 'Advanced Ranked' }
      ],
      visibilityChoices: [
        { value: 'PUBLIC', label: 'Public' },
        { value: 'PRIVATE', label: 'Private' }
      ],
      items: []
    };
  },

  mounted() {
    if (!this.list) return;

    if (this.list.type === 'ADVANCED_RANKED') {
      this.form = {
        type: 'ADVANCED_RANKED',
        name: this.list.name,
        description: this.list.description as string,
        visibility: this.list.visibility,
        metrics: this.listMetrics.map((m) => ({
          id: m.id,
          text: m.text,
          description: m.description ?? undefined,
          maxValue: m.maxValue
        }))
      };
    } else {
      this.form = {
        type: 'RANKED',
        name: this.list.name,
        description: this.list.description as string,
        visibility: this.list.visibility
      };
    }

    this.items = this.listItems.map((item) => ({
      id: Date.now() + Math.random(),
      movieId: item.movieId,
      seriesId: item.seriesId,
      personId: item.personId,
      note: item.note ?? '',
      imgSrcPath: item.imgSrcPath,
      metrics:
        item.listItemMetrics.map((metric) => ({
          listMetricId: metric.listMetricId,
          value: metric.value ?? 0
        })) ?? [],
      media: item.media
    }));
  },

  watch: {
    'form.type'(newType: ListForm['type']) {
      if (newType === 'RANKED') {
        this.form = {
          type: 'RANKED',
          name: this.form.name,
          description: this.form.description,
          visibility: this.form.visibility
        };
      } else {
        this.form = {
          type: 'ADVANCED_RANKED',
          name: this.form.name,
          description: this.form.description,
          metrics: generateEmptyMetrics(),
          visibility: this.form.visibility
        };
      }
    }
  },

  computed: {
    isEditMode(): boolean {
      return !!this.list;
    }
  },

  methods: {
    addMetric() {
      if (this.form.type !== 'ADVANCED_RANKED') return;

      this.form.metrics.push({
        ...emptyMetric,
        id: Date.now()
      });
    },

    removeMetric(index: number) {
      if (this.form.type !== 'ADVANCED_RANKED') return;

      this.form.metrics.splice(index, 1);
    },

    async createList() {
      if (this.isEditMode) {
        const { error } = await actions.updateList({
          listId: this.list.id,
          name: this.form.name,
          description: this.form.description,
          visibility: this.form.visibility,
          listItems: this.items.map((item) => {
            if (!item.media?.id) return item;
            switch (this.list.listItemType) {
              case 'MOVIE':
                return {
                  ...item,
                  movieId: String(item.media.id)
                };
              case 'TV_SERIES':
                return {
                  ...item,
                  seriesId: String(item.media.id)
                };
              case 'PERSON':
                return {
                  ...item,
                  personId: String(item.media.id)
                };
              default:
                return item;
            }
          })
        });

        if (!error) {
          navigate(`/list/${this.list.id}`);
        }

        return;
      }

      const { error, data } = await actions.createList(this.form);

      if (!error) {
        navigate(`/list/edit/${data.id}`);
      }
    }
  }
};
</script>
