type PublicReportPageProps = {
  params: Promise<{
    token: string;
  }>;
};

export default async function PublicReportPage({ params }: PublicReportPageProps) {
  const { token } = await params;

  return (
    <main className="public-report">
      <article className="public-report-document">
        <p className="section-label">Shared client report</p>
        <h1>ClientProof sample report</h1>
        <p>
          This public report view is ready for token-based lookup. Current token:
          {" "}
          <strong>{token}</strong>
        </p>
      </article>
    </main>
  );
}
