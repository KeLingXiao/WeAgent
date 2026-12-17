export interface IIdentityService {
  getAccountById(userId: string): void;

  getAccountsByIds(userIds: string[]): void;

  getUserRoles(userId: string): void;

  getUserDepartments(userId: string): void;

  isAccountActive(userId: string): void;
}
