export interface AuthUser {
  email: string | null;
  full_name: string | null;
  id: number;
  username: string | null;
  facebook_id: string | null;
  google_id: string | null;
  first_name: string | null;
  last_name: string | null;
  avatar: string | null;
  gender: boolean | null;
  level: number;
  role_id: number;
  racket_type: string | null;
  shoe_type: string | null;
  birth_date: Date | null;
  deleted_by: number;
  is_deleted: boolean;
  deleted_at: Date | null;
  created_at: Date;
  updated_at: Date;
}
