import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface ToyotaUser {
  id: number;
  name: string;
  uid: string;
  email: string | null;
  mobile: string | null;
  occupation: string | null;
  birthdate: string | null;
  city: string | null;
  email_status: boolean | null;
  whatsapp_status: boolean | null;
  rsvp_status: boolean | null;
  is_attended_event: boolean | null;
  created_at: string | null;
  is_game_played: boolean | null;
  image_link: string | null;
  car_model: string | null;
}

export interface CityConfig {
  id: number;
  city_name: string;
  is_live: boolean | null;
  allowed_entries: number | null;
  venue: string | null;
  start_time: string | null;
  event_date: string | null;
  created_at: string | null;
  cover_image: string | null;
}
