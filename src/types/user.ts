export interface InvitedUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  state: string;
  role: 'Ambassador' | 'Seller';
  inviteToken: string;
  status: 'Pending' | 'Accepted';
  dateInvited: string;
} 