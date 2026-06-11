export interface TraceNode {
  name: string;
  location: string;
  lat: number;
  lng: number;
  stage: string;
  carbonPenalty: string;
  variance: string;
  pollutionLevel: number; // 0.0 to 1.0 (0 = Moss Green, 1 = Crimson)
}

export interface TraceResult {
  product: string;
  nodes: TraceNode[];
}
