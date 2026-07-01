import { useQuery } from '@tanstack/react-query';
import { getJobs, parseJobsList } from '../api/jobs.api.js';

export const useJobs = (params) =>
  useQuery({
    queryKey: ['jobs', 'list', params],
    queryFn: () => getJobs(params).then(parseJobsList),
  });
