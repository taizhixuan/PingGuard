// Domain Entity: Target
import type { HttpMethod, TargetStatus } from '@pingguard/shared';

export interface TargetProps {
  id: string;
  userId: string;
  name: string;
  url: string;
  method: HttpMethod;
  headers: Record<string, string> | null;
  maxLatency: number;
  maxCertExpiryDays: number;
  certExpiresAt: Date | null;
  checkIntervalSeconds: number | null;
  expectedStatusMin: number | null;
  expectedStatusMax: number | null;
  bodyKeyword: string | null;
  lastCheckedAt: Date | null;
  enabled: boolean;
  status: TargetStatus;
  consecutiveFailures: number;
  regions: string[];
  createdAt: Date;
  updatedAt: Date;
}

export class Target {
  private readonly _id: string;
  private readonly _userId: string;
  private _name: string;
  private _url: string;
  private _method: HttpMethod;
  private _headers: Record<string, string> | null;
  private _maxLatency: number;
  private _maxCertExpiryDays: number;
  private _certExpiresAt: Date | null;
  private _checkIntervalSeconds: number | null;
  private _expectedStatusMin: number | null;
  private _expectedStatusMax: number | null;
  private _bodyKeyword: string | null;
  private _lastCheckedAt: Date | null;
  private _enabled: boolean;
  private _status: TargetStatus;
  private _consecutiveFailures: number;
  private _regions: string[];
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  constructor(props: TargetProps) {
    this._id = props.id;
    this._userId = props.userId;
    this._name = props.name;
    this._url = props.url;
    this._method = props.method;
    this._headers = props.headers;
    this._maxLatency = props.maxLatency;
    this._maxCertExpiryDays = props.maxCertExpiryDays;
    this._certExpiresAt = props.certExpiresAt;
    this._checkIntervalSeconds = props.checkIntervalSeconds;
    this._expectedStatusMin = props.expectedStatusMin;
    this._expectedStatusMax = props.expectedStatusMax;
    this._bodyKeyword = props.bodyKeyword;
    this._lastCheckedAt = props.lastCheckedAt;
    this._enabled = props.enabled;
    this._status = props.status;
    this._consecutiveFailures = props.consecutiveFailures;
    this._regions = props.regions;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  get id(): string {
    return this._id;
  }

  get userId(): string {
    return this._userId;
  }

  get name(): string {
    return this._name;
  }

  get url(): string {
    return this._url;
  }

  get method(): HttpMethod {
    return this._method;
  }

  get headers(): Record<string, string> | null {
    return this._headers;
  }

  get maxLatency(): number {
    return this._maxLatency;
  }

  get maxCertExpiryDays(): number {
    return this._maxCertExpiryDays;
  }

  get certExpiresAt(): Date | null {
    return this._certExpiresAt;
  }

  setCertExpiry(date: Date | null): void {
    this._certExpiresAt = date;
    this._updatedAt = new Date();
  }

  get checkIntervalSeconds(): number | null {
    return this._checkIntervalSeconds;
  }

  get expectedStatusMin(): number | null {
    return this._expectedStatusMin;
  }

  get expectedStatusMax(): number | null {
    return this._expectedStatusMax;
  }

  get bodyKeyword(): string | null {
    return this._bodyKeyword;
  }

  get lastCheckedAt(): Date | null {
    return this._lastCheckedAt;
  }

  markChecked(): void {
    this._lastCheckedAt = new Date();
  }

  get enabled(): boolean {
    return this._enabled;
  }

  get status(): TargetStatus {
    return this._status;
  }

  get consecutiveFailures(): number {
    return this._consecutiveFailures;
  }

  get regions(): string[] {
    return this._regions;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  updateName(name: string): void {
    this._name = name;
    this._updatedAt = new Date();
  }

  updateUrl(url: string): void {
    this._url = url;
    this._updatedAt = new Date();
  }

  updateConfig(config: Partial<{
    method: HttpMethod;
    headers: Record<string, string> | null;
    maxLatency: number;
    maxCertExpiryDays: number;
    enabled: boolean;
    checkIntervalSeconds: number | null;
    expectedStatusMin: number | null;
    expectedStatusMax: number | null;
    bodyKeyword: string | null;
  }>): void {
    if (config.method !== undefined) this._method = config.method;
    if (config.headers !== undefined) this._headers = config.headers;
    if (config.maxLatency !== undefined) this._maxLatency = config.maxLatency;
    if (config.maxCertExpiryDays !== undefined) this._maxCertExpiryDays = config.maxCertExpiryDays;
    if (config.enabled !== undefined) this._enabled = config.enabled;
    if (config.checkIntervalSeconds !== undefined) this._checkIntervalSeconds = config.checkIntervalSeconds;
    if (config.expectedStatusMin !== undefined) this._expectedStatusMin = config.expectedStatusMin;
    if (config.expectedStatusMax !== undefined) this._expectedStatusMax = config.expectedStatusMax;
    if (config.bodyKeyword !== undefined) this._bodyKeyword = config.bodyKeyword;
    this._updatedAt = new Date();
  }

  markUp(): void {
    this._status = 'UP';
    this._consecutiveFailures = 0;
    this._updatedAt = new Date();
  }

  markDown(): void {
    this._status = 'DOWN';
    this._updatedAt = new Date();
  }

  incrementFailures(): void {
    this._consecutiveFailures += 1;
    this._updatedAt = new Date();
  }

  toJSON(): TargetProps {
    return {
      id: this._id,
      userId: this._userId,
      name: this._name,
      url: this._url,
      method: this._method,
      headers: this._headers,
      maxLatency: this._maxLatency,
      maxCertExpiryDays: this._maxCertExpiryDays,
      certExpiresAt: this._certExpiresAt,
      checkIntervalSeconds: this._checkIntervalSeconds,
      expectedStatusMin: this._expectedStatusMin,
      expectedStatusMax: this._expectedStatusMax,
      bodyKeyword: this._bodyKeyword,
      lastCheckedAt: this._lastCheckedAt,
      enabled: this._enabled,
      status: this._status,
      consecutiveFailures: this._consecutiveFailures,
      regions: this._regions,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
    };
  }

  static create(
    props: Omit<
      TargetProps,
      | 'id'
      | 'status'
      | 'consecutiveFailures'
      | 'certExpiresAt'
      | 'lastCheckedAt'
      | 'createdAt'
      | 'updatedAt'
      | 'checkIntervalSeconds'
      | 'expectedStatusMin'
      | 'expectedStatusMax'
      | 'bodyKeyword'
    > &
      Partial<
        Pick<
          TargetProps,
          'checkIntervalSeconds' | 'expectedStatusMin' | 'expectedStatusMax' | 'bodyKeyword'
        >
      >,
  ): Target {
    const now = new Date();
    return new Target({
      ...props,
      checkIntervalSeconds: props.checkIntervalSeconds ?? null,
      expectedStatusMin: props.expectedStatusMin ?? null,
      expectedStatusMax: props.expectedStatusMax ?? null,
      bodyKeyword: props.bodyKeyword ?? null,
      id: crypto.randomUUID(),
      status: 'PENDING',
      consecutiveFailures: 0,
      certExpiresAt: null,
      lastCheckedAt: null,
      createdAt: now,
      updatedAt: now,
    });
  }
}
