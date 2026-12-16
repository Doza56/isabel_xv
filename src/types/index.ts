export type AttendanceStatus = 'yes' | 'no';

export type ModerationStatus = 'pending' | 'approved' | 'rejected';

export type MediaType = 'image' | 'video';

export interface Guest {
  id: string;
  fullName: string;
  normalizedName: string;
  attendance: AttendanceStatus;
  companions: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Wish {
  id: string;
  guestName: string;
  message: string;
  status: ModerationStatus;
  createdAt: Date;
  approvedAt: Date | null;
}

export interface MediaItem {
  id: string;
  guestName: string;
  description: string;
  type: MediaType;
  storageProvider?: 'cloudinary' | 'firebase';
  storagePath: string;
  thumbnailPath?: string;
  downloadUrl?: string;
  thumbnailUrl?: string;
  mimeType: string;
  size: number;
  duration?: number;
  status: ModerationStatus;
  createdAt: Date;
  approvedAt: Date | null;
  uploadedBy: string;
}

export interface PersonalPhoto {
  id: string;
  url: string;
  storagePath?: string;
  caption: string;
  order: number;
}

export interface MediaLimits {
  maxPhotoSizeMB: number;
  maxVideoSizeMB: number;
  maxVideoDurationSeconds: number;
  maxFilesPerSubmission: number;
  allowGuestDownloads: boolean;
}

export interface MusicSettings {
  enabled: boolean;
  title: string;
  artistOrNote: string;
  audioUrl: string;
  storagePath?: string;
}

export interface EventSettings {
  eventName: string;
  birthdayName: string;
  celebrationTitle: string;
  eventDateISO: string; // YYYY-MM-DD
  eventTime24: string; // HH:mm
  eventDateDisplay: string;
  eventTimeDisplay: string;
  timezone: string;
  venueName: string;
  address: string;
  mapsUniversalUrl: string;
  mapsEmbedUrl: string;
  dressCode: string;
  dressCodeSubtitle: string;
  invitationMessage: string;
  closingMessage: string;
  maxCompanionsPerGuest: number;
  referenceInvitationImageUrl: string;
  personalPhotos: PersonalPhoto[];
  mediaLimits: MediaLimits;
  musicSettings: MusicSettings;
  productionUrl: string;
  updatedAt?: Date;
}

export interface AdminUser {
  uid: string;
  email: string;
  role: 'admin' | 'owner';
  createdAt: Date;
}

export interface UploadFileDraft {
  localId: string;
  file: File;
  previewUrl: string;
  type: MediaType;
  duration?: number;
  error?: string;
}
