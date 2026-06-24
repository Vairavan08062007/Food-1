// ─── Role Types ───────────────────────────────────────────────────────────────
export type Role = 'DONOR' | 'RECEIVER' | 'VOLUNTEER';

// ─── Account Step ─────────────────────────────────────────────────────────────
export interface AccountData {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

// ─── Donor Details ────────────────────────────────────────────────────────────
export interface DonorDetails {
  donorType: string;
  organizationName: string;
  contactPersonName: string;
  alternatePhone: string;
  address: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  latitude: string;
  longitude: string;
  foodLicenseNumber: string;
  description: string;
}

// ─── Receiver Details ─────────────────────────────────────────────────────────
export interface ReceiverDetails {
  organizationType: string;
  organizationName: string;
  registrationNumber: string;
  contactPersonName: string;
  designation: string;
  alternatePhone: string;
  address: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  latitude: string;
  longitude: string;
  peopleServedPerDay: string;
  childrenCount: string;
  adultCount: string;
  description: string;
}

// ─── Volunteer Details ────────────────────────────────────────────────────────
export interface VolunteerDetails {
  gender: string;
  dateOfBirth: string;
  bloodGroup: string;
  occupation: string;
  collegeOrCompany: string;
  address: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  vehicleType: string;
  vehicleNumber: string;
  drivingLicenseNumber: string;
  emergencyContactName: string;
  relationship: string;
  emergencyContactNumber: string;
  availability: string[];
  aboutYourself: string;
}

export type RoleDetails = DonorDetails | ReceiverDetails | VolunteerDetails;

// ─── Upload Files ─────────────────────────────────────────────────────────────
export interface UploadFiles {
  profileImage: File | null;
  document: File | null;
}

// ─── Signup Context ───────────────────────────────────────────────────────────
export interface SignupState {
  role: Role | null;
  account: AccountData;
  details: Partial<DonorDetails & ReceiverDetails & VolunteerDetails>;
  files: UploadFiles;
}
