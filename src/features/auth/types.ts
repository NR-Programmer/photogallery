export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
};

export type RegisterResult = {
  requiresEmailConfirmation: boolean;
};
