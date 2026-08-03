// Core entity types — mirrored from moveng-api schemas

export interface User {
  _id: string;
  email: string;
  phone: string;
  role: "passenger" | "agency_admin" | "super_admin" | "carpool_host";
  profile: {
    firstName: string;
    lastName: string;
    avatar?: string;
  };
  wallet: {
    balance: number;
  };
  loyaltyPoints: {
    balance: number;
    tier: "bronze" | "silver" | "gold" | "platinum";
    lifetimeEarned: number;
  };
  referralCode: string;
  isVerified: boolean;
}

export interface Agency {
  _id: string;
  name: string;
  slug: string;
  logo?: string;
  rating: { average: number; count: number } | number;
  totalReviews?: number;
  totalTrips?: number;
  amenities?: string[];
  isActive: boolean;
  settings?: {
    supportsParcel?: boolean;
    rebookingPolicy?: { allowedWithin: number; feePercent: number };
    cancellationPolicy?: { allowedBefore: number; refundPercent: number };
    parcelCategories?: ParcelCategoryOption[];
    allowLoyaltyRedemption?: boolean;
  };
}

export interface ParcelCategoryOption {
  key: string;
  label: string;
  description?: string;
  estimatedWeightKg: number;
  price: number;
}

export interface Trip {
  _id: string;
  providerType?: "agency" | "carpool";
  agency?: Agency;
  hostId?: string;
  host?: Pick<User, "profile"> & { rating?: { average: number; count: number } };
  route?: {
    _id?: string;
    origin: { state: string; city: string; terminal?: string };
    destination: { state: string; city: string; terminal?: string };
    distance?: number;
    estimatedDuration?: number;
  };
  carpoolRoute?: {
    origin: { state: string; city: string };
    destination: { state: string; city: string };
  };
  pickupPoint?: { address?: string; terminalId?: string };
  carpoolVehicle?: {
    type?: string;
    make?: string;
    model?: string;
    plateNumber?: string;
    color?: string;
    totalSeats?: number;
    seatLayout?: {
      rows: number;
      columns: number;
      layout: (string | null)[][];
    };
    amenities?: string[];
    images?: string[];
  };
  carpoolVehicleId?: string | CarpoolVehicle;
  vehicle?: {
    _id: string;
    plateNumber: string;
    type: string;
    model?: string;
    totalSeats: number;
    amenities: string[];
    seatLayout?: {
      rows: number;
      columns: number;
      layout: (string | null)[][];
    };
  };
  price: { amount: number; currency: string };
  departureTime: string; // ISO date
  estimatedArrivalTime?: string;
  arrivalTime?: string;
  status: "scheduled" | "boarding" | "departed" | "completed" | "cancelled";
  availableSeats: number;
  totalSeats: number;
  recurring?: { enabled: boolean; daysOfWeek: string[] };
  parcelCapacity?: { maxKg: number; currentKg: number };
  charter?: {
    enabled: boolean;
    price: { amount: number; currency: string };
    status: "available" | "chartered";
    charterBookingId?: string;
  };
  createdAt?: string;
}

export interface CarpoolVehicle {
  _id: string;
  hostId: string;
  type: "compact" | "sedan" | "suv" | "mpv" | "sienna";
  make?: string;
  model?: string;
  plateNumber: string;
  color?: string;
  totalSeats: number;
  seatLayout: {
    rows: number;
    columns: number;
    layout: (string | null)[][];
  };
  amenities: string[];
  images?: string[];
  approvalStatus: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  isDefault: boolean;
  isActive: boolean;
}

export interface Seat {
  number: string;
  row: number;
  column: number;
  type: "standard" | "premium" | "vip";
  status: "available" | "booked" | "locked" | "unavailable";
  price?: number;
}

export interface Booking {
  _id: string;
  user: string | User;
  trip: string | Trip;
  tripId?: string | Trip;
  agencyId?: string | Agency;
  type?: "one_way" | "round_trip";
  passengers: Passenger[];
  seats: string[];
  totalAmount: number;
  unionFeeAmount?: number;
  baseAmount?: number;
  discountAmount?: number;
  loyaltyPointsUsed: number;
  loyaltyDiscount?: number;
  affiliateDiscount?: number;
  paymentMethod: "card" | "wallet" | "bank_transfer" | "split";
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  status: "pending" | "confirmed" | "checked_in" | "completed" | "cancelled" | "no_show" | "rebooked";
  qrCode?: string;
  qrCodeToken?: string;
  fallbackCode?: string;
  bookingRef: string;
  createdAt: string;
  updatedAt: string;
}

export interface Passenger {
  firstName: string;
  lastName: string;
  phone: string;
  seatNumber: string;
}

export interface Review {
  _id: string;
  user: User;
  agency: string;
  booking: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Parcel {
  _id: string;
  sender: { name: string; phone: string } | string | User;
  trip?: {
    _id: string;
    departureTime?: string;
    estimatedArrivalTime?: string;
    status?: string;
    route?: {
      origin: { state: string; city: string; terminal?: string };
      destination: { state: string; city: string; terminal?: string };
      distance?: number;
      estimatedDuration?: number;
    };
  } | string;
  agency?: { _id: string; name: string; logo?: string };
  trackingCode: string;
  category: string;
  description: string;
  weight: number;
  receiver: {
    name: string;
    phone: string;
    address?: string;
  };
  price: number;
  paymentMethod?: "card" | "wallet" | "pay_at_terminal" | "pay_on_delivery";
  status: "registered" | "checked_in" | "loaded" | "in_transit" | "arrived" | "collected" | "uncollected" | "returned" | "cancelled" | "expired";
  statusHistory: { status: string; timestamp: string; note?: string }[];
  collectionCode?: string;
  payment?: { refund?: { amount: number; method: string; status: string; processedAt?: string } };
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  createdAt: string;
}

export interface Notification {
  _id: string;
  userId: string;
  title: string;
  body: string;
  type: string;
  data?: Record<string, unknown>;
  read: boolean;
  readAt?: string | null;
  createdAt: string;
}

export interface SupportTicket {
  _id: string;
  user: string | User;
  ticketRef: string;
  category: "booking" | "payment" | "parcel" | "agency" | "technical" | "other";
  subject: string;
  description: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  messages: TicketMessage[];
  createdAt: string;
}

export interface TicketMessage {
  sender: string;
  senderRole: "user" | "admin";
  message: string;
  createdAt: string;
}

// API response types
export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage?: boolean;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: PaginationMeta;
}

export interface ApiSuccessResponse<T> {
  success: boolean;
  data: T;
  message: string;
  meta?: PaginationMeta;
}

export interface TripSeatStatus {
  seatNumber: string;
  number?: string;
  status: string;
}

export interface ParcelDetailsForm {
  senderName: string;
  senderPhone: string;
  receiverName: string;
  receiverPhone: string;
  description: string;
  category: string;
  selectedCategoryOption?: ParcelCategoryOption | null;
}

export interface PaystackPaymentInit {
  authorizationUrl: string;
  reference: string;
  accessCode: string;
}

export interface ParcelDispatchResponse {
  parcel: Parcel;
  payment?: PaystackPaymentInit;
}

export interface BookingDispatchResponse {
  booking?: Booking;
  outbound?: Booking;
  payment?: PaystackPaymentInit;
}

export interface SearchTripsParams {
  originState: string;
  originCity?: string;
  destinationState: string;
  destinationCity?: string;
  date: string; // YYYY-MM-DD
  passengers?: number;
  sortBy?: "price" | "departureTime" | "rating";
  sortOrder?: "asc" | "desc";
  minPrice?: number;
  maxPrice?: number;
  agency?: string;
  page?: number;
  limit?: number;
}
