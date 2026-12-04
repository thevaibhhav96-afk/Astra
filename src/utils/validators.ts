export interface BookingFormData {
  fullName: string;
  email: string;
  organization: string;
  role: string;
  preferredDate: string;
  preferredTime: string;
  purpose: string;
  notes: string;
}

export interface BookingFormErrors {
  fullName?: string;
  email?: string;
  role?: string;
  preferredDate?: string;
  preferredTime?: string;
  purpose?: string;
}

export function validateBookingForm(data: BookingFormData): { isValid: boolean; errors: BookingFormErrors } {
  const errors: BookingFormErrors = {};

  if (!data.fullName || data.fullName.trim().length < 2) {
    errors.fullName = 'Full Name is required (at least 2 characters).';
  }

  // Strict email regex: standard RFC 5322 compliance
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  if (!data.email || !emailRegex.test(data.email.trim())) {
    errors.email = 'Please provide a valid, well-formed email address.';
  }

  if (!data.role) {
    errors.role = 'Please select your role.';
  }

  if (!data.preferredDate) {
    errors.preferredDate = 'Please select a preferred date.';
  } else {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selected = new Date(data.preferredDate);
    if (selected < today) {
      errors.preferredDate = 'Date cannot be in the past.';
    }
  }

  if (!data.preferredTime) {
    errors.preferredTime = 'Please select a preferred time window.';
  }

  if (!data.purpose) {
    errors.purpose = 'Please select the primary purpose of your booking.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}
