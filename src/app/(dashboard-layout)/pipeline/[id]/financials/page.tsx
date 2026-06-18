import { getFinancialsData } from "@/actions/opportunity";
import NavBar from "@/components/view/pipeline/details/nav-bar";
import Financials from "@/components/view/pipeline/tabs-page/financials";

export const metadata = {
  title: "Project Financials | Surge",
};


export default async function ProjectDocumentsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const slug = (await params).id;
  const financials = await getFinancialsData(slug);
  
  return (
    <>
      <NavBar id={slug} page={"financials"} />
      <div className="max-w-screen-2xl mx-auto p-4">
        <>
          <Financials financialsData={financials.data?.quickQuoteGenerated} />
        </>
      </div>
    </>
  );
}
