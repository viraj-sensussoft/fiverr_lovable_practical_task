import { supabase } from '@/integrations/supabase/client';

export interface ValidationError {
  field: string;
  message: string;
}

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateName = (name: string): boolean => {
  return name.trim().length >= 2;
};

export const validateLeadForm = (data: { name: string; email: string; industry: string }): ValidationError[] => {
  const errors: ValidationError[] = [];

  if (!data.name.trim()) {
    errors.push({ field: 'name', message: 'Name is required' });
  } else if (!validateName(data.name)) {
    errors.push({ field: 'name', message: 'Name must be at least 2 characters' });
  }

  if (!data.email.trim()) {
    errors.push({ field: 'email', message: 'Email is required' });
  } else if (!validateEmail(data.email)) {
    errors.push({ field: 'email', message: 'Please enter a valid email address' });
  }

  if (!data.industry.trim()) {
    errors.push({ field: 'industry', message: 'Please select your industry' });
  }

  return errors;
};

// New function to check for existing lead
export const checkExistingLead = async (email: string, industry: string) => {
  try {
    const { data, error } = await supabase
      .from('leads')
      .select('id, submitted_at')
      .eq('email', email)
      .eq('industry', industry)
      .maybeSingle(); // Use maybeSingle instead of single to avoid PGRST116

    if (error) {
      // Handle specific error codes
      if (error.code === 'PGRST116') {
        // No rows returned - lead doesn't exist (this shouldn't happen with maybeSingle)
        console.warn('Unexpected PGRST116 error with maybeSingle:', error);
        return {
          exists: false,
          message: null
        };
      } else if (error.code === '406' || error.message?.includes('Not Acceptable')) {
        // PostgREST service issue - completely bypass the check
        console.warn('PostgREST service issue detected, bypassing duplicate check:', error);
        return {
          exists: false,
          message: null,
          serviceIssue: true
        };
      } else {
        // Other database errors - log and bypass
        console.warn('Database error checking existing lead, bypassing check:', error);
        return {
          exists: false,
          message: null,
          serviceIssue: true
        };
      }
    }

    // maybeSingle returns null if no rows found, or the row data if found
    return data ? {
      exists: true,
      submittedAt: data.submitted_at,
      message: `You've already submitted a lead for the ${industry} industry. Please try a different industry or contact us if you need assistance.`
    } : {
      exists: false,
      message: null
    };
  } catch (error) {
    console.error('Error checking existing lead:', error);
    
    // If there's any error, allow the submission to proceed
    // The database constraint will catch duplicates at the database level
    return {
      exists: false,
      message: null,
      serviceIssue: true
    };
  }
};