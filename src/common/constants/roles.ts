export enum Role {
  CLIENT = 'CLIENT',
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
}

export const JWT_ROLES = {
  ADMINS: [Role.ADMIN, Role.SUPER_ADMIN],
  SUPER_ADMIN: [Role.SUPER_ADMIN],
  CLIENT: [Role.CLIENT],
  ANY_AUTHENTICATED: [Role.CLIENT, Role.ADMIN, Role.SUPER_ADMIN],
} as const;
