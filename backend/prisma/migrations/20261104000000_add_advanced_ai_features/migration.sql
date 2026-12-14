-- ════════════════════════════════════════════════════════════════════════════
-- Advanced AI Features Migration
-- System Monitor, Error Recovery, Fraud Detection, Predictive Analytics
-- ════════════════════════════════════════════════════════════════════════════

-- AI System Monitor
CREATE TABLE IF NOT EXISTS "ai_system_monitors" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "metric_name" TEXT NOT NULL,
  "metric_type" TEXT NOT NULL, -- API_LATENCY, ERROR_RATE, DB_QUERY_TIME, MEMORY_USAGE, CPU_USAGE
  "value" DOUBLE PRECISION NOT NULL,
  "threshold" DOUBLE PRECISION,
  "severity" TEXT NOT NULL DEFAULT 'INFO', -- INFO, WARNING, CRITICAL
  "status" TEXT NOT NULL DEFAULT 'NORMAL', -- NORMAL, DEGRADED, DOWN
  "metadata" JSONB,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "ai_system_monitors_metric_name_idx" ON "ai_system_monitors"("metric_name");
CREATE INDEX "ai_system_monitors_severity_idx" ON "ai_system_monitors"("severity");
CREATE INDEX "ai_system_monitors_created_at_idx" ON "ai_system_monitors"("created_at");

-- AI System Alerts
CREATE TABLE IF NOT EXISTS "ai_system_alerts" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "alert_type" TEXT NOT NULL, -- PERFORMANCE_DEGRADATION, HIGH_ERROR_RATE, SYSTEM_DOWN, SECURITY_THREAT
  "severity" TEXT NOT NULL, -- WARNING, CRITICAL, EMERGENCY
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "source" TEXT NOT NULL, -- Which service/component triggered alert
  "metric_data" JSONB,
  "status" TEXT NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, ACKNOWLEDGED, RESOLVED, AUTO_RESOLVED
  "auto_resolution_attempted" BOOLEAN NOT NULL DEFAULT false,
  "resolution_action" TEXT,
  "resolution_result" TEXT,
  "acknowledged_at" TIMESTAMP(3),
  "acknowledged_by" TEXT,
  "resolved_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "ai_system_alerts_status_idx" ON "ai_system_alerts"("status");
CREATE INDEX "ai_system_alerts_severity_idx" ON "ai_system_alerts"("severity");
CREATE INDEX "ai_system_alerts_created_at_idx" ON "ai_system_alerts"("created_at");

-- AI Error Recovery Logs
CREATE TABLE IF NOT EXISTS "ai_error_recoveries" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "error_type" TEXT NOT NULL,
  "error_message" TEXT NOT NULL,
  "error_stack" TEXT,
  "context" JSONB, -- Request details, user info, etc.
  "recovery_strategy" TEXT NOT NULL, -- RETRY, FALLBACK, CACHE, CIRCUIT_BREAKER
  "recovery_attempted" BOOLEAN NOT NULL DEFAULT false,
  "recovery_successful" BOOLEAN,
  "recovery_details" TEXT,
  "attempts" INTEGER NOT NULL DEFAULT 1,
  "user_notified" BOOLEAN NOT NULL DEFAULT false,
  "admin_notified" BOOLEAN NOT NULL DEFAULT false,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "resolved_at" TIMESTAMP(3)
);

CREATE INDEX "ai_error_recoveries_error_type_idx" ON "ai_error_recoveries"("error_type");
CREATE INDEX "ai_error_recoveries_recovery_successful_idx" ON "ai_error_recoveries"("recovery_successful");
CREATE INDEX "ai_error_recoveries_created_at_idx" ON "ai_error_recoveries"("created_at");

-- AI Fraud Detection
CREATE TABLE IF NOT EXISTS "ai_fraud_detections" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "user_id" TEXT,
  "order_id" TEXT,
  "detection_type" TEXT NOT NULL, -- PAYMENT_FRAUD, FAKE_ORDER, ACCOUNT_TAKEOVER, PROMO_ABUSE, MULTIPLE_ACCOUNTS
  "risk_score" DOUBLE PRECISION NOT NULL, -- 0-100
  "risk_level" TEXT NOT NULL, -- LOW, MEDIUM, HIGH, CRITICAL
  "indicators" JSONB NOT NULL, -- Array of fraud indicators found
  "ai_analysis" TEXT,
  "action_taken" TEXT, -- ALLOW, BLOCK, MANUAL_REVIEW, FLAG
  "is_confirmed_fraud" BOOLEAN,
  "admin_reviewed" BOOLEAN NOT NULL DEFAULT false,
  "reviewed_by" TEXT,
  "reviewed_at" TIMESTAMP(3),
  "review_notes" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT "ai_fraud_detections_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "ai_fraud_detections_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX "ai_fraud_detections_user_id_idx" ON "ai_fraud_detections"("user_id");
CREATE INDEX "ai_fraud_detections_order_id_idx" ON "ai_fraud_detections"("order_id");
CREATE INDEX "ai_fraud_detections_risk_level_idx" ON "ai_fraud_detections"("risk_level");
CREATE INDEX "ai_fraud_detections_created_at_idx" ON "ai_fraud_detections"("created_at");

-- AI Predictive Maintenance
CREATE TABLE IF NOT EXISTS "ai_predictive_alerts" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "prediction_type" TEXT NOT NULL, -- SERVICE_FAILURE, HIGH_LOAD, STORAGE_FULL, API_LIMIT
  "predicted_issue" TEXT NOT NULL,
  "confidence_score" DOUBLE PRECISION NOT NULL, -- 0-100
  "time_to_occurrence" INTEGER, -- minutes until predicted issue
  "recommended_actions" JSONB,
  "prevention_attempted" BOOLEAN NOT NULL DEFAULT false,
  "prevention_successful" BOOLEAN,
  "actual_occurred" BOOLEAN,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "occurred_at" TIMESTAMP(3)
);

CREATE INDEX "ai_predictive_alerts_prediction_type_idx" ON "ai_predictive_alerts"("prediction_type");
CREATE INDEX "ai_predictive_alerts_created_at_idx" ON "ai_predictive_alerts"("created_at");

-- AI Query Optimization Logs
CREATE TABLE IF NOT EXISTS "ai_query_optimizations" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "query_hash" TEXT NOT NULL,
  "original_query" TEXT NOT NULL,
  "optimized_query" TEXT,
  "execution_time_before" INTEGER, -- milliseconds
  "execution_time_after" INTEGER,
  "improvement_percentage" DOUBLE PRECISION,
  "optimization_strategy" TEXT,
  "applied" BOOLEAN NOT NULL DEFAULT false,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "ai_query_optimizations_query_hash_idx" ON "ai_query_optimizations"("query_hash");
CREATE INDEX "ai_query_optimizations_applied_idx" ON "ai_query_optimizations"("applied");

-- AI Auto-Scaling Events
CREATE TABLE IF NOT EXISTS "ai_scaling_events" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "event_type" TEXT NOT NULL, -- SCALE_UP, SCALE_DOWN
  "trigger" TEXT NOT NULL, -- HIGH_CPU, HIGH_MEMORY, HIGH_REQUESTS, LOW_LOAD
  "metric_value" DOUBLE PRECISION NOT NULL,
  "threshold_value" DOUBLE PRECISION NOT NULL,
  "action_taken" TEXT NOT NULL,
  "success" BOOLEAN NOT NULL DEFAULT true,
  "error_message" TEXT,
  "metadata" JSONB,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "ai_scaling_events_event_type_idx" ON "ai_scaling_events"("event_type");
CREATE INDEX "ai_scaling_events_created_at_idx" ON "ai_scaling_events"("created_at");

-- AI Analytics Dashboard Cache
CREATE TABLE IF NOT EXISTS "ai_analytics_cache" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "metric_key" TEXT NOT NULL UNIQUE,
  "metric_data" JSONB NOT NULL,
  "expires_at" TIMESTAMP(3) NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "ai_analytics_cache_expires_at_idx" ON "ai_analytics_cache"("expires_at");

-- AI Admin Commands History (Natural Language Interface)
CREATE TABLE IF NOT EXISTS "ai_admin_commands" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "admin_id" TEXT NOT NULL,
  "command_text" TEXT NOT NULL,
  "intent" TEXT NOT NULL, -- QUERY_DATA, UPDATE_STATUS, GENERATE_REPORT, etc.
  "parsed_params" JSONB,
  "executed_action" TEXT,
  "result" JSONB,
  "success" BOOLEAN NOT NULL DEFAULT true,
  "error_message" TEXT,
  "execution_time_ms" INTEGER,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT "ai_admin_commands_admin_id_fkey" FOREIGN KEY ("admin_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "ai_admin_commands_admin_id_idx" ON "ai_admin_commands"("admin_id");
CREATE INDEX "ai_admin_commands_created_at_idx" ON "ai_admin_commands"("created_at");
