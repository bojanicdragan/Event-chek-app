export interface Guest {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  company?: string;
  position?: string;
  status: GuestStatus;
  checkInTime?: string; // ISO string
}

export enum GuestStatus {
  PENDING = 'NA ČEKANJU',
  CHECKED_IN = 'PRISUTAN',
}

export interface StatData {
  name: string;
  value: number;
}
