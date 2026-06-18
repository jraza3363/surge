import { getPhotosData } from "@/actions/products";
import NavBar from "@/components/view/pipeline/details/nav-bar";
import Photos from "@/components/view/pipeline/tabs-page/photos";

export const metadata = {
  title: "Project Photos | Surge",
};

export default async function ProjectPhotosPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const slug = (await params).id;
  const photosData = await getPhotosData(slug);
  console.log(photosData?.data?.photos);

  return (
    <>
      <NavBar id={slug} page={"photos"} />
      <div className="max-w-screen-2xl mx-auto p-4">
        <>
          <Photos photosData={photosData?.data?.photos} id={slug} />
        </>
      </div>
    </>
  );
}
