export interface JournalEntry {
  id: string;
  date: string;
  title?: string;
  content: string;
  mood?: 'excellent' | 'good' | 'okay' | 'bad' | 'terrible';
  energy?: 1 | 2 | 3 | 4 | 5;
  photos?: string[];
  workoutNotes?: {
    type: string;
    duration: number;
    intensity: number;
    exercises?: string[];
  };
  bodyMetrics?: {
    weight?: number;
    bodyFat?: number;
    measurements?: {
      chest?: number;
      waist?: number;
      hips?: number;
      arms?: number;
      legs?: number;
    };
  };
  tags?: string[];
  isPrivate: boolean;
}

export interface JournalTemplate {
  id: string;
  name: string;
  prompts: string[];
  icon: string;
}
