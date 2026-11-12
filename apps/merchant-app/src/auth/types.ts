import type { AccountRole } from '../roles/types';

export type SessionUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
};

export type Session = {
  role: AccountRole;
  user: SessionUser;
};
