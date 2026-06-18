import { model, models, Schema } from "mongoose";

interface IPhoto {
  photos: {
    url: string; // Fixed the typo (was `ur`)
    size: number;
    type: string;
    name: string;
  }[];
  productID: string;
}
// url?: string;  size: number; type: string; name: string
const photoSchema = new Schema<IPhoto>(
  {
    productID: { type: String, require: true },
    photos: [
      {
        url: { type: String, required: true },
        size: { type: Number },
        type: { type: String },
        name: { type: String },
      },
    ],
  },
  {
    timestamps: true,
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
          if ('_id' in ret) delete (ret as any)._id;
          if ('__v' in ret) delete (ret as any).__v;
          if ('createdAt' in ret) delete (ret as any).createdAt;
          if ('updatedAt' in ret) delete (ret as any).updatedAt;
        }
      },
    },
  }
);

const Photo = models.Photo || model<IPhoto>("Photo", photoSchema);
export default Photo;
