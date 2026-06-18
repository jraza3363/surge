import { getDocuments } from "@/actions/products";
import NavBar from "@/components/view/pipeline/details/nav-bar";
import Documents from "@/components/view/pipeline/tabs-page/documents";
export const metadata = {
  title: "Project Documents | Surge",
};

export default async function ProjectDocumentsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const slug = (await params).id;
  const documentsData = await getDocuments(slug);

  return (
    <>
      {/* <PipelineDetails id={slug} page="documents" />; */}
      <>
        <NavBar id={slug} page={"documents"} />
        <div className="max-w-screen-2xl mx-auto p-4">
          <>
            <Documents
              utilityBills={documentsData?.data?.cleanedProduct?.utilityBills}
              intervalData={
                documentsData?.data?.cleanedProduct?.intervalData ?? []
              }
              proposals={documentsData?.data?.cleanedProduct?.proposals ?? []}
              contracts={documentsData?.data?.cleanedProduct?.contracts ?? []}
              financials={documentsData?.data?.cleanedProduct?.financials ?? []}
              siteSurvey={documentsData?.data?.cleanedProduct?.siteSurvey ?? []}
              permitPackages={documentsData?.data?.cleanedProduct?.permits ?? []}
              id={slug}
            />
          </>
        </div>
      </>
    </>
  );
}
