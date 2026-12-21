import {
  Announcement,
  GameMode,
  Nation,
  PendingSessionReview,
  PlayerRatingCriteria,
  UserProfile,
} from "../types/lfg";

const API_BASE_URL = "http://localhost:5245/api";
const TOKEN_KEY = "lfg_wt_jwt_token";

export const getAuthToken = (): string | null =>
  localStorage.getItem(TOKEN_KEY);

export const setAuthToken = (token: string | null) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
};

// Допоміжна функція для запитів із автоматичним заголовком Authorization
async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMessage = `Błąd serwera (${response.status})`;
    try {
      const errData = await response.json();
      if (errData?.message) errorMessage = errData.message;
    } catch {
      // ігноруємо, якщо відповідь не JSON
    }
    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

// Інтерфейси відповідей із C# API
interface BackendAuthResponse {
  token: string;
  userId: string;
  email: string;
  nickname: string;
}

interface BackendProfileResponse {
  userId: string;
  email: string;
  nickname: string;
  discordTag?: string | null;
  languagesJson: string;
  hasMicrophone: boolean;
  karmaScore: number;
  votesCount: number;
}

interface BackendSquadMember {
  userId: string;
  nickname: string;
  discordTag?: string | null;
  karmaScore: number;
  joinedAt: string;
  votesCount: number;
}

interface BackendPendingReview {
  announcementId: string;
  announcementTitle: string;
  createdAt: string;
  targets: BackendSquadMember[];
}

interface BackendAnnouncement {
  id: string;
  authorId: string;
  authorNickname: string;
  authorKarma: number;
  title: string;
  gameMode: string;
  nation: string;
  brMin: number;
  brMax: number;
  micRequired: boolean;
  maxPlayers: number;
  description: string;
  isActive: boolean;
  discordInviteUrl?: string | null;
  createdAt: string;
  members: BackendSquadMember[];
}

// Перетворення профілю з API у формат фронтенду
export function mapProfile(dto: BackendProfileResponse): UserProfile {
  let languages: string[] = ["Polski"];
  try {
    const parsed = JSON.parse(dto.languagesJson);
    if (Array.isArray(parsed) && parsed.length > 0) {
      languages = parsed;
    }
  } catch {
    // залишаємо значення за замовчуванням
  }

  return {
    id: dto.userId,
    email: dto.email,
    nickname: dto.nickname,
    discordTag: dto.discordTag || "",
    languages,
    hasMicrophone: dto.hasMicrophone,
    karma: dto.karmaScore,
    votesCount: dto.votesCount,
  };
}

// Перетворення оголошення з API у формат фронтенду + витягування профілів учасників
export function mapAnnouncement(dto: BackendAnnouncement): {
  announcement: Announcement;
  extractedUsers: UserProfile[];
} {
  const authorMember = dto.members.find((m) => m.userId === dto.authorId);

  const announcement: Announcement = {
    id: dto.id,
    authorId: dto.authorId,
    authorNickname: dto.authorNickname,
    authorKarma: dto.authorKarma,
    authorDiscord: authorMember?.discordTag || undefined,
    title: dto.title,
    mode: dto.gameMode as GameMode,
    nation: dto.nation as Nation,
    brMin: dto.brMin,
    brMax: dto.brMax,
    micRequired: dto.micRequired,
    maxPlayers: dto.maxPlayers,
    participants: dto.members.map((m) => m.nickname),
    description: dto.description,
    createdAt: new Date(dto.createdAt).toLocaleString("pl-PL", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }),
    sessionInviteUrl: dto.discordInviteUrl || undefined,
  };

  const extractedUsers: UserProfile[] = dto.members.map((m) => ({
    id: m.userId,
    email: "",
    nickname: m.nickname,
    discordTag: m.discordTag || "",
    languages: ["Polski"],
    hasMicrophone: true,
    karma: m.karmaScore,
    votesCount: m.votesCount,
  }));

  return { announcement, extractedUsers };
}

export function mapPendingReview(
  dto: BackendPendingReview,
): PendingSessionReview {
  const targets: UserProfile[] = dto.targets.map((m) => ({
    id: m.userId,
    email: "",
    nickname: m.nickname,
    discordTag: m.discordTag || "",
    languages: ["Polski"],
    hasMicrophone: true,
    karma: m.karmaScore,
    votesCount: m.votesCount,
  }));

  return {
    id: dto.announcementId,
    announcementId: dto.announcementId,
    announcementTitle: dto.announcementTitle,
    reviewerId: "",
    targetUserIds: targets.map((t) => t.id),
    targets,
    createdAt: dto.createdAt,
  };
}

export const api = {
  // Авторизація та реєстрація
  login: async (email: string, password: string) => {
    const res = await request<BackendAuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setAuthToken(res.token);
    return res;
  },

  register: async (nickname: string, email: string, password: string) => {
    const res = await request<BackendAuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ nickname, email, password }),
    });
    setAuthToken(res.token);
    return res;
  },

  // Профіль користувача
  getMyProfile: async (): Promise<UserProfile> => {
    const res = await request<BackendProfileResponse>("/users/me");
    return mapProfile(res);
  },

  updateMyProfile: async (profile: UserProfile): Promise<UserProfile> => {
    const res = await request<BackendProfileResponse>("/users/me", {
      method: "PUT",
      body: JSON.stringify({
        nickname: profile.nickname,
        discordTag: profile.discordTag || null,
        languagesJson: JSON.stringify(profile.languages),
        hasMicrophone: profile.hasMicrophone,
      }),
    });
    return mapProfile(res);
  },

  // Оголошення та сесії Discord
  getAnnouncements: async () => {
    const list = await request<BackendAnnouncement[]>("/announcements");
    return list.map(mapAnnouncement);
  },

  createAnnouncement: async (data: {
    title: string;
    mode: GameMode;
    nation: Nation;
    brMin: number;
    brMax: number;
    micRequired: boolean;
    maxPlayers: number;
    description: string;
  }) => {
    const res = await request<BackendAnnouncement>("/announcements", {
      method: "POST",
      body: JSON.stringify({
        title: data.title,
        gameMode: data.mode,
        nation: data.nation,
        brMin: data.brMin,
        brMax: data.brMax,
        micRequired: data.micRequired,
        maxPlayers: data.maxPlayers,
        description: data.description,
      }),
    });
    return mapAnnouncement(res);
  },

  joinAnnouncement: async (id: string) => {
    const res = await request<BackendAnnouncement>(
      `/announcements/${id}/join`,
      {
        method: "POST",
      },
    );
    return mapAnnouncement(res);
  },

  leaveAnnouncement: async (id: string) => {
    await request(`/announcements/${id}/leave`, { method: "POST" });
  },

  startDiscordSession: async (id: string) => {
    const res = await request<BackendAnnouncement>(
      `/announcements/${id}/start`,
      {
        method: "POST",
      },
    );
    return mapAnnouncement(res);
  },

  finishDiscordSession: async (id: string) => {
    const res = await request<BackendAnnouncement>(
      `/announcements/${id}/finish`,
      {
        method: "POST",
      },
    );
    return mapAnnouncement(res);
  },

  getPendingReviews: async (): Promise<PendingSessionReview[]> => {
    const list = await request<BackendPendingReview[]>(
      "/announcements/pending-reviews",
    );
    return list.map(mapPendingReview);
  },

  submitReviews: async (
    announcementId: string,
    ratings: Record<string, PlayerRatingCriteria>,
  ) => {
    const reviews = Object.entries(ratings).map(([targetUserId, score]) => ({
      targetUserId,
      communication: Math.max(1, Math.min(5, Math.round(score.communication))),
      teamwork: Math.max(1, Math.min(5, Math.round(score.teamwork))),
      skill: Math.max(1, Math.min(5, Math.round(score.skill))),
    }));

    await request(`/announcements/${announcementId}/reviews`, {
      method: "POST",
      body: JSON.stringify({ reviews }),
    });
  },
};
