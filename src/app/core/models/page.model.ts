/** One page of results from the backend (`PageDto`). */
export interface Page<T> {
  content: T[];
  /** Page number, starting from 0. */
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}