export type FormDataType = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  companyName: string;
  password: string;
  confirmPassword: string;
  companyAddress: string;
  city: string;
  state: string;
  zip: string;
  sponsor: string;
  linkedinURL: string;
  yearsExperience: string;
  biography: string;
  bookingLink?: Record<string, string>;
  photos: { imageUrl: string }[];
};
