export default function MarketingPage() {
  return (
    <div className="p-6">
      <h1 className="text-4xl mb-6">Marketing</h1>
      <div style={{ width: "100%", height: "100vh", overflow: "hidden" }}>
        <iframe
          src="https://shop.usesurge.com"
          style={{
            width: "100%",
            height: "100%",
            border: "none",
          }}
          title="Surge Shop"
          allowFullScreen
        />
      </div>
    </div>
  );
}
