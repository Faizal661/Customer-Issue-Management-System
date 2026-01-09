export interface StatusCount {
  name: string;
  value: number;
  [key: string]: any;
}

export interface VolumeData {
  name: string;
  tickets: number;
  [key: string]: any;
}

export interface AnalyticsData {
  statusCounts: StatusCount[];
  volumeData: VolumeData[];
}
