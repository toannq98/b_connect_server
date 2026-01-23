// user.select.ts
export const USER_PUBLIC_SELECT = {
  id: true,
  email: true,
  username: true,
  first_name: true,
  last_name: true,
  full_name: true,
  avatar: true,
  gender: true,
  level: true,
  role_id: true,
  racket_type: true,
  shoe_type: true,
  birth_date: true,
  created_at: true,
  updated_at: true,

  // ❌ KHÔNG có password
  // ❌ KHÔNG có facebook_id
  // ❌ KHÔNG có google_id
};
