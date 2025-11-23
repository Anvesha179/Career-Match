import { supabase } from './supabase';
import { UserProfile } from '@/types';

export class ProfileService {
  async getProfile(userId: string): Promise<UserProfile | null> {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    
    // Ensure arrays are returned as arrays (PostgreSQL text[] type)
    if (data) {
      data.skills = Array.isArray(data.skills) ? data.skills : [];
      data.career_interests = Array.isArray(data.career_interests) ? data.career_interests : [];
    }
    
    return data;
  }

  async updateProfile(userId: string, profile: Partial<UserProfile>): Promise<UserProfile> {
    // Prepare data with snake_case column names matching database schema
    const updateData: Record<string, any> = {};

    // Map all fields ensuring correct types
    if (profile.full_name !== undefined) updateData.full_name = profile.full_name;
    if (profile.age !== undefined) updateData.age = Number(profile.age);
    if (profile.education !== undefined) updateData.education = profile.education;
    if (profile.experience_years !== undefined) updateData.experience_years = Number(profile.experience_years);
    if (profile.location_preference !== undefined) updateData.location_preference = profile.location_preference;
    if (profile.salary_expectation !== undefined) updateData.salary_expectation = profile.salary_expectation;
    
    // Handle arrays - ensure they are always arrays for PostgreSQL text[] columns
    if (profile.skills !== undefined) {
      updateData.skills = Array.isArray(profile.skills) ? profile.skills : [];
    }
    if (profile.career_interests !== undefined) {
      updateData.career_interests = Array.isArray(profile.career_interests) ? profile.career_interests : [];
    }

    updateData.updated_at = new Date().toISOString();

    console.log('Updating profile with data:', JSON.stringify(updateData, null, 2));

    const { data, error } = await supabase
  .from('user_profiles')
  .update(updateData)
  .eq('id', userId)
  .select();


    if (error) {
      console.error('Profile update error:', error);
      throw error;
    }
    
    return data;
  }

  async createProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
    // Prepare data with snake_case column names matching database schema
    const insertData: Record<string, any> = {
      id: profile.id,
      email: profile.email,
      username: profile.username,
    };

    if (profile.full_name !== undefined) insertData.full_name = profile.full_name;
    if (profile.age !== undefined) insertData.age = Number(profile.age);
    if (profile.education !== undefined) insertData.education = profile.education;
    if (profile.experience_years !== undefined) insertData.experience_years = Number(profile.experience_years);
    if (profile.location_preference !== undefined) insertData.location_preference = profile.location_preference;
    if (profile.salary_expectation !== undefined) insertData.salary_expectation = profile.salary_expectation;
    
    // Handle arrays
    insertData.skills = Array.isArray(profile.skills) ? profile.skills : [];
    insertData.career_interests = Array.isArray(profile.career_interests) ? profile.career_interests : [];

    const { data, error } = await supabase
      .from('user_profiles')
      .insert(insertData)
      .select()
      .single();

    if (error) {
      console.error('Profile creation error:', error);
      throw error;
    }
    
    return data;
  }
}

export const profileService = new ProfileService();
