import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { store, type WorkspaceMode } from './server/store.ts';
import { runMultiAgentOrchestrator } from './server/agents.ts';
import {
  BANGLADESH_LOCATIONS,
  SAMPLE_MARKET_PRICES,
} from './src/lib/climateMarketData.ts';
import { KNOWLEDGE_CATEGORIES, type KnowledgeArticle } from './src/lib/knowledge.ts';

const PORT = 3000;
const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB

function getMode(req: Request): WorkspaceMode {
  return req.query.mode === 'demo' || req.body?.mode === 'demo' ? 'demo' : 'live';
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    store.recordAudit({
      actor: 'anonymous',
      actorRole: 'system',
      action: 'ADMIN_ACCESS_DENIED',
      resource: req.path,
      outcome: 'denied',
      details: 'Missing Bearer token on protected live admin endpoint.',
      isDemoSample: false,
    });
    return res.status(401).json({ error: 'Admin authentication required.' });
  }
  const token = auth.slice('Bearer '.length).trim();
  const verified = store.verifyAdminToken(token);
  if (!verified || verified.role !== 'admin') {
    return res.status(403).json({ error: 'Invalid or expired admin session token.' });
  }
  (req as Request & { adminActor?: string }).adminActor = verified.actor;
  return next();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  // Health & Capability Status (never exposes secrets)
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      databaseConfigured: Boolean(process.env.DATABASE_URL?.trim()),
      adminPasscodeEnvConfigured: Boolean(process.env.ADMIN_PASSCODE?.trim()),
      adminClaimed: Boolean(store.claimedAdminHash),
      timestamp: new Date().toISOString(),
    });
  });

  // Farmer Profile & Consent-Based Farm Memory
  app.get('/api/farm', (req, res) => {
    const mode = getMode(req);
    const farmer = store.getFarmer(mode);
    const tasks = store.getTasks(mode);
    res.json({ mode, farmer, tasks });
  });

  app.put('/api/farm', (req, res) => {
    const mode = getMode(req);
    const existing = store.getFarmer(mode);
    const body = req.body ?? {};

    if (typeof body.consentMemoryStorage === 'boolean' && body.consentMemoryStorage === false && mode === 'live') {
      // Allow consent revocation while updating field
    }

    const loc = BANGLADESH_LOCATIONS.find((l) => l.id === body.locationId);
    const next = {
      ...existing,
      nameBn: typeof body.nameBn === 'string' && body.nameBn.trim() ? body.nameBn.trim().slice(0, 120) : existing.nameBn,
      nameEn: typeof body.nameEn === 'string' && body.nameEn.trim() ? body.nameEn.trim().slice(0, 120) : existing.nameEn,
      locationId: loc ? loc.id : existing.locationId,
      districtBn: loc ? loc.districtBn : existing.districtBn,
      districtEn: loc ? loc.districtEn : existing.districtEn,
      upazilaBn: loc ? loc.upazilaBn : existing.upazilaBn,
      upazilaEn: loc ? loc.upazilaEn : existing.upazilaEn,
      totalLandDecimals:
        typeof body.totalLandDecimals === 'number' && Number.isFinite(body.totalLandDecimals) && body.totalLandDecimals > 0
          ? Math.min(50000, Number(body.totalLandDecimals.toFixed(2)))
          : existing.totalLandDecimals,
      soilTypeBn: typeof body.soilTypeBn === 'string' ? body.soilTypeBn.slice(0, 100) : existing.soilTypeBn,
      soilTypeEn: typeof body.soilTypeEn === 'string' ? body.soilTypeEn.slice(0, 100) : existing.soilTypeEn,
      consentMemoryStorage:
        typeof body.consentMemoryStorage === 'boolean'
          ? body.consentMemoryStorage
          : existing.consentMemoryStorage,
      consentUpdatedAt:
        typeof body.consentMemoryStorage === 'boolean'
          ? new Date().toISOString()
          : existing.consentUpdatedAt,
      crops: Array.isArray(body.crops) ? body.crops.slice(0, 15) : existing.crops,
    };

    store.setFarmer(mode, next);
    store.recordAudit({
      actor: next.id,
      actorRole: mode === 'demo' ? 'demo_farmer' : 'farmer',
      action: 'UPDATE_FARM_MEMORY',
      resource: `farm_profiles/${next.id}`,
      outcome: 'success',
      details: `Updated location (${next.districtEn}) & memory consent (${next.consentMemoryStorage}).`,
      isDemoSample: false,
    });

    res.json({ mode, farmer: next });
  });

  app.get('/api/farm/export', (req, res) => {
    const mode = getMode(req);
    const farmer = store.getFarmer(mode);
    const tasks = store.getTasks(mode);
    store.recordAudit({
      actor: farmer.id,
      actorRole: mode === 'demo' ? 'demo_farmer' : 'farmer',
      action: 'EXPORT_FARM_MEMORY',
      resource: `farm_profiles/${farmer.id}`,
      outcome: 'success',
      details: 'Farmer exported personal farm memory JSON.',
      isDemoSample: false,
    });
    res.json({
      exportedAt: new Date().toISOString(),
      mode,
      farmer,
      tasks,
    });
  });

  app.delete('/api/farm', (req, res) => {
    const mode = getMode(req);
    if (mode === 'demo') {
      return res.status(400).json({
        error: 'Demo profile is shared read-only baseline; switch to /app to delete personal farm memory.',
      });
    }
    const reset = store.resetLiveFarmer();
    store.setTasks('live', []);
    store.recordAudit({
      actor: 'live-farmer-workspace',
      actorRole: 'farmer',
      action: 'DELETE_FARM_MEMORY',
      resource: 'farm_profiles/live-farmer-workspace',
      outcome: 'success',
      details: 'Cleared personal farm memory, diagnoses, and workflow tasks.',
      isDemoSample: false,
    });
    return res.json({ mode, farmer: reset, tasks: [] });
  });

  // Workflow Tasks
  app.post('/api/tasks', (req, res) => {
    const mode = getMode(req);
    const body = req.body ?? {};
    const titleEn = typeof body.titleEn === 'string' ? body.titleEn.trim().slice(0, 180) : '';
    const titleBn = typeof body.titleBn === 'string' ? body.titleBn.trim().slice(0, 180) : titleEn;
    if (!titleEn && !titleBn) {
      return res.status(400).json({ error: 'Task title is required.' });
    }
    const validCategories = new Set(['irrigation', 'fertilizer', 'weather', 'diagnosis', 'harvest', 'expense']);
    const validPriorities = new Set(['high', 'medium', 'low']);
    const task = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      titleBn: titleBn || titleEn,
      titleEn: titleEn || titleBn,
      category: validCategories.has(body.category) ? body.category : 'weather',
      priority: validPriorities.has(body.priority) ? body.priority : 'medium',
      dueDate:
        typeof body.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.dueDate)
          ? body.dueDate
          : new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
      completed: false,
      source: typeof body.source === 'string' ? body.source.slice(0, 60) : 'Farmer Planner',
      createdAt: new Date().toISOString(),
    };
    const tasks = [task, ...store.getTasks(mode)];
    store.setTasks(mode, tasks);
    store.recordAudit({
      actor: store.getFarmer(mode).id,
      actorRole: mode === 'demo' ? 'demo_farmer' : 'farmer',
      action: 'CREATE_WORKFLOW_TASK',
      resource: `workflow_tasks/${task.id}`,
      outcome: 'success',
      details: `Created task: ${task.titleEn}`,
      isDemoSample: false,
    });
    return res.status(201).json({ task, tasks });
  });

  app.patch('/api/tasks/:id', (req, res) => {
    const mode = getMode(req);
    const id = req.params.id;
    const tasks = store.getTasks(mode);
    const idx = tasks.findIndex((t) => t.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Task not found.' });
    }
    const updated = {
      ...tasks[idx],
      completed: typeof req.body?.completed === 'boolean' ? req.body.completed : !tasks[idx].completed,
    };
    const next = [...tasks];
    next[idx] = updated;
    store.setTasks(mode, next);
    store.recordAudit({
      actor: store.getFarmer(mode).id,
      actorRole: mode === 'demo' ? 'demo_farmer' : 'farmer',
      action: 'TOGGLE_WORKFLOW_TASK',
      resource: `workflow_tasks/${id}`,
      outcome: 'success',
      details: `Task marked ${updated.completed ? 'completed' : 'pending'}.`,
      isDemoSample: false,
    });
    return res.json({ task: updated, tasks: next });
  });

  app.delete('/api/tasks/:id', (req, res) => {
    const mode = getMode(req);
    const id = req.params.id;
    const tasks = store.getTasks(mode).filter((t) => t.id !== id);
    store.setTasks(mode, tasks);
    return res.json({ tasks });
  });

  // Multi-Agent AI Orchestrator
  app.post('/api/ai/orchestrate', async (req, res) => {
    const mode = getMode(req);
    const body = req.body ?? {};
    const query = typeof body.query === 'string' ? body.query.trim() : '';
    const lang: 'bn' | 'en' = body.lang === 'en' ? 'en' : 'bn';
    if (!query || query.length > 2000) {
      return res.status(400).json({ error: 'Please enter a valid question (1–2000 characters).' });
    }

    let farmer = store.getFarmer(mode);
    if (mode === 'live' && body.farmerContext && typeof body.farmerContext === 'object') {
      const fc = body.farmerContext;
      const loc = BANGLADESH_LOCATIONS.find((l) => l.id === fc.locationId);
      farmer = {
        ...farmer,
        id: typeof fc.id === 'string' && fc.id.trim() ? fc.id.slice(0, 128) : farmer.id,
        nameBn: typeof fc.nameBn === 'string' && fc.nameBn.trim() ? fc.nameBn.slice(0, 120) : farmer.nameBn,
        nameEn: typeof fc.nameEn === 'string' && fc.nameEn.trim() ? fc.nameEn.slice(0, 120) : farmer.nameEn,
        locationId: loc ? loc.id : farmer.locationId,
        districtBn: loc ? loc.districtBn : farmer.districtBn,
        districtEn: loc ? loc.districtEn : farmer.districtEn,
        upazilaBn: loc ? loc.upazilaBn : farmer.upazilaBn,
        upazilaEn: loc ? loc.upazilaEn : farmer.upazilaEn,
        totalLandDecimals:
          typeof fc.totalLandDecimals === 'number' && Number.isFinite(fc.totalLandDecimals) && fc.totalLandDecimals > 0
            ? Math.min(50000, fc.totalLandDecimals)
            : farmer.totalLandDecimals,
        soilTypeBn: typeof fc.soilTypeBn === 'string' ? fc.soilTypeBn.slice(0, 100) : farmer.soilTypeBn,
        soilTypeEn: typeof fc.soilTypeEn === 'string' ? fc.soilTypeEn.slice(0, 100) : farmer.soilTypeEn,
        consentMemoryStorage: Boolean(fc.consentMemoryStorage),
        crops: Array.isArray(fc.crops) ? fc.crops.slice(0, 15) : farmer.crops,
        pastDiagnoses: Array.isArray(fc.pastDiagnoses) ? fc.pastDiagnoses.slice(0, 10) : farmer.pastDiagnoses,
        previousRecommendations: Array.isArray(fc.previousRecommendations)
          ? fc.previousRecommendations.slice(0, 10)
          : farmer.previousRecommendations,
      };
    }
    let cropDoctorContext = undefined;
    if (body.cropDoctorContext && typeof body.cropDoctorContext === 'object') {
      const ctx = body.cropDoctorContext;
      let cleanBase64: string | undefined;
      let cleanMime: string | undefined;
      if (ctx.imageBase64) {
        if (typeof ctx.imageMimeType !== 'string' || !ALLOWED_IMAGE_MIMES.has(ctx.imageMimeType)) {
          return res.status(400).json({ error: 'Unsupported image format. Only JPEG, PNG, and WEBP are allowed.' });
        }
        if (typeof ctx.imageBase64 !== 'string') {
          return res.status(400).json({ error: 'Invalid image payload.' });
        }
        const stripped = ctx.imageBase64.replace(/^data:image\/\w+;base64,/, '');
        const byteSize = Buffer.byteLength(stripped, 'base64');
        if (byteSize > MAX_IMAGE_BYTES) {
          return res.status(400).json({ error: 'Image exceeds 4MB maximum upload limit.' });
        }
        cleanBase64 = stripped;
        cleanMime = ctx.imageMimeType;
      }
      cropDoctorContext = {
        cropName: String(ctx.cropName || 'Rice').slice(0, 80),
        district: String(ctx.district || farmer.districtEn).slice(0, 60),
        cultivationStage: String(ctx.cultivationStage || 'Vegetative').slice(0, 80),
        imageBase64: cleanBase64,
        imageMimeType: cleanMime,
      };
    }

    const result = await runMultiAgentOrchestrator({
      query,
      lang,
      farmer,
      knowledgeBase: store.knowledgeBase,
      preferDemoEngine: Boolean(body.preferDemoEngine),
      cropDoctorContext,
    });

    store.recordAgentExecution({
      mode,
      queryPreview: query.slice(0, 120),
      routedAgents: result.routedAgents,
      executionMode: result.executionMode,
      modelUsed: result.modelUsed,
      safetyPassed: result.safetyVerification.passed,
      latencyMs: result.latencyMs,
      isDemoSample: false,
    });

    if (cropDoctorContext && farmer.consentMemoryStorage) {
      const updated = {
        ...farmer,
        pastDiagnoses: [
          {
            id: `diag-${Date.now()}`,
            date: new Date().toISOString().slice(0, 10),
            crop: cropDoctorContext.cropName,
            summaryBn: result.answerSummary.slice(0, 180),
            summaryEn: result.answerSummary.slice(0, 180),
            confidence: result.uncertaintyAssessment.slice(0, 80),
          },
          ...farmer.pastDiagnoses.slice(0, 9),
        ],
      };
      store.setFarmer(mode, updated);
    }

    store.recordAudit({
      actor: farmer.id,
      actorRole: mode === 'demo' ? 'demo_farmer' : 'farmer',
      action: cropDoctorContext ? 'CROP_DOCTOR_ANALYSIS' : 'MULTI_AGENT_ORCHESTRATION',
      resource: `ai_orchestrator/${result.modelUsed}`,
      outcome: 'success',
      details: `Mode=${result.executionMode}; Agents=${result.routedAgents.length}; Safety=${result.safetyVerification.passed}`,
      isDemoSample: false,
    });

    return res.json(result);
  });

  // Knowledge Base & Market/Climate Data APIs
  app.get('/api/knowledge', (_req, res) => {
    res.json({ categories: KNOWLEDGE_CATEGORIES, articles: store.knowledgeBase });
  });

  app.get('/api/climate-market', (_req, res) => {
    res.json({
      locations: BANGLADESH_LOCATIONS,
      marketPrices: SAMPLE_MARKET_PRICES,
    });
  });

  // Public Audit & Demo Admin Read Endpoints
  app.get('/api/audit', (_req, res) => {
    res.json({ events: store.auditEvents });
  });

  app.get('/api/admin/overview', (_req, res) => {
    res.json({
      users: store.managedUsers,
      executions: store.agentExecutions,
      feedback: store.feedbackIssues,
      notifications: store.notifications,
      auditEvents: store.auditEvents,
      knowledgeCount: store.knowledgeBase.length,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  // Demo Admin Sandbox Mutations (explicitly restricted to demo sandbox items)
  app.post('/api/demo-admin/notifications', (req, res) => {
    const body = req.body ?? {};
    const titleEn = typeof body.titleEn === 'string' ? body.titleEn.trim().slice(0, 120) : '';
    const messageEn = typeof body.messageEn === 'string' ? body.messageEn.trim().slice(0, 280) : '';
    if (!titleEn || !messageEn) {
      return res.status(400).json({ error: 'Alert title and message are required.' });
    }
    const created = {
      id: `notif-${Date.now()}`,
      timestamp: new Date().toISOString(),
      district: typeof body.district === 'string' ? body.district.slice(0, 60) : 'Bogura',
      severity: ['info', 'advisory', 'urgent'].includes(body.severity) ? body.severity : 'advisory',
      titleBn: typeof body.titleBn === 'string' && body.titleBn.trim() ? body.titleBn.trim().slice(0, 120) : titleEn,
      titleEn,
      messageBn: typeof body.messageBn === 'string' && body.messageBn.trim() ? body.messageBn.trim().slice(0, 280) : messageEn,
      messageEn,
      channel: 'sms_demo' as const,
      isDemoSample: true,
    };
    store.notifications.unshift(created);
    store.recordAudit({
      actor: 'demo-admin',
      actorRole: 'demo_admin',
      action: 'DISPATCH_DEMO_ALERT',
      resource: `notifications/${created.id}`,
      outcome: 'success',
      details: `Dispatched simulated alert to ${created.district} (${created.severity}).`,
      isDemoSample: false,
    });
    return res.status(201).json({ notification: created, notifications: store.notifications });
  });

  // Live Admin Auth (Env ADMIN_PASSCODE or First-Run Claimed Passcode)
  app.get('/api/admin/auth/status', (_req, res) => {
    res.json({
      envPasscodeConfigured: Boolean(process.env.ADMIN_PASSCODE?.trim()),
      claimed: Boolean(store.claimedAdminHash),
    });
  });

  app.post('/api/admin/auth/claim', (req, res) => {
    if (process.env.ADMIN_PASSCODE?.trim()) {
      return res.status(409).json({
        error: 'ADMIN_PASSCODE environment secret is active; use it to sign in.',
      });
    }
    if (store.claimedAdminHash) {
      return res.status(409).json({
        error: 'Admin credential has already been claimed on this server.',
      });
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (passcode.length < 8) {
      return res.status(400).json({ error: 'Choose an admin passcode of at least 8 characters.' });
    }
    store.claimedAdminHash = store.hashPasscode(passcode);
    const token = store.signAdminToken('claimed-admin');
    store.recordAudit({
      actor: 'claimed-admin',
      actorRole: 'admin',
      action: 'ADMIN_FIRST_RUN_CLAIM',
      resource: 'admin_credentials',
      outcome: 'success',
      details: 'First-run admin credential claimed and hashed with scrypt.',
      isDemoSample: false,
    });
    return res.json({ token, actor: 'claimed-admin' });
  });

  app.post('/api/admin/auth/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    const envPass = process.env.ADMIN_PASSCODE?.trim();
    if (envPass) {
      if (passcode === envPass) {
        const token = store.signAdminToken('env-admin');
        store.recordAudit({
          actor: 'env-admin',
          actorRole: 'admin',
          action: 'ADMIN_LOGIN',
          resource: 'admin_session',
          outcome: 'success',
          details: 'Verified against server ADMIN_PASSCODE.',
          isDemoSample: false,
        });
        return res.json({ token, actor: 'env-admin' });
      }
      store.recordAudit({
        actor: 'unknown',
        actorRole: 'admin',
        action: 'ADMIN_LOGIN',
        resource: 'admin_session',
        outcome: 'denied',
        details: 'Invalid passcode attempt.',
        isDemoSample: false,
      });
      return res.status(401).json({ error: 'Invalid admin passcode.' });
    }

    if (!store.claimedAdminHash) {
      return res.status(400).json({ error: 'No admin passcode claimed yet. Complete first-run setup.' });
    }
    if (!store.verifyPasscode(passcode, store.claimedAdminHash.salt, store.claimedAdminHash.hash)) {
      store.recordAudit({
        actor: 'unknown',
        actorRole: 'admin',
        action: 'ADMIN_LOGIN',
        resource: 'admin_session',
        outcome: 'denied',
        details: 'Invalid claimed admin passcode attempt.',
        isDemoSample: false,
      });
      return res.status(401).json({ error: 'Invalid admin passcode.' });
    }
    const token = store.signAdminToken('claimed-admin');
    store.recordAudit({
      actor: 'claimed-admin',
      actorRole: 'admin',
      action: 'ADMIN_LOGIN',
      resource: 'admin_session',
      outcome: 'success',
      details: 'Authenticated via scrypt-verified claimed credential.',
      isDemoSample: false,
    });
    return res.json({ token, actor: 'claimed-admin' });
  });

  // Protected Live Admin Operations
  app.post('/api/admin/live/knowledge', requireAdminAuth, (req, res) => {
    const body = req.body ?? {};
    const titleEn = typeof body.titleEn === 'string' ? body.titleEn.trim().slice(0, 160) : '';
    const titleBn = typeof body.titleBn === 'string' ? body.titleBn.trim().slice(0, 160) : titleEn;
    const contentEn = typeof body.contentEn === 'string' ? body.contentEn.trim().slice(0, 2000) : '';
    const contentBn = typeof body.contentBn === 'string' ? body.contentBn.trim().slice(0, 2000) : contentEn;
    const publisher = typeof body.publisher === 'string' ? body.publisher.trim().slice(0, 120) : '';
    if (!titleEn || !contentEn || !publisher) {
      return res.status(400).json({ error: 'Title, content, and publisher are required.' });
    }
    const article: KnowledgeArticle = {
      id: `kb-custom-${Date.now()}`,
      category: KNOWLEDGE_CATEGORIES.some((c) => c.id === body.category) ? body.category : 'Rice cultivation',
      categoryBn:
        KNOWLEDGE_CATEGORIES.find((c) => c.id === body.category)?.labelBn || 'ধান চাষ',
      titleEn,
      titleBn: titleBn || titleEn,
      summaryEn: contentEn.slice(0, 160),
      summaryBn: (contentBn || contentEn).slice(0, 160),
      contentEn,
      contentBn: contentBn || contentEn,
      publisher,
      publishedDate: new Date().toISOString().slice(0, 10),
      referenceUrl:
        typeof body.referenceUrl === 'string' && /^https?:\/\//i.test(body.referenceUrl)
          ? body.referenceUrl
          : 'https://dae.gov.bd',
      provenance: body.provenance === 'verified_guideline' ? 'verified_guideline' : 'illustrative_demo',
      tags: Array.isArray(body.tags) ? body.tags.map(String).slice(0, 8) : ['custom'],
    };
    store.knowledgeBase.unshift(article);
    store.recordAudit({
      actor: (req as Request & { adminActor?: string }).adminActor || 'admin',
      actorRole: 'admin',
      action: 'ADD_KNOWLEDGE_ARTICLE',
      resource: `knowledge_base/${article.id}`,
      outcome: 'success',
      details: `Added article "${article.titleEn}" (${article.provenance}).`,
      isDemoSample: false,
    });
    return res.status(201).json({ article, articles: store.knowledgeBase });
  });

  app.patch('/api/admin/live/feedback/:id', requireAdminAuth, (req, res) => {
    const id = req.params.id;
    const status = req.body?.status;
    if (!['open', 'reviewed', 'resolved'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status.' });
    }
    const item = store.feedbackIssues.find((f) => f.id === id);
    if (!item) return res.status(404).json({ error: 'Issue not found.' });
    item.status = status;
    store.recordAudit({
      actor: (req as Request & { adminActor?: string }).adminActor || 'admin',
      actorRole: 'admin',
      action: 'UPDATE_FEEDBACK_STATUS',
      resource: `feedback/${id}`,
      outcome: 'success',
      details: `Marked issue ${id} as ${status}.`,
      isDemoSample: false,
    });
    return res.json({ item, feedback: store.feedbackIssues });
  });

  // Vite middleware in dev, or serve static dist/ in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Safe error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    res.status(500).json({ error: message });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KRISHISATHI AI server listening on http://localhost:${PORT}`);
  });
}

startServer();
