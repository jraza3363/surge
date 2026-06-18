import NavBar from "@/components/view/pipeline/details/nav-bar";
import SubtasksTab from "@/components/view/pipeline/tabs-page/task-page";

export const metadata = {
  title: "Project Subtasks | Surge",
};

export default async function ProjectPhotosPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const slug = (await params).id;

  return (
    <>
      <NavBar id={slug} page={"tasks"} />
      <div className="max-w-screen-2xl mx-auto p-4">
        <SubtasksTab id={slug}/>
      </div>
    </>
  );
}
