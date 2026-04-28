type ListType = 'RANKED' | 'ADVANCED_RANKED';

interface MetricForm {
  id: number;
  text: string;
  description?: string;
  maxValue: number;
}
type EditableListItem = {
  id: number;
  movieId: string | null;
  seriesId: string | null;
  personId: string | null;
  note: string;
  imgSrcPath: string | null;
  metrics?: {
    listMetricId: number;
    value: number;
  }[];
  media: MediaItem | null;
};
