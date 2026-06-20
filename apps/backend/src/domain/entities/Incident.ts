// Domain Entity: Incident
export interface IncidentProps {
  id: string;
  targetId: string;
  startedAt: Date;
  endedAt: Date | null;
  durationSeconds: number | null;
}

export class Incident {
  private readonly _id: string;
  private readonly _targetId: string;
  private readonly _startedAt: Date;
  private _endedAt: Date | null;
  private _durationSeconds: number | null;

  constructor(props: IncidentProps) {
    this._id = props.id;
    this._targetId = props.targetId;
    this._startedAt = props.startedAt;
    this._endedAt = props.endedAt;
    this._durationSeconds = props.durationSeconds;
  }

  get id(): string {
    return this._id;
  }

  get targetId(): string {
    return this._targetId;
  }

  get startedAt(): Date {
    return this._startedAt;
  }

  get endedAt(): Date | null {
    return this._endedAt;
  }

  get durationSeconds(): number | null {
    return this._durationSeconds;
  }

  end(endedAt: Date): void {
    if (this._endedAt !== null) {
      throw new Error('Incident already ended');
    }
    this._endedAt = endedAt;
    this._durationSeconds = Math.round((endedAt.getTime() - this._startedAt.getTime()) / 1000);
  }

  toJSON(): IncidentProps {
    return {
      id: this._id,
      targetId: this._targetId,
      startedAt: this._startedAt,
      endedAt: this._endedAt,
      durationSeconds: this._durationSeconds,
    };
  }

  static create(targetId: string): Incident {
    return new Incident({
      id: crypto.randomUUID(),
      targetId,
      startedAt: new Date(),
      endedAt: null,
      durationSeconds: null,
    });
  }
}
