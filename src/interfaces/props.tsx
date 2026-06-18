export interface AuthProps {
  type: string;
}
export interface IPhotos {
  imageUrl: string;
}
export interface FileData {
  fileType: string;
  files: { file: File; name: string }[];
}
