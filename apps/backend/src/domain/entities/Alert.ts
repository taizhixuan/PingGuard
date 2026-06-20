// Domain Entity: Alert
import type { AlertType, AlertStatus } from '@pingguard/shared';

export interface AlertProps {
  id: string;
  targetId: string;
  userId: string;
  type: AlertType;
  message: string;
  metadata: Record<string, unknown>;
  status: AlertStatus;
  sentAt: Date;
  acknowledgedAt: Date | null;
  acknowledgedBy: string | null;
}

export class Alert {
  private readonly _id: string;
  private readonly _targetId: string;
  private readonly _userId: string;
  private readonly _type: AlertType;
  private readonly _message: string;
  private readonly _metadata: Record<string, unknown>;
  private _status: AlertStatus;
  private readonly _sentAt: Date;
  private _acknowledgedAt: Date | null;
  private _acknowledgedBy: string | null;

  constructor(props: AlertProps) {
    this._id = props.id;
    this._targetId = props.targetId;
    this._userId = props.userId;
    this._type = props.type;
    this._message = props.message;
    this._metadata = props.metadata;
    this._status = props.status;
    this._sentAt = props.sentAt;
    this._acknowledgedAt = props.acknowledgedAt;
    this._acknowledgedBy = props.acknowledgedBy;
  }

  get id(): string {
    return this._id;
  }

  get targetId(): string {
    return this._targetId;
  }

  get userId(): string {
    return this._userId;
  }

  get type(): AlertType {
    return this._type;
  }

  get message(): string {
    return this._message;
  }

  get metadata(): Record<string, unknown> {
    return this._metadata;
  }

  get status(): AlertStatus {
    return this._status;
  }

  get sentAt(): Date {
    return this._sentAt;
  }

  get acknowledgedAt(): Date | null {
    return this._acknowledgedAt;
  }

  get acknowledgedBy(): string | null {
    return this._acknowledgedBy;
  }

  acknowledge(acknowledgedBy: string): void {
    if (this._status === 'RESOLVED') {
      throw new Error('Cannot acknowledge a resolved alert');
    }
    this._status = 'ACKNOWLEDGED';
    this._acknowledgedAt = new Date();
    this._acknowledgedBy = acknowledgedBy;
  }

  resolve(): void {
    this._status = 'RESOLVED';
  }

  isPending(): boolean {
    return this._status === 'PENDING';
  }

  toJSON(): AlertProps {
    return {
      id: this._id,
      targetId: this._targetId,
      userId: this._userId,
      type: this._type,
      message: this._message,
      metadata: this._metadata,
      status: this._status,
      sentAt: this._sentAt,
      acknowledgedAt: this._acknowledgedAt,
      acknowledgedBy: this._acknowledgedBy,
    };
  }

  static create(props: Omit<AlertProps, 'id' | 'status' | 'sentAt' | 'acknowledgedAt' | 'acknowledgedBy' | 'metadata'> & { metadata?: Record<string, unknown> }): Alert {
    return new Alert({
      ...props,
      metadata: props.metadata ?? {},
      id: crypto.randomUUID(),
      status: 'PENDING',
      sentAt: new Date(),
      acknowledgedAt: null,
      acknowledgedBy: null,
    });
  }
}
