import ButtonManager from "@/components/ButtonManager";
import PageHeader from "@/components/PageHeader";

export default function ButtonsPage() {
  return (
    <>
      <PageHeader
        title="よくやることを登録"
        description={
          <>
            ここで登録すると「貯める」にボタンが出ます
            {/* かっこの中で折り返さないように、まとめておく */}
            <span className="inline-block">（12個まで）</span>
          </>
        }
      />
      <ButtonManager />
    </>
  );
}
