import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Container from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Berry Delivery privacy policy – how we collect, use, and protect your data.",
};

export default function PrivacyPage() {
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
                Privacy Policy
              </h1>
              <p className="text-sm text-slate-600">
                Last updated:{" "}
                {new Date().toLocaleDateString("en-ET", { dateStyle: "long" })}
              </p>
            </header>

            {/* Content */}
            <div className="prose prose-slate prose-headings:font-display prose-a:text-emerald-600 hover:prose-a:underline max-w-none">
              <h2>1. Information We Collect</h2>
              <p>
                We collect information you provide directly such as your phone
                number, name, delivery address, and payment details. We also
                collect device information and usage data automatically.
              </p>

              <h2>2. How We Use Your Information</h2>
              <p>
                Your information is used to process orders, facilitate payments,
                provide customer support, send service notifications, and
                improve our platform.
              </p>

              <h2>3. Sharing of Information</h2>
              <p>
                We share necessary order details with vendors and drivers to
                fulfil your delivery. We do not sell your personal data to third
                parties.
              </p>

              <h2>4. Data Security</h2>
              <p>
                We use industry-standard encryption (TLS in transit, AES-256 at
                rest) to protect your data. OTPs expire within 5 minutes and are
                stored only in Redis with an expiry key.
              </p>

              <h2>5. Your Rights</h2>
              <p>
                You may request access to, correction of, or deletion of your
                personal data at any time by contacting us at{" "}
                <a href="mailto:privacy@berry-delivery.com">
                  privacy@berry-delivery.com
                </a>
                .
              </p>

              <h2>6. Contact</h2>
              <p>
                If you have questions about this policy, please contact us at{" "}
                <a href="mailto:privacy@berry-delivery.com">
                  privacy@berry-delivery.com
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
