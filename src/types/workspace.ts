export type WorkspaceTab =
  | 'dashboard'
  | 'assistant'
  | 'doctor'
  | 'climate'
  | 'market'
  | 'economics'
  | 'memory'
  | 'knowledge'
  | 'workflows';

export interface FarmCropRecord {
  id: string;
  cropNameBn: string;
  cropNameEn: string;
  variety: string;
  growthStageBn: string;
  growthStageEn: string;
  plantingDate: string;
  areaDecimals: number;
  healthStatus: 'healthy' | 'watch' | 'alert';
}

export interface FarmerProfile {
  id: string;
  nameBn: string;
  nameEn: string;
  roleLabelBn: string;
  roleLabelEn: string;
  locationId: string;
  districtBn: string;
  districtEn: string;
  upazilaBn: string;
  upazilaEn: string;
  totalLandDecimals: number;
  soilTypeBn: string;
  soilTypeEn: string;
  preferredLanguage: 'bn' | 'en';
  consentMemoryStorage: boolean;
  consentUpdatedAt: string | null;
  crops: FarmCropRecord[];
  pastDiagnoses: {
    id: string;
    date: string;
    crop: string;
    summaryBn: string;
    summaryEn: string;
    confidence: string;
  }[];
  previousRecommendations: {
    id: string;
    date: string;
    agent: string;
    summaryBn: string;
    summaryEn: string;
    completed: boolean;
  }[];
}

export interface WorkflowTask {
  id: string;
  titleBn: string;
  titleEn: string;
  category: 'irrigation' | 'fertilizer' | 'weather' | 'diagnosis' | 'harvest' | 'expense';
  priority: 'high' | 'medium' | 'low';
  dueDate: string;
  completed: boolean;
  source: string;
  createdAt: string;
}

export interface OrchestratorResponse {
  executionMode: 'live_gemini' | 'deterministic_demo';
  modelUsed: string;
  fallbackReason?: string;
  routedAgents: string[];
  agentContributions: {
    agent: string;
    status: 'executed' | 'skipped';
    summary: string;
  }[];
  answerSummary: string;
  stepByStepRecommendations: string[];
  clarifyingQuestions: string[];
  uncertaintyAssessment: string;
  safetyVerification: {
    passed: boolean;
    warnings: string[];
    escalationAdvice: string;
  };
  citations: {
    id: string;
    title: string;
    publisher: string;
    date: string;
    provenance: string;
    referenceUrl: string;
  }[];
  suggestedFollowUpTask?: {
    titleBn: string;
    titleEn: string;
    category: 'irrigation' | 'fertilizer' | 'weather' | 'diagnosis' | 'harvest' | 'expense';
    priority: 'high' | 'medium' | 'low';
    dueDate: string;
  };
  latencyMs: number;
}
