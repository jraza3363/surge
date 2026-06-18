import { create } from "zustand";
import { createProductAction } from "@/actions/products";

export interface IContactDetails {
  companyName: string;
  contact: {
    name: string;
    contactEmail: string;
    phone: string;
  };
  leadSource: string;
  members: string[];
  selfGenerated: string;
  scout:string;
}

export interface IOrganizationDetails {
  address: string;
  city: string;
  state: string;
  zip: string;
  owns: boolean | undefined;
  financialExpectations: string;
  mapInfo?: string;
}

export interface IProjectDetails {
  solar?: 'yes' | 'no' | 'tbd' | '';
  reRoof?: 'yes' | 'no' | 'tbd' | '';
  storage?: 'yes' | 'no' | 'tbd' | '';
  backup?: 'yes' | 'no' | 'tbd' | '';
  evChargers?: 'yes' | 'no' | 'tbd' | '';
  energyManagementSystem?: 'yes' | 'no' | 'tbd' | '';
  utilityBillAudit?: 'yes' | 'no' | 'tbd' | '';
  communitySolar?: 'yes' | 'no' | 'tbd' | '';
  roofAge?: string;
  roofCondition?: string;
  annualUsage?: number;
}

export interface IFormData {
  contactDetails: IContactDetails;
  organizationDetails: IOrganizationDetails;
  projectDetails: IProjectDetails;
  documents: any[];
  initialNotes?: string;
}

export interface PipelineState {
  isOpen: boolean;
  isSaveProject: boolean;
  currentStepPos: number;
  isLoading: boolean;
  isProductFormLoading: boolean;
  currentProductId: string | null;
  formData: IFormData;
  openModal: (productId?: string, formData?: IFormData) => void;
  closeModal: () => void;
  openSaveProjectModal: () => void;
  clsoeSaveProjectModal: () => void;
  nextStep: () => void;
  prevStep: () => void;
  updateFormData: (stepData: Partial<IFormData>) => void;
  setLoading: (loading: boolean) => void;
  setIsProductFormLoading: (loading: boolean) => void;
  openPipelineModal: (productId: string, formData: IFormData) => void;
}

export const usePipelineStepsStore = create<PipelineState>((set) => ({
  isOpen: false,
  isSaveProject: false,
  currentStepPos: 0,
  isLoading: false,
  isProductFormLoading: false,
  currentProductId: null,
  formData: {
    contactDetails: {
      companyName: "",
      contact: {
        name: "",
        contactEmail: "",
        phone: "",
      },
      leadSource: "",
      selfGenerated: "",
      scout: "",
      members: [],
    },
    organizationDetails: {
      address: "",
      city: "",
      state: "",
      zip: "",
      owns: undefined,
      financialExpectations: "",
      mapInfo: "",
    },
    projectDetails: {
      solar: "",
      reRoof: "",
      storage: "",
      backup: "",
      evChargers: "",
      energyManagementSystem: "",
      utilityBillAudit: "",
      communitySolar: "",
      roofAge: "",
      roofCondition: "",
      annualUsage: 0,
    },
    documents: [],
  },
  openModal: async () => {
    set({ isLoading: true });
    try {
      const response = await createProductAction();
      
      if (!response.success) {
        throw new Error(response.message || "Failed to create product");
      }
      console.log("response", response);

      set({
        isOpen: true,
        currentProductId: response.product.productID,
        isLoading: false,
      });
    } catch (error) {
      console.error("Error creating product:", error);
      set({ isLoading: false });
      // You might want to show an error toast here
    }
  },
  closeModal: () =>
    set({
      isOpen: false,
      currentStepPos: 0,
      currentProductId: null,
      formData: {
        contactDetails: {
          companyName: "",
          contact: {
            name: "",
            contactEmail: "",
            phone: "",
          },
          leadSource: "",
          selfGenerated: "",
          scout: "",
          members: [],
        },
        organizationDetails: {
          address: "",
          city: "",
          state: "",
          zip: "",
          owns: undefined,
          financialExpectations: "",
          mapInfo: "",
        },
        projectDetails: {
          solar: "",
          reRoof: "",
          storage: "",
          backup: "",
          evChargers: "",
          energyManagementSystem: "",
          utilityBillAudit: "",
          communitySolar: "",
          roofAge: "",
          roofCondition: "",
          annualUsage: 0,
        },
        documents: [],
      },
    }),
  openSaveProjectModal: () =>
    set({
      isSaveProject: true,
    }),
  clsoeSaveProjectModal: () =>
    set({
      isSaveProject: false,
    }),
  nextStep: () =>
    set((state) => ({
      currentStepPos: Math.min(state.currentStepPos + 1, 4),
    })),
  prevStep: () =>
    set((state) => ({
      currentStepPos: Math.max(state.currentStepPos - 1, 0),
    })),
  updateFormData: (stepData) =>
    set((state) => ({
      formData: { ...state.formData, ...stepData },
    })),
  setLoading: (loading) => set({ isLoading: loading }),
  setIsProductFormLoading: (loading) => set({ isProductFormLoading: loading }),
  openPipelineModal: (productId, formData) => {
    set({
      isOpen: true,
      currentProductId: productId,
      formData: formData,
    });
  },
}));
