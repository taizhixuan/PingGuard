// Domain Entity: HealthCheck
export interface HealthCheckProps {
  id: string;
  targetId: string;
  statusCode: number | null;
  latencyMs: number | null;
  healthy: boolean;
  error: string | null;
  checkedAt: Date;
}

export class HealthCheck {
  private readonly _id: string;
  private readonly _targetId: string;
  private readonly _statusCode: number | null;
  private readonly _latencyMs: number | null;
  private readonly _healthy: boolean;
  private readonly _error: string | null;
  private readonly _checkedAt: Date;

  constructor(props: HealthCheckProps) {
    this._id = props.id;
    this._targetId = props.targetId;
    this._statusCode = props.statusCode;
    this._latencyMs = props.latencyMs;
    this._healthy = props.healthy;
    this._error = props.error;
    this._checkedAt = props.checkedAt;
  }

  get id(): string {
    return this._id;
  }

  get targetId(): string {
    return this._targetId;
  }

  get statusCode(): number | null {
    return this._statusCode;
  }

  get latencyMs(): number | null {
    return this._latencyMs;
  }

  get healthy(): boolean {
    return this._healthy;
  }

  get error(): string | null {
    return this._error;
  }

  get checkedAt(): Date {
    return this._checkedAt;
  }

  toJSON(): HealthCheckProps {
    return {
      id: this._id,
      targetId: this._targetId,
      statusCode: this._statusCode,
      latencyMs: this._latencyMs,
      healthy: this._healthy,
      error: this._error,
      checkedAt: this._checkedAt,
    };
  }

  static create(props: Omit<HealthCheckProps, 'id' | 'checkedAt'>): HealthCheck {
    return new HealthCheck({
      ...props,
      id: crypto.randomUUID(),
      checkedAt: new Date(),
    });
  }
}
