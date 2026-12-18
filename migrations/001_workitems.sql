-- @up
CREATE TABLE IF NOT EXISTS plugin_workitems_plugin__items (
  id TEXT PRIMARY KEY,
  item_key TEXT NOT NULL,
  project_name TEXT NOT NULL DEFAULT 'default',
  type TEXT NOT NULL DEFAULT 'Task',
  title TEXT NOT NULL,
  description_md TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Backlog',
  priority TEXT NOT NULL DEFAULT 'Medium',
  assignee_id TEXT NOT NULL DEFAULT '',
  assignee_name TEXT NOT NULL DEFAULT '',
  reporter_id TEXT NOT NULL DEFAULT 'user',
  parent_key TEXT NOT NULL DEFAULT '',
  labels_json TEXT NOT NULL DEFAULT '[]',
  conversation_id TEXT NOT NULL DEFAULT '',
  external_ref_json TEXT NOT NULL DEFAULT '{}',
  version INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_plugin_workitems_plugin__items_proj_key
  ON plugin_workitems_plugin__items (project_name, item_key);

CREATE INDEX IF NOT EXISTS idx_plugin_workitems_plugin__items_proj_status
  ON plugin_workitems_plugin__items (project_name, status);

CREATE TABLE IF NOT EXISTS plugin_workitems_plugin__comments (
  id TEXT PRIMARY KEY,
  item_key TEXT NOT NULL,
  author_id TEXT NOT NULL DEFAULT 'user',
  author_name TEXT NOT NULL DEFAULT 'You',
  body_md TEXT NOT NULL,
  exchange_id TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_plugin_workitems_plugin__comments_item
  ON plugin_workitems_plugin__comments (item_key, created_at);

CREATE TABLE IF NOT EXISTS plugin_workitems_plugin__transitions (
  id TEXT PRIMARY KEY,
  item_key TEXT NOT NULL,
  from_status TEXT NOT NULL,
  to_status TEXT NOT NULL,
  actor_id TEXT NOT NULL DEFAULT 'user',
  exchange_id TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_plugin_workitems_plugin__trans_item
  ON plugin_workitems_plugin__transitions (item_key, created_at);

CREATE TABLE IF NOT EXISTS plugin_workitems_plugin__counters (
  project_name TEXT PRIMARY KEY,
  next_n INTEGER NOT NULL DEFAULT 1
);

-- @down
DROP TABLE IF EXISTS plugin_workitems_plugin__counters;
DROP INDEX IF EXISTS idx_plugin_workitems_plugin__trans_item;
DROP TABLE IF EXISTS plugin_workitems_plugin__transitions;
DROP INDEX IF EXISTS idx_plugin_workitems_plugin__comments_item;
DROP TABLE IF EXISTS plugin_workitems_plugin__comments;
DROP INDEX IF EXISTS idx_plugin_workitems_plugin__items_proj_status;
DROP INDEX IF EXISTS idx_plugin_workitems_plugin__items_proj_key;
DROP TABLE IF EXISTS plugin_workitems_plugin__items;
