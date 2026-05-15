export type Role = "guest" | "buyer" | "seller" | "admin";

export type StatusTone =
  | "neutral"
  | "blue"
  | "green"
  | "amber"
  | "red"
  | "purple";

export type Company = {
  id: string;
  name: string;
  slug: string;
  type: "buyer" | "seller" | "mro" | "broker" | "operator";
  website: string;
  description: string;
  city: string;
  state: string;
  country: string;
  email: string;
  verificationStatus: "pending" | "verified" | "review" | "rejected";
  sellerType: string;
  yearsInBusiness: number;
  ratingAverage: number;
  ratingCount: number;
  responseRate: number;
};

export type Profile = {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  phone: string;
  companyId?: string;
};

export type AircraftMake = {
  id: string;
  name: string;
  slug: string;
};

export type AircraftModel = {
  id: string;
  makeId: string;
  name: string;
  slug: string;
  variant?: string;
  category: string;
};

export type PartCategory = {
  id: string;
  name: string;
  slug: string;
  parentId?: string;
};

export type Listing = {
  id: string;
  sellerCompanyId: string;
  title: string;
  slug: string;
  partNumber: string;
  alternatePartNumbers: string[];
  manufacturer: string;
  categoryId: string;
  subcategory?: string;
  description: string;
  condition: string;
  availability: string;
  price?: number;
  currency: string;
  rfqOnly: boolean;
  acceptsOffers: boolean;
  quantity: number;
  unit: string;
  coreCharge?: number;
  exchangeAccepted: boolean;
  warranty: string;
  returnPolicy: string;
  ataChapter: string;
  nsn?: string;
  serialNumber?: string;
  tagStatus: string;
  traceabilityStatus: string;
  documentationSummary: string;
  originLocation: string;
  hazmat: boolean;
  exportControlled: boolean;
  shelfLifeExpiration?: string;
  weight?: string;
  dimensions?: string;
  leadTimeDays: number;
  aogAvailable: boolean;
  status: "draft" | "submitted" | "approved" | "rejected" | "live" | "reserved" | "sold" | "archived";
  featured: boolean;
  viewCount: number;
  aircraftMake: string;
  aircraftModel: string;
  documentationAvailable: boolean;
};

export type DocumentType =
  | "FAA 8130-3"
  | "EASA Form 1"
  | "Certificate of Conformance"
  | "Maintenance release"
  | "Repair station paperwork"
  | "Traceability docs"
  | "Removal tag"
  | "Logbook extract"
  | "Data plate photo"
  | "Warranty document"
  | "Business license"
  | "Repair station certificate"
  | "Other";

export type DocumentRecord = {
  id: string;
  ownerUserId?: string;
  companyId?: string;
  listingId?: string;
  rfqId?: string;
  orderId?: string;
  rfqResponseId?: string;
  type: DocumentType;
  fileName: string;
  url: string;
  status: "uploaded" | "pending_review" | "verified_by_seller" | "verified_by_admin" | "rejected" | "expired";
  expirationDate?: string;
  adminNotes?: string;
  uploadedAt: string;
  reviewedAt?: string;
};

export type Rfq = {
  id: string;
  buyerUserId?: string;
  buyerCompanyId?: string;
  partNumber: string;
  title: string;
  description: string;
  aircraftMake: string;
  aircraftModel: string;
  aircraftVariant?: string;
  aircraftSerialNumber?: string;
  tailNumber?: string;
  quantity: number;
  conditionAccepted: string;
  documentationRequired: string;
  neededByDate: string;
  neededByTime: string;
  aog: boolean;
  locationNeeded: string;
  targetPrice?: number;
  buyerCompany: string;
  buyerContact: string;
  buyerEmail: string;
  status:
    | "new"
    | "routed"
    | "responses_received"
    | "quote_accepted"
    | "sourced"
    | "unfilled"
    | "cancelled";
  assignedAdminUserId?: string;
  routedSellerIds: string[];
  unfilledReason?: string;
  internalNotes?: string;
  createdAt: string;
  updatedAt: string;
};

export type RfqResponse = {
  id: string;
  rfqId: string;
  sellerCompanyId: string;
  listingId?: string;
  available: boolean;
  alternativePartAvailable: boolean;
  alternativePartNumber?: string;
  price: number;
  currency: string;
  quantity: number;
  condition: string;
  leadTimeDays: number;
  shippingEstimate: number;
  shippingMethod: string;
  documentationSummary: string;
  warranty: string;
  returnPolicy: string;
  coreCharge?: number;
  notes: string;
  expiresAt: string;
  status: "submitted" | "accepted" | "rejected" | "needs_documents";
  createdAt: string;
};

export type Order = {
  id: string;
  buyerUserId?: string;
  sellerCompanyId: string;
  listingId?: string;
  rfqId?: string;
  rfqResponseId?: string;
  quantity: number;
  itemSubtotal: number;
  platformFee: number;
  shippingCost: number;
  taxEstimate: number;
  total: number;
  currency: string;
  paymentStatus: "pending" | "authorized" | "captured" | "refunded";
  escrowStatus: "not_started" | "held" | "released" | "disputed";
  orderStatus:
    | "pending_payment"
    | "payment_authorized"
    | "awaiting_seller_confirmation"
    | "awaiting_documents"
    | "awaiting_shipment"
    | "shipped"
    | "delivered"
    | "inspection_period"
    | "completed"
    | "disputed"
    | "refunded"
    | "cancelled";
  inspectionEndsAt: string;
  createdAt: string;
  updatedAt: string;
};

export type Shipment = {
  id: string;
  orderId: string;
  shippingMode: string;
  carrier: string;
  trackingNumber: string;
  origin: string;
  destination: string;
  quotedCost: number;
  status: "pending" | "booked" | "shipped" | "delivered";
};

export type MessageThread = {
  id: string;
  buyerUserId?: string;
  sellerCompanyId?: string;
  listingId?: string;
  rfqId?: string;
  orderId?: string;
  subject: string;
  updatedAt: string;
};

export type Message = {
  id: string;
  threadId: string;
  senderUserId: string;
  body: string;
  attachmentUrl?: string;
  flagged: boolean;
  createdAt: string;
};

export type SearchLog = {
  id: string;
  userId?: string;
  query: string;
  filtersJson: Record<string, string | boolean | number>;
  resultCount: number;
  clickedListingId?: string;
  createdRfq: boolean;
  createdAt: string;
};

export type UnfulfilledDemand = {
  id: string;
  query: string;
  filtersJson: Record<string, string | boolean | number>;
  requestedCount: number;
  createdAt: string;
};

export type NotificationLog = {
  id: string;
  userId?: string;
  type: string;
  recipient: string;
  subject: string;
  body: string;
  status: "queued" | "mock_sent" | "failed";
  createdAt: string;
};

export type CsvImport = {
  id: string;
  sellerCompanyId: string;
  fileName: string;
  status: "previewed" | "imported" | "failed";
  totalRows: number;
  validRows: number;
  invalidRows: number;
  createdAt: string;
};

export type AdminActionLog = {
  id: string;
  adminUserId: string;
  action: string;
  entityType: string;
  entityId: string;
  notes: string;
  createdAt: string;
};

export type AppState = {
  profiles: Profile[];
  companies: Company[];
  aircraftMakes: AircraftMake[];
  aircraftModels: AircraftModel[];
  categories: PartCategory[];
  listings: Listing[];
  documents: DocumentRecord[];
  rfqs: Rfq[];
  rfqResponses: RfqResponse[];
  orders: Order[];
  shipments: Shipment[];
  messageThreads: MessageThread[];
  messages: Message[];
  savedListings: { id: string; userId: string; listingId: string; createdAt: string }[];
  savedSearches: { id: string; userId: string; query: string; filtersJson: Record<string, string>; createdAt: string }[];
  searchLogs: SearchLog[];
  unfulfilledDemand: UnfulfilledDemand[];
  notificationLogs: NotificationLog[];
  csvImports: CsvImport[];
  adminActionLogs: AdminActionLog[];
};
