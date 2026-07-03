"use client";

import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import UploadForm from "@/components/UploadForm";
import SuccessScreen from "@/components/SuccessScreen";

export default function SellerUploadPage() {
  const [submitted, setSubmitted] = useState(false);
  // key forces UploadForm to fully remount (reset) on "Submit Another"
  const [formKey, setFormKey] = useState(0);

  return (
    <div className="flex min-h-screen flex-col bg-off-white">
      <Header subtitle="Seller Upload Portal" />

      <main className="flex-1">
        {submitted ? (
          <SuccessScreen
            onReset={() => {
              setFormKey((k) => k + 1);
              setSubmitted(false);
            }}
          />
        ) : (
          <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
            <div className="mb-6 text-center">
              <span className="brand-label rounded-full bg-navy/5 px-3 py-1 text-navy">
                List with RCI
              </span>
              <h1 className="mt-3 font-heading text-3xl font-bold text-navy sm:text-4xl">
                Submit Your Product
              </h1>
              <p className="mx-auto mt-2 max-w-xl text-slate">
                Share your product details and photos. Our team reviews every
                submission before it reaches retailers across India.
              </p>
            </div>
            <UploadForm key={formKey} onSuccess={() => setSubmitted(true)} />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
