import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Container from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Berry Delivery terms of service – the rules that govern use of our platform.",
};

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-[60vh] bg-white transition-colors duration-200">
        <Container narrow>
          <article className="py-12 sm:py-16">
            {/* Page header */}
            <header className="mb-10 pb-8 border-b border-slate-200">
              <p className="badge-brand mb-4 w-fit">Legal</p>
              <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 mb-3">
                Terms of Service
              </h1>
              <p className="text-sm text-slate-600">
                Last updated:{" "}
                {new Date().toLocaleDateString("en-ET", { dateStyle: "long" })}
              </p>
            </header>

            {/* Content */}
            <div className="prose prose-slate prose-headings:font-display prose-a:text-emerald-600 hover:prose-a:underline max-w-none">
              <h2>1. Acceptance of Terms</h2>
              <p>
                By accessing or using the Berry Delivery platform, you agree to
                be bound by these Terms of Service. If you do not agree, please
                do not use our service.
              </p>

              <h2>2. Use of the Platform</h2>
              <p>
                You must be at least 18 years old to use Berry Delivery. You
                agree to provide accurate information and to use the service
                only for lawful purposes.
              </p>

              <h2>3. Orders and Delivery</h2>
              <p>
                Berry Delivery acts as an intermediary between customers,
                vendors, and drivers. Estimated delivery times are indicative.
                We are not liable for delays caused by circumstances outside our
                control.
              </p>

              <h2>4. Payments and Refunds</h2>
              <p>
                Payments are processed through third-party providers (Telebirr,
                CBE Birr, Chapa). Refunds are issued within 3–5 business days
                for eligible cancellations.
              </p>

              <h2>5. Vendor and Driver Obligations</h2>
              <p>
                Vendors are responsible for food quality and accuracy. Drivers
                must maintain valid documentation. Berry reserves the right to
                suspend accounts that violate platform standards.
              </p>

              <h2>6. Limitation of Liability</h2>
              <p>
                Berry Delivery's liability is limited to the value of the
                affected order. We are not liable for indirect or consequential
                damages.
              </p>

              <h2>7. Governing Law</h2>
              <p>
                These terms are governed by the laws of the Federal Democratic
                Republic of Ethiopia.
              </p>

              <h2>8. Contact</h2>
              <p>
                Questions about these terms? Email{" "}
                <a href="mailto:legal@berry-delivery.com">
                  legal@berry-delivery.com
                </a>
                .
              </p>
            </div>
          </article>
        </Container>
      </main>
      <Footer />
    </>
  );
}
