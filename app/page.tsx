import PageHeader from "@/components/PageHeader";
import RecordScreen from "@/components/RecordScreen";

export default function SavePage() {
  return (
    <>
      <PageHeader
        title="できた貯金箱"
        description="できたら押すと、コインが貯まります"
      />
      <RecordScreen />
    </>
  );
}
