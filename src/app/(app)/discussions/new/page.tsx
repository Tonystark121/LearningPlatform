import DiscussionForm from "@/components/DiscussionForm";

export const metadata = { title: "New discussion" };

export default function NewDiscussionPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold">Start a discussion</h1>
      <DiscussionForm />
    </div>
  );
}
