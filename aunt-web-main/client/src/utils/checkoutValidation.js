const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PINCODE_REGEX = /^\d{6}$/;

export const INITIAL_CHECKOUT_FORM = {
  fullName: '',
  phone: '',
  email: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  pincode: '',
};

export function validateCheckoutForm(form) {
  const errors = {};

  const fullName = form.fullName.trim();
  if (!fullName) {
    errors.fullName = 'Full name is required';
  } else if (fullName.length < 3) {
    errors.fullName = 'Name must be at least 3 characters';
  }

  const phone = form.phone.replace(/\s/g, '');
  if (!phone) {
    errors.phone = 'Mobile number is required';
  } else if (!INDIAN_PHONE_REGEX.test(phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number';
  }

  const email = form.email.trim();
  if (!email) {
    errors.email = 'Email address is required';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Enter a valid email address';
  }

  const addressLine1 = form.addressLine1.trim();
  if (!addressLine1) {
    errors.addressLine1 = 'Address is required';
  }

  const city = form.city.trim();
  if (!city) {
    errors.city = 'City is required';
  }

  const state = form.state.trim();
  if (!state) {
    errors.state = 'State is required';
  }

  const pincode = form.pincode.trim();
  if (!pincode) {
    errors.pincode = 'Pincode is required';
  } else if (!PINCODE_REGEX.test(pincode)) {
    errors.pincode = 'Pincode must be exactly 6 digits';
  }

  return errors;
}

export function hasValidationErrors(errors) {
  return Object.keys(errors).length > 0;
}

export function buildCustomerPayload(form) {
  const addressLine2 = form.addressLine2.trim();
  const address = addressLine2
    ? `${form.addressLine1.trim()}, ${addressLine2}`
    : form.addressLine1.trim();

  return {
    customerName: form.fullName.trim(),
    phone: form.phone.replace(/\s/g, ''),
    email: form.email.trim(),
    address,
    city: form.city.trim(),
    state: form.state.trim(),
    pincode: form.pincode.trim(),
  };
}
