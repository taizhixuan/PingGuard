// Domain Entity: User
export interface UserProps {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: 'ADMIN' | 'USER';
  createdAt: Date;
  updatedAt: Date;
}

export class User {
  private readonly _id: string;
  private _email: string;
  private _name: string;
  private readonly _passwordHash: string;
  private _role: 'ADMIN' | 'USER';
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  constructor(props: UserProps) {
    this._id = props.id;
    this._email = props.email;
    this._name = props.name;
    this._passwordHash = props.passwordHash;
    this._role = props.role;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  get id(): string {
    return this._id;
  }

  get email(): string {
    return this._email;
  }

  get name(): string {
    return this._name;
  }

  get passwordHash(): string {
    return this._passwordHash;
  }

  get role(): 'ADMIN' | 'USER' {
    return this._role;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  isAdmin(): boolean {
    return this._role === 'ADMIN';
  }

  updateProfile(profile: { email?: string; name?: string }): void {
    if (profile.email) this._email = profile.email;
    if (profile.name) this._name = profile.name;
    this._updatedAt = new Date();
  }

  toPublicJSON(): Omit<UserProps, 'passwordHash'> {
    return {
      id: this._id,
      email: this._email,
      name: this._name,
      role: this._role,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
    };
  }

  static create(props: Omit<UserProps, 'id' | 'createdAt' | 'updatedAt' | 'role'> & { role?: 'ADMIN' | 'USER' }): User {
    const now = new Date();
    return new User({
      ...props,
      role: props.role ?? 'USER',
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    });
  }
}
