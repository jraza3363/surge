import NavBar from "@/components/view/pipeline/details/nav-bar";
import ActivityTab from "@/components/view/pipeline/tabs-page/activities";
import { getActivityData } from "@/actions/activity";
export const metadata = {
  title: "Project Activity | Surge",
};
export const dynamic = "force-dynamic";
export default async function ProjectMessagesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const slug = (await params).id;
  const activities = await getActivityData(slug);
  return (
    <>
      <NavBar id={slug} page={"activity"} />
      <div className="max-w-screen-2xl mx-auto p-4">
        <>
          <ActivityTab activityData={activities?.data?.activityData || []} />
        </>
      </div>
    </>
  );
}
