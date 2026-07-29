export type UserRole = 'user' | 'admin'

export interface User {
  id: string
  email: string
  display_name: string | null
  phone_number: string | null
  photo_url: string | null
  role: UserRole
  email_verified: boolean
  is_active: boolean
  created_at: string
}

export interface Hospital {
  id: string
  user_email: string
  name: string
  phone_number: string | null
  email: string | null
  website: string | null
  place_address: string | null
  latitude: string | null
  longitude: string | null
  service_type: string[]
  facilities_type: string[]
  hospital_type: string | null
  hospital_owner: string | null
  hospital_size: string | null
  is_approved: boolean
  hospital_image: string
  created_at: string
  updated_at: string
}

export interface Blog {
  id: string
  blog_title: string
  user_email: string
  blog_author: string
  blog_web_link: string | null
  content: string | null
  blog_cat: string[]
  blog_pub_date: string
  is_approved: boolean
  blog_image: string
  created_at: string
  updated_at: string
}

export interface Notification {
  id: string
  title: string
  content: string
  pub_date: string
  created_at: string
  updated_at: string
}

export interface DashboardStats {
  users: number
  hospitals: number
  pending_hospitals: number
  blogs: number
  pending_blogs: number
  notifications: number
}

export interface LoginResponse {
  message: string
  user: User
  access_token: string
  refresh_token: string
  token_type: string
}
