export interface ICompare<T> {
  (a: T, b: T): number;
}

export interface IGetCompareValue<T> {
  (value: T): number | string;
}
