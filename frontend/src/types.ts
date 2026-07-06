export type TestLeaderboardRow = { name: string; score: number };

export type UserRole = "admin" | "teacher" | "user";

export type User = {
  id: string;
  fullName: string;
  email?: string;
  role: UserRole;
  phone?: string;
  username?: string;
  avatar?: string;
};

export type Item = Record<string, any> & { _id: string };

export type ChatState = { _id?: string; messages: { from: string; text: string }[] };

export type TestQuestion = {
  text: string;
  answers: string[];
  correctAnswerIndex: number;
  points?: number;
  usePoints?: boolean;
};

export type TestItem = {
  _id: string;
  owner?: { _id: string; fullName?: string; email?: string; role?: UserRole };
  grade: string;
  subject: string;
  title: string;
  maxScore?: number;
  /** Agar "en" bo'lsa, test matnlari boshqa UI tillariga avtotarjima qilinmaydi. */
  contentLang?: "en";
  questions: TestQuestion[];
};

export type TestResultItem = {
  _id: string;
  score?: number;
  percent?: number;
  test?: TestItem;
};

export type AdItem = {
  _id: string;
  title: string;
  description?: string;
  image?: string;
  video?: string;
  videoUrl?: string;
  linkUrl?: string;
  format: "banner" | "popup" | "carousel";
  placement?: string;
  isActive?: boolean;
  priority?: number;
  startAt?: string;
  endAt?: string;
};
