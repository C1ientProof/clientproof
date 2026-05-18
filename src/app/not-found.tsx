import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="report-missing">
      <p className="section-label">Error 404</p>
      <h1>This page could not be found.</h1>
      <p>The page you are looking for does not exist or has moved.</p>
      <Button href="/">Back to home</Button>
    </main>
  );
}
