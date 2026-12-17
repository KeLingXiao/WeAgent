import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongoSchema, Types, type HydratedDocument } from 'mongoose';

/// Markdown 段落与原件的对应位置，不重复保存正文。
@Schema({ _id: false, strict: 'throw' })
class DocumentLocation {
  /// Markdown 段落序号，从 1 开始
  @Prop({ type: MongoSchema.Types.Int32, required: true, validate: (value: number) => value >= 1 })
  paragraph!: number;

  /// 对应 PDF 页码，从 1 开始，Markdown 原件省略
  @Prop({ type: MongoSchema.Types.Int32, validate: (value: number) => value >= 1 })
  page?: number;

  /// 从外层到内层的标题路径，无标题时为空数组
  @Prop({ type: [String], default: [] })
  headingPath!: string[];
}

/// 解析元数据，用于复现解析结果和排查定位问题。
@Schema({ _id: false, strict: 'throw' })
class DocumentMetadata {
  /// 生成 Markdown 的解析器名称
  @Prop({ type: String, required: true })
  parser!: string;

  /// 本次使用的解析器版本
  @Prop({ type: String, required: true })
  parserVersion!: string;

  /// PDF 总页数，Markdown 原件省略
  @Prop({ type: MongoSchema.Types.Int32, validate: (value: number) => value >= 1 })
  pageCount?: number;

  /// Markdown 正文段落总数
  @Prop({ type: MongoSchema.Types.Int32, required: true, validate: (value: number) => value >= 0 })
  paragraphCount!: number;

  /// 已外置到对象存储的图片数量
  @Prop({ type: MongoSchema.Types.Int32, required: true, validate: (value: number) => value >= 0 })
  imageCount!: number;

  /// 识别出的主要语言，例如 zh-CN，无法识别时省略
  @Prop({ type: String })
  language?: string;
}

/// 每个 PostgreSQL 文档版本独占一份正文，权限和审核状态由 PostgreSQL 管理。
@Schema({ collection: 'kh_document_content', timestamps: true, versionKey: false, strict: 'throw' })
export class DocumentContent {
  /// PostgreSQL kh_document_version.content_id 预分配的 ObjectId，重试沿用原值
  @Prop({ type: MongoSchema.Types.ObjectId, required: true, immutable: true })
  _id!: Types.ObjectId;

  /// kh_document.id 的十进制字符串，避免 bigint 转为 JS 数字后丢失精度
  @Prop({ type: String, required: true, immutable: true, match: /^[1-9]\d*$/ })
  documentId!: string;

  /// kh_document_version.id 的十进制字符串，同一版本只允许一条正文
  @Prop({ type: String, required: true, immutable: true, match: /^[1-9]\d*$/ })
  versionId!: string;

  /// 完整 Markdown 正文，图片仅保存需鉴权的应用内链接
  @Prop({ type: String, required: true })
  markdown!: string;

  /// Markdown 的 UTF-8 字节计算出的 SHA-256，与审核记录和版本表核对
  @Prop({ type: String, required: true, match: /^[a-f0-9]{64}$/ })
  contentHash!: string;

  /// 段落到原件的定位映射，供引用回跳
  @Prop({ type: [SchemaFactory.createForClass(DocumentLocation)], default: [] })
  locations!: DocumentLocation[];

  /// 解析器信息及原文统计
  @Prop({ type: SchemaFactory.createForClass(DocumentMetadata), required: true })
  metadata!: DocumentMetadata;

  /// 集合结构版本，从 1 开始，与业务文档版本号相互独立
  @Prop({
    type: MongoSchema.Types.Int32,
    required: true,
    default: 1,
    validate: (value: number) => value >= 1,
  })
  schemaVersion!: number;

  /// 首次写入时间，由 timestamps 自动维护
  createdAt!: Date;

  /// 正文最后更新时间，由 timestamps 自动维护
  updatedAt!: Date;
}

export type DocumentContentDocument = HydratedDocument<DocumentContent>;
export const DocumentContentSchema = SchemaFactory.createForClass(DocumentContent);

DocumentContentSchema.index(
  { versionId: 1 },
  { unique: true, name: 'uq_document_content_version' },
);
DocumentContentSchema.index({ documentId: 1 }, { name: 'idx_document_content_document' });
