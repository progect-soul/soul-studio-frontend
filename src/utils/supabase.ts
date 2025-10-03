import { createClient, SupabaseClient, User } from '@supabase/supabase-js';

// Your Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Supabase environment variables are not set!');
  // Depending on your needs, you might throw an error or handle this more gracefully
}

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

// User profile interface (similar to Firebase, but adapted for Supabase)
export interface UserProfile {
  id: string; // Supabase user ID (UUID)
  email: string | null;
  display_name: string | null; // Renamed from displayName for Supabase convention
  avatar_url: string | null; // Renamed from photoURL
  created_at: string; // Renamed from createdAt
  last_login_at: string; // Renamed from lastLogin
  preferences?: {
    defaultVideoTone?: string;
    defaultVideoDuration?: string;
    notificationsEnabled?: boolean;
  };
  video_history?: string[]; // Array of video request IDs
}

// Sign up with Email
export const signUpWithEmail = async (email: string, password: string): Promise<{ error: any }> => {
  try {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      console.error('Error signing up with email:', error);
      return { error };
    }
    // On success Supabase sends confirmation email; user to verify.
    return { error: null };
  } catch (error: any) {
    console.error('Unexpected error during email sign-up:', error);
    return { error };
  }
};

// Sign in with Email
export const signInWithEmail = async (email: string, password: string): Promise<{ error: any }> => {
  try {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error('Error signing in with email:', error);
      return { error };
    }
    // User will be available via onAuthStateChange
    return { error: null };
  } catch (error: any) {
    console.error('Unexpected error during email sign-in:', error);
    return { error };
  }
};

// Sign out
export const signOut = async (): Promise<{ error: any }> => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('Error signing out:', error);
      return { error };
    }
    return { error: null };
  } catch (error: any) {
    console.error('Unexpected error during sign-out:', error);
    return { error };
  }
};

// Update user profile in Supabase 'user_profiles' table
export const updateUserProfile = async (user: User): Promise<{ data: UserProfile | null; error: any }> => {
  if (!user.id) {
    return { data: null, error: new Error("User ID is missing.") };
  }

  const now = new Date().toISOString();

  // Check if profile exists
  const { data: existingProfile, error: fetchError } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (fetchError && fetchError.code !== 'PGRST116') { // PGRST116 means "no rows found"
    console.error('Error fetching user profile:', fetchError);
    return { data: null, error: fetchError };
  }

  let upsertData: Partial<UserProfile>;
  if (existingProfile) {
    // Update existing user
    upsertData = {
      last_login_at: now,
    };
  } else {
    // Create new user profile
    upsertData = {
      id: user.id,
      email: user.email,
      display_name: user.user_metadata?.full_name || user.email?.split('@')[0] || null,
      avatar_url: user.user_metadata?.avatar_url || null,
      created_at: now, // This will be set on creation
      last_login_at: now,
      preferences: {
        defaultVideoTone: 'informative',
        defaultVideoDuration: '5',
        notificationsEnabled: true,
      },
      video_history: [],
    };
  }

  const { data, error } = await supabase
    .from('user_profiles')
    .upsert(upsertData, { onConflict: 'id' })
    .select()
    .single();

  if (error) {
    console.error('Error upserting user profile:', error);
    return { data: null, error };
  }
  return { data, error: null };
};

// Get user profile from Supabase 'user_profiles' table
export const getUserProfile = async (uid: string): Promise<{ data: UserProfile | null; error: any }> => {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', uid)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 means "no rows found"
      console.error('Error getting user profile:', error);
      return { data: null, error };
    }
    return { data: data as UserProfile, error: null };
  } catch (error: any) {
    console.error('Unexpected error getting user profile:', error);
    return { data: null, error };
  }
};

// Update user preferences in Supabase 'user_profiles' table
export const updateUserPreferences = async (
  uid: string,
  preferences: Partial<UserProfile['preferences']>
): Promise<{ data: UserProfile | null; error: any }> => {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .update({ preferences: preferences })
      .eq('id', uid)
      .select()
      .single();

    if (error) {
      console.error('Error updating user preferences:', error);
      return { data: null, error };
    }
    return { data, error: null };
  } catch (error: any) {
    console.error('Unexpected error updating user preferences:', error);
    return { data: null, error };
  }
};

// Add video to user history in Supabase 'user_profiles' table
export const addVideoToHistory = async (uid: string, videoId: string): Promise<{ data: UserProfile | null; error: any }> => {
  try {
    // Fetch current history to append
    const { data: userProfile, error: fetchError } = await getUserProfile(uid);
    if (fetchError) {
      console.error('Error fetching user profile for video history:', fetchError);
      return { data: null, error: fetchError };
    }

    const videoHistory = userProfile?.video_history || [];
    if (!videoHistory.includes(videoId)) {
      const { data, error } = await supabase
        .from('user_profiles')
        .update({ video_history: [...videoHistory, videoId] })
        .eq('id', uid)
        .select()
        .single();

      if (error) {
        console.error('Error adding video to history:', error);
        return { data: null, error };
      }
      return { data, error: null };
    }
    return { data: userProfile, error: null }; // No change if videoId already exists
  } catch (error: any) {
    console.error('Unexpected error adding video to history:', error);
    return { data: null, error };
  }
};

// Upload profile avatar to Supabase Storage 'avatars' bucket
export const uploadProfileAvatar = async (
  userId: string,
  file: File
): Promise<{ publicUrl: string | null; error: any }> => {
  try {
    // Check if the user is authenticated
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      console.error('No active session found');
      return { publicUrl: null, error: new Error('Authentication required') };
    }
    
    const fileExt = file.name.split('.').pop();
    // Add timestamp to avoid conflicts
    const fileName = `avatar_${new Date().getTime()}.${fileExt}`;
    // The path needs to match your RLS policy expectations
    // Most RLS policies expect the userId as the folder name
    const filePath = `${userId}/${fileName}`;
    
    console.log('Uploading avatar to path:', filePath);
    console.log('Using user ID:', userId);

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, { 
        upsert: true,
        // Add content type for proper serving
        contentType: file.type 
      });

    if (uploadError) {
      console.error('Error uploading avatar:', uploadError);
      return { publicUrl: null, error: uploadError };
    }

    // Get the public URL of the uploaded file
    const { data } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);

    console.log('Avatar upload successful, URL:', data.publicUrl);
    return { publicUrl: data.publicUrl, error: null };
  } catch (error: any) {
    console.error('Unexpected error uploading avatar:', error);
    return { publicUrl: null, error };
  }
};

// Update user's avatar_url in Supabase 'user_profiles' table
export const updateUserAvatarUrl = async (
  userId: string,
  avatarUrl: string
): Promise<{ data: UserProfile | null; error: any }> => {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .update({ avatar_url: avatarUrl })
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      console.error('Error updating avatar URL in profile:', error);
      return { data: null, error };
    }
    return { data, error: null };
  } catch (error: any) {
    console.error('Unexpected error updating avatar URL:', error);
    return { data: null, error };
  }
};
