BEGIN;

-- CreateTable
CREATE TABLE "kh_user" (
    "id" BIGINT GENERATED ALWAYS AS IDENTITY,
    "email" VARCHAR(254) NOT NULL,
    "email_verified_at" TIMESTAMPTZ(3),
    "password_changed_at" TIMESTAMPTZ(3),
    "password_hash" VARCHAR(255) NOT NULL,
    "display_name" VARCHAR(100),
    "status" TEXT NOT NULL DEFAULT 'pending',
    "last_login_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kh_user_pkey" PRIMARY KEY ("id")
);

-- 每个账号同一用途最多保留一条链接，重发时替换令牌摘要。
CREATE TABLE kh_email_token (
    user_id BIGINT NOT NULL REFERENCES kh_user(id) ON DELETE CASCADE ON UPDATE CASCADE,
    purpose TEXT NOT NULL CHECK (purpose IN ('activate', 'reset_password')),
    token_hash CHAR(64) NOT NULL CHECK (token_hash ~ '^[0-9a-f]{64}$'),
    expires_at TIMESTAMPTZ(3) NOT NULL,
    created_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, purpose)
);
CREATE UNIQUE INDEX kh_email_token_token_hash_key ON kh_email_token(token_hash);

-- CreateTable
CREATE TABLE "kh_role" (
    "id" BIGINT GENERATED ALWAYS AS IDENTITY,
    "role_code" VARCHAR(64) NOT NULL,
    "role_name" VARCHAR(50) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kh_role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kh_permission" (
    "id" BIGINT GENERATED ALWAYS AS IDENTITY,
    "permission_code" VARCHAR(100) NOT NULL,
    "permission_name" VARCHAR(50) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kh_permission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kh_user_role" (
    "user_id" BIGINT NOT NULL,
    "role_id" BIGINT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kh_user_role_pkey" PRIMARY KEY ("user_id","role_id")
);

-- CreateTable
CREATE TABLE "kh_role_permission" (
    "role_id" BIGINT NOT NULL,
    "permission_id" BIGINT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kh_role_permission_pkey" PRIMARY KEY ("role_id","permission_id")
);

-- CreateTable
CREATE TABLE "kh_library_grant" (
    "user_id" BIGINT NOT NULL,
    "library_id" BIGINT NOT NULL,
    "permission" TEXT NOT NULL,
    "granted_by" BIGINT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kh_library_grant_pkey" PRIMARY KEY ("user_id","library_id","permission")
);

-- CreateIndex
CREATE UNIQUE INDEX "kh_user_email_key" ON "kh_user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "kh_role_role_code_key" ON "kh_role"("role_code");

-- CreateIndex
CREATE UNIQUE INDEX "kh_permission_permission_code_key" ON "kh_permission"("permission_code");

-- CreateIndex
CREATE INDEX "kh_user_role_role_id_user_id_idx" ON "kh_user_role"("role_id", "user_id");

-- CreateIndex
CREATE INDEX "kh_role_permission_permission_id_role_id_idx" ON "kh_role_permission"("permission_id", "role_id");

-- CreateIndex
CREATE INDEX "kh_library_grant_library_id_permission_user_id_idx" ON "kh_library_grant"("library_id", "permission", "user_id");

-- CreateIndex
CREATE INDEX "kh_library_grant_granted_by_idx" ON "kh_library_grant"("granted_by");

-- AddForeignKey
ALTER TABLE "kh_user_role" ADD CONSTRAINT "kh_user_role_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "kh_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kh_user_role" ADD CONSTRAINT "kh_user_role_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "kh_role"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kh_role_permission" ADD CONSTRAINT "kh_role_permission_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "kh_role"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kh_role_permission" ADD CONSTRAINT "kh_role_permission_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "kh_permission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kh_library_grant" ADD CONSTRAINT "kh_library_grant_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "kh_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kh_library_grant" ADD CONSTRAINT "kh_library_grant_granted_by_fkey" FOREIGN KEY ("granted_by") REFERENCES "kh_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kh_library_grant" ADD CONSTRAINT "kh_library_grant_library_id_fkey" FOREIGN KEY ("library_id") REFERENCES "kh_library"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kh_library" ADD CONSTRAINT "kh_library_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "kh_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kh_document" ADD CONSTRAINT "kh_document_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "kh_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kh_document_version" ADD CONSTRAINT "kh_document_version_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "kh_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kh_document_version" ADD CONSTRAINT "kh_document_version_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "kh_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kh_document_review" ADD CONSTRAINT "kh_document_review_reviewer_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "kh_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kh_document_asset" ADD CONSTRAINT "kh_document_asset_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "kh_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
-- 角色只提供操作能力，授权范围由 kh_library_grant 单独记录。
ALTER TABLE kh_user
    ADD CONSTRAINT chk_user_email CHECK (email = lower(email) AND email ~ '^[^[:space:]@]+@[^[:space:]@]+$'),
    ADD CONSTRAINT chk_user_status CHECK (
        (status = 'pending' AND email_verified_at IS NULL)
        OR (status = 'active' AND email_verified_at IS NOT NULL)
        OR status = 'disabled'
    );
ALTER TABLE kh_library_grant ADD CONSTRAINT chk_library_grant_permission
    CHECK (permission IN ('read', 'write', 'review'));

INSERT INTO kh_role (role_code, role_name) VALUES
    ('employee', '普通员工'),
    ('contributor', '知识贡献者'),
    ('knowledge_admin', '知识管理员'),
    ('system_admin', '系统管理员');

-- 仅为本次迁移预置的权限分组，后续新增权限不会自动授予任何角色。
WITH catalog (code, name, permission_group) AS (
    VALUES
        ('library:list', '查看知识库列表', 'portal'),
        ('document:read', '浏览文档与原文', 'portal'),
        ('document:download', '下载原件', 'portal'),
        ('search:query', '检索知识', 'portal'),
        ('qa:ask', '发起问答', 'portal'),
        ('qa:history', '查看本人问答历史', 'portal'),
        ('feedback:submit', '提交反馈并跟踪结果', 'portal'),
        ('document:upload', '上传新文档', 'contribution'),
        ('document:revise', '编辑草稿与创建修订', 'contribution'),
        ('document:submit', '提交审核', 'contribution'),
        ('document:review', '审核文档', 'management'),
        ('document:history', '追溯文档历史', 'management'),
        ('index_task:read', '查看处理任务', 'management'),
        ('index_task:retry', '重试失败任务', 'management'),
        ('feedback:handle', '处理知识反馈', 'management'),
        ('role:assign', '调整用户角色', 'system'),
        ('library:grant', '授予知识库权限', 'system'),
        ('library:revoke', '撤销知识库权限', 'system')
), created AS (
    INSERT INTO kh_permission (permission_code, permission_name)
    SELECT code, name FROM catalog
    RETURNING id, permission_code
), defaults (role_code, permission_group) AS (
    VALUES
        ('employee', 'portal'),
        ('contributor', 'portal'),
        ('contributor', 'contribution'),
        ('knowledge_admin', 'portal'),
        ('knowledge_admin', 'contribution'),
        ('knowledge_admin', 'management'),
        ('system_admin', 'system')
)
INSERT INTO kh_role_permission (role_id, permission_id)
SELECT r.id, p.id
FROM defaults d
JOIN kh_role r ON r.role_code = d.role_code
JOIN catalog c ON c.permission_group = d.permission_group
JOIN created p ON p.permission_code = c.code;

COMMIT;
