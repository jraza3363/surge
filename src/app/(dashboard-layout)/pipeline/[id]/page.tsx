import { getDataWithDetails } from "@/actions/products";
import PipelineDetails from "@/components/view/pipeline/details/details";
import NavBar from "@/components/view/pipeline/details/nav-bar";

export const metadata = {
  title: "Project Details | Surge",
};

export default async function ProjectDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const slug = (await params).id;
  const productDetailsData = await getDataWithDetails(slug);
  return (
    <>
      <NavBar id={slug} page={"details"} />
      <div className="max-w-screen-2xl mx-auto p-4">
        <>
          <PipelineDetails data={productDetailsData?.data} projectId={slug} />
        </>
      </div>
    </>
  );
}
