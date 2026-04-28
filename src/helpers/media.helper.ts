export const getSearchType = (
  type: AnswerType
): { type: TMDBSearchType; placeholder: string } => {
  switch (type) {
    case 'PERSON':
      return { type: 'person', placeholder: 'Search for person...' };
    case 'TV_SERIES':
      return { type: 'tv', placeholder: 'Search for tv series...' };
    case 'MULTI':
      return { type: 'multi', placeholder: 'Search...' };
    case 'MOVIE':
    default:
      return { type: 'movie', placeholder: 'Search for film...' };
  }
};
