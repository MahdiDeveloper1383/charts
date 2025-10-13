export type SinglePoint = [number, number | null];

export type MultiPoint = [number, (number | null)[]];

export type ChartPoint = SinglePoint | MultiPoint;

export interface ChartDefinition {
  title: string;
  data: ChartPoint[];
}
export interface Props {
  data: ChartPoint[];
}
