-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "kh_library" (
    "id" BIGINT GENERATED ALWAYS AS IDENTITY,
    "code" VARCHAR(64) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "created_by" BIGINT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kh_library_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kh_document" (
    "id" BIGINT GENERATED ALWAYS AS IDENTITY,
    "library_id" BIGINT NOT NULL,
    "code" VARCHAR(100) NOT NULL,
    "current_version_id" BIGINT,
    "latest_version_no" INTEGER NOT NULL DEFAULT 0,
    "created_by" BIGINT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ(3),

    CONSTRAINT "kh_document_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kh_document_version" (
    "id" BIGINT GENERATED ALWAYS AS IDENTITY,
    "document_id" BIGINT NOT NULL,
    "content_id" VARCHAR(24) NOT NULL,
    "version_no" INTEGER NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "summary" TEXT,
    "source_type" TEXT NOT NULL,
    "content_hash" CHAR(64),
    "content_size" BIGINT,
    "content_status" TEXT NOT NULL DEFAULT 'pending',
    "review_status" TEXT NOT NULL DEFAULT 'draft',
    "index_status" TEXT NOT NULL DEFAULT 'pending',
    "index_generation" INTEGER NOT NULL DEFAULT 1,
    "submitted_at" TIMESTAMPTZ(3),
    "published_at" TIMESTAMPTZ(3),
    "approved_by" BIGINT,
    "created_by" BIGINT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kh_document_version_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kh_document_review" (
    "id" BIGINT GENERATED ALWAYS AS IDENTITY,
    "version_id" BIGINT NOT NULL,
    "reviewer_id" BIGINT NOT NULL,
    "decision" TEXT NOT NULL,
    "comment" TEXT,
    "content_hash" CHAR(64) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kh_document_review_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kh_document_asset" (
    "id" BIGINT GENERATED ALWAYS AS IDENTITY,
    "version_id" BIGINT NOT NULL,
    "asset_type" TEXT NOT NULL,
    "file_name" VARCHAR(255) NOT NULL,
    "mime_type" VARCHAR(128) NOT NULL,
    "file_size" BIGINT NOT NULL,
    "checksum" CHAR(64) NOT NULL,
    "storage_type" TEXT NOT NULL,
    "bucket" VARCHAR(128),
    "object_key" TEXT NOT NULL,
    "created_by" BIGINT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kh_document_asset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kh_index_task" (
    "id" BIGINT GENERATED ALWAYS AS IDENTITY,
    "version_id" BIGINT NOT NULL,
    "step" TEXT NOT NULL,
    "generation" INTEGER NOT NULL DEFAULT 1,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "content_hash" CHAR(64),
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "max_attempts" INTEGER NOT NULL DEFAULT 3,
    "next_retry_at" TIMESTAMPTZ(3),
    "lease_until" TIMESTAMPTZ(3),
    "lease_token" UUID,
    "error_code" VARCHAR(100),
    "error_message" TEXT,
    "started_at" TIMESTAMPTZ(3),
    "finished_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kh_index_task_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "kh_library_code_key" ON "kh_library"("code");

-- CreateIndex
CREATE UNIQUE INDEX "kh_document_id_current_version_id_key" ON "kh_document"("id", "current_version_id");

-- CreateIndex
CREATE UNIQUE INDEX "kh_document_version_content_id_key" ON "kh_document_version"("content_id");

-- CreateIndex
CREATE INDEX "kh_document_version_review_status_created_at_id_idx" ON "kh_document_version"("review_status", "created_at", "id");

-- CreateIndex
CREATE INDEX "kh_document_version_created_by_created_at_id_idx" ON "kh_document_version"("created_by", "created_at", "id");

-- CreateIndex
CREATE UNIQUE INDEX "kh_document_version_document_id_version_no_key" ON "kh_document_version"("document_id", "version_no");

-- CreateIndex
CREATE UNIQUE INDEX "kh_document_version_document_id_id_key" ON "kh_document_version"("document_id", "id");

-- CreateIndex
CREATE INDEX "kh_document_review_version_id_created_at_id_idx" ON "kh_document_review"("version_id", "created_at", "id");

-- CreateIndex
CREATE INDEX "kh_document_review_reviewer_id_created_at_id_idx" ON "kh_document_review"("reviewer_id", "created_at", "id");

-- CreateIndex
CREATE UNIQUE INDEX "kh_document_asset_object_key_key" ON "kh_document_asset"("object_key");

-- CreateIndex
CREATE INDEX "kh_document_asset_version_id_asset_type_idx" ON "kh_document_asset"("version_id", "asset_type");

-- CreateIndex
CREATE INDEX "kh_index_task_status_next_retry_at_id_idx" ON "kh_index_task"("status", "next_retry_at", "id");

-- CreateIndex
CREATE INDEX "kh_index_task_status_lease_until_id_idx" ON "kh_index_task"("status", "lease_until", "id");

-- CreateIndex
CREATE UNIQUE INDEX "kh_index_task_version_id_step_generation_key" ON "kh_index_task"("version_id", "step", "generation");

-- AddForeignKey
ALTER TABLE "kh_document" ADD CONSTRAINT "kh_document_library_id_fkey" FOREIGN KEY ("library_id") REFERENCES "kh_library"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kh_document" ADD CONSTRAINT "kh_document_id_current_version_id_fkey" FOREIGN KEY ("id", "current_version_id") REFERENCES "kh_document_version"("document_id", "id") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "kh_document_version" ADD CONSTRAINT "kh_document_version_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "kh_document"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kh_document_review" ADD CONSTRAINT "kh_document_review_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "kh_document_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kh_document_asset" ADD CONSTRAINT "kh_document_asset_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "kh_document_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kh_index_task" ADD CONSTRAINT "kh_index_task_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "kh_document_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- 有效文档编号在库内唯一，列表按不可变时间和主键进行游标分页。
CREATE UNIQUE INDEX uq_kh_document_library_code ON kh_document (library_id, code)
    WHERE deleted_at IS NULL;
CREATE INDEX idx_kh_document_library_created_id ON kh_document (library_id, created_at DESC, id DESC)
    WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX uq_kh_document_asset_original ON kh_document_asset (version_id)
    WHERE asset_type = 'original';

ALTER TABLE kh_library ADD CONSTRAINT chk_library_status CHECK (status IN ('active', 'disabled'));
ALTER TABLE kh_document ADD CONSTRAINT chk_document_version_no CHECK (latest_version_no >= 0);

-- 审核通过后才允许构建索引。发布时还需在事务内校验现行版本指针和代次。
ALTER TABLE kh_document_version
    ADD CONSTRAINT chk_version_content_id CHECK (content_id ~ '^[0-9a-f]{24}$'),
    ADD CONSTRAINT chk_version_numbers CHECK (version_no > 0 AND index_generation > 0 AND content_size >= 0),
    ADD CONSTRAINT chk_version_source CHECK (source_type IN ('markdown', 'pdf')),
    ADD CONSTRAINT chk_version_content_status CHECK (content_status IN ('pending', 'processing', 'ready', 'failed')),
    ADD CONSTRAINT chk_version_review_status CHECK (review_status IN ('draft', 'pending', 'approved', 'rejected')),
    ADD CONSTRAINT chk_version_index_status CHECK (index_status IN ('pending', 'processing', 'ready', 'failed')),
    ADD CONSTRAINT chk_version_ready CHECK (content_status <> 'ready' OR
        (content_hash IS NOT NULL AND content_hash ~ '^[0-9a-f]{64}$' AND content_size IS NOT NULL)),
    ADD CONSTRAINT chk_version_submission CHECK (review_status = 'draft' OR content_status = 'ready'),
    ADD CONSTRAINT chk_version_approval CHECK (review_status <> 'approved' OR approved_by IS NOT NULL),
    ADD CONSTRAINT chk_version_index_permission CHECK (index_status = 'pending' OR review_status = 'approved'),
    ADD CONSTRAINT chk_version_published CHECK (published_at IS NULL OR index_status = 'ready');

ALTER TABLE kh_document_review
    ADD CONSTRAINT chk_review_decision CHECK (decision IN ('approved', 'rejected')),
    ADD CONSTRAINT chk_review_hash CHECK (content_hash ~ '^[0-9a-f]{64}$'),
    ADD CONSTRAINT chk_review_reason CHECK (decision <> 'rejected' OR NULLIF(btrim(comment), '') IS NOT NULL);

ALTER TABLE kh_document_asset
    ADD CONSTRAINT chk_asset_type CHECK (asset_type IN ('original', 'image', 'attachment')),
    ADD CONSTRAINT chk_asset_storage CHECK ((storage_type = 'local' AND bucket IS NULL)
        OR (storage_type = 'rustfs' AND NULLIF(btrim(bucket), '') IS NOT NULL)),
    ADD CONSTRAINT chk_asset_size CHECK (file_size > 0),
    ADD CONSTRAINT chk_asset_checksum CHECK (checksum ~ '^[0-9a-f]{64}$');

ALTER TABLE kh_index_task
    ADD CONSTRAINT chk_task_step CHECK (step IN ('parse', 'chunk', 'fulltext', 'embedding')),
    ADD CONSTRAINT chk_task_status CHECK (status IN ('pending', 'running', 'succeeded', 'retrying', 'failed')),
    ADD CONSTRAINT chk_task_attempts CHECK (generation > 0 AND max_attempts > 0 AND attempts BETWEEN 0 AND max_attempts);
