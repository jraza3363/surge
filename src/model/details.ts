import mongoose, { Document, model, models, Schema } from "mongoose";

interface IMembers {
  imageUrl: string;
  name: string;
  position: string;
}

interface Contact {
  name: string;
  contactEmail: string;
  phone: string;
}

interface ContactDetails {
  companyName: string;
  contact: Contact;
  leadSource: string;
  members: IMembers[];
  scout: string;
  selfGenerated: string;  
}

interface ProductDetails {
  solar: string;
  reRoof: string;
  storage: string;
  backup: string;
  evChargers: string;
  energyManagementSystem: string;
  utilityBillAudit: string;
  communitySolar: string;
  roofAge: string;
  roofCondition: string;
  annualUsage: number;
}

interface OrganizationDetails {
  address: string;
  city: string;
  state: string;
  zip: string;
  owns: boolean;
  financialExpectations: string;
  mapInfo: string;
}

interface Notes {
  projectNotes: string;
  internalNotes: string;
  lastUpdated: Date;
}

interface FinancialDetails {
  systemSizeKw: number;
  pricePerWatt: number;
  markupPerWatt: number;
  totalCost: number;
  totalIncentives: number;
  netCost: number;
  commissionSplit: string;
  commissionTotalAvailable: number;
  loiStake: number;
  depositTenPercent: number;
  m2ThirtyFivePercent: number;
  m1FiftyPercent: number;
  ptoTotalFiftyPercent: number;
}
export interface IDetails extends Document {
  productID: string;
  contactDetails: ContactDetails;
  productDetails: ProductDetails;
  organizationDetails: OrganizationDetails;
  financialDetails?: FinancialDetails;
  notes?: Notes;
}

const membersSchema = new Schema<IMembers>({
  imageUrl: { type: String, required: true },
  name: { type: String, required: true },
  position: { type: String, required: true },
});

const detailsSchema = new Schema<IDetails>(
  {
    contactDetails: {
      companyName: { type: String },
      contact: {
        name: { type: String, default: "" },
        contactEmail: { type: String, default: "" },
        phone: { type: String, default: "" },
      },
      leadSource: { type: String, default: "" },
      scout: { type: String, default: "" },
      selfGenerated: { type: String, default: "" },
      // members: { type: [membersSchema], default: [] },
    },
    productDetails: {
      solar: { type: String, default: "" },
      reRoof: { type: String, default: "" },
      storage: { type: String, default: "" },
      backup: { type: String, default: "" },
      evChargers: { type: String, default: "" },
      energyManagementSystem: { type: String, default: "" },
      utilityBillAudit: { type: String, default: "" },
      communitySolar: { type: String, default: "" },
      roofAge: { type: String, default: "" },
      roofCondition: { type: String, default: "" },
      annualUsage: { type: Number, default: 0 },
    },
    organizationDetails: {
      address: { type: String, default: "" },
      city: { type: String, default: "" },
      state: { type: String, default: "" },
      zip: { type: String, default: "" },
      owns: { type: Boolean, default: false },
      financialExpectations: { type: String, default: "" },
      mapInfo: { type: String, default: "" },
    },
    financialDetails: {
      systemSizeKw: { type: Number, default: 0 },
      pricePerWatt: { type: Number, default: 0 },
      markupPerWatt: { type: Number, default: 0 },
      totalCost: { type: Number, default: 0 },
      totalIncentives: { type: Number, default: 0 },
      netCost: { type: Number, default: 0 },
      commissionSplit: { type: String, default: "" },
      loiStake: { type: Number, default: 0 },
      depositTenPercent: { type: Number, default: 0 },
      m1FiftyPercent: { type: Number, default: 0 },
      m2ThirtyFivePercent: { type: Number, default: 0 },
      ptoTotalFiftyPercent: { type: Number, default: 0 },
      commissionTotalAvailable: { type: Number, default: 0 },
    },
    notes: {
      projectNotes: { type: String, default: "" },
      internalNotes: { type: String, default: "" },
      lastUpdated: { type: Date, default: Date.now },
    },
    productID: { type: String, require: true },
  },
  {
    timestamps: true,
    strict: false, // Allow fields not defined in schema
    toJSON: {
      transform: (_: any, ret: any) => {
        if (ret && typeof ret === 'object') {
          if ('_id' in ret) delete (ret as any)._id;
          if ('__v' in ret) delete (ret as any).__v;
          if ('createdAt' in ret) delete (ret as any).createdAt;
          if ('updatedAt' in ret) delete (ret as any).updatedAt;
        }
      },
    },
    toObject: {
      transform: (_: any, ret: any) => {
        if (ret && typeof ret === 'object') {
          if ('__v' in ret) delete (ret as any).__v;
          if ('createdAt' in ret) delete (ret as any).createdAt;
          if ('updatedAt' in ret) delete (ret as any).updatedAt;
        }
      },
    },
  }
);

const Detail = models.Detail || model<IDetails>("Detail", detailsSchema);
export default Detail;
