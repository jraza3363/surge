import CalendlyWidget from "@/components/ui/calendly-widget";
import { getCalendlyLinkByProjectId } from "@/actions/calendly";
import NavBar from "@/components/view/pipeline/details/nav-bar";

export const metadata = {
  title: "Book Review Meeting | Surge",
};

export default async function ProjectCalendarPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: projectId } = await params;
  const result = await getCalendlyLinkByProjectId(projectId);
  const calendlyLink = result.success && result.calendlyConnected ? result.calendlyLink : null;

  return (
    <>
      <NavBar id={projectId} page={"calendar"} />
      <div className="max-w-screen-2xl mx-auto p-4">
        <h1 className="text-3xl font-semibold text-white mb-6">Book Your Review Meeting</h1>
        {calendlyLink ? (
          <CalendlyWidget calendlyLink={calendlyLink} />
        ) : (
          <div className="bg-neutral-900 rounded-lg p-6 text-center text-gray-400">
            <p className="mb-4">The project owner has not configured their Calendly link yet.</p>
            <p>Please check back later or contact the project owner directly.</p>
          </div>
        )}
      </div>
    </>
  );
}
