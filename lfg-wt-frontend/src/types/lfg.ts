export type GameMode =
  | "Arcade Battles"
  | "Realistic Battles"
  | "Simulator Battles";

export type Nation =
  | "Niemcy"
  | "ZSRR"
  | "USA"
  | "Wielka Brytania"
  | "Japonia"
  | "Chiny"
  | "Włochy"
  | "Francja"
  | "Szwecja"
  | "Izrael";

export const GAME_MODES: GameMode[] = [
  "Arcade Battles",
  "Realistic Battles",
  "Simulator Battles",
];

export const NATIONS: Nation[] = [
  "Niemcy",
  "ZSRR",
  "USA",
  "Wielka Brytania",
  "Japonia",
  "Chiny",
  "Włochy",
  "Francja",
  "Szwecja",
  "Izrael",
];

export const WAR_THUNDER_BRS: number[] = [
  1.0, 1.3, 1.7, 2.0, 2.3, 2.7, 3.0, 3.3, 3.7, 4.0, 4.3, 4.7, 5.0, 5.3, 5.7,
  6.0, 6.3, 6.7, 7.0, 7.3, 7.7, 8.0, 8.3, 8.7, 9.0, 9.3, 9.7, 10.0, 10.3, 10.7,
  11.0, 11.3, 11.7, 12.0, 12.3, 12.7, 13.0, 13.3, 13.7, 14.0,
];

export interface UserProfile {
  id: string;
  email: string;
  nickname: string;
  discordTag?: string;
  languages: string[];
  hasMicrophone: boolean;
  karma: number;
  votesCount: number;
}

export interface Announcement {
  id: string;
  authorId: string;
  authorNickname: string;
  authorKarma: number;
  authorDiscord?: string;
  title: string;
  mode: GameMode;
  nation: Nation;
  brMin: number;
  brMax: number;
  micRequired: boolean;
  maxPlayers: number;
  participants: string[];
  description: string;
  createdAt: string;
  sessionInviteUrl?: string;
}

export interface FilterCriteria {
  mode: string;
  nation: string;
  brMin: string;
  brMax: string;
  micOnly: boolean;
}

export interface PlayerRatingCriteria {
  communication: number;
  teamwork: number;
  skill: number;
}

export interface PendingSessionReview {
  id: string;
  announcementId: string;
  announcementTitle: string;
  reviewerId: string;
  targetUserIds: string[];
  targets?: UserProfile[];
  createdAt: string;
}
