export type UserRole = "user" | "admin";

export type UserProfile = {
  uid: string;
  name: string;
  email: string;
  mobile: string;
  parentMobile: string;
  photoUrl: string | null;
  role: UserRole;
  canViewIdDocs: boolean;
  fcmTokens: string[];
  createdAt: string;
  updatedAt: string;
};
