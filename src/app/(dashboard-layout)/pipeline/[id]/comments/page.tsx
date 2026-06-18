import NavBar from "@/components/view/pipeline/details/nav-bar";
import Messages from "@/components/view/pipeline/tabs-page/messages";
export const metadata = {
  title: "Project Comments | Surge",
};

export default async function ProjectCommentsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const slug = (await params).id;

  return (
    <>
      <NavBar id={slug} page={"comments"} />
      <div className="max-w-screen-2xl mx-auto p-4">
        <>
          <Messages id={slug} />
        </>
      </div>
    </>
  );
}

