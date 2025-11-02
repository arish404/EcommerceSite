import React, { useState } from "react";

function FAQs() {
  const [openFAQ, setOpenFAQ] = useState(null);

  const faqs = [
    {
      id: 1,
      question: "How do I place an order?",
      answer: "Simply browse our products, add items to your cart, and proceed to checkout. You'll need to create an account if you don't have one already. Follow the checkout process to complete your order."
    },
    {
      id: 2,
      question: "What payment methods do you accept?",
      answer: "We accept all major credit cards (Visa, MasterCard, American Express) and PayPal. All payments are processed securely through our payment partners."
    },
    {
      id: 3,
      question: "How long does shipping take?",
      answer: "Standard shipping typically takes 3-5 business days within the country. Express shipping options are available for faster delivery. International shipping times vary by location."
    },
    {
      id: 4,
      question: "Can I return or exchange items?",
      answer: "Yes! We offer a 30-day return policy for unused items in their original packaging. Simply contact our customer service team to initiate a return or exchange."
    },
    {
      id: 5,
      question: "How do I track my order?",
      answer: "Once your order ships, you'll receive a tracking number via email. You can use this number to track your package on our website or the shipping carrier's website."
    },
    {
      id: 6,
      question: "Do you offer international shipping?",
      answer: "Yes, we ship to many countries worldwide. Shipping costs and delivery times vary by destination. Check our shipping page for specific details about your country."
    },
    {
      id: 7,
      question: "How can I become a seller on TeeStore?",
      answer: "To become a seller, create an account and select 'Seller' as your user type during registration. You'll need to complete your seller profile and provide business information before you can start listing products."
    },
    {
      id: 8,
      question: "What sizes are available?",
      answer: "Most of our products are available in sizes S, M, L, XL, and XXL. Some items may have additional size options. Check the product page for specific size availability."
    },
    {
      id: 9,
      question: "How do I contact customer service?",
      answer: "You can reach our customer service team through our Contact page, email us directly, or use the live chat feature on our website. We typically respond within 24 hours."
    },
    {
      id: 10,
      question: "Are your products ethically sourced?",
      answer: "We work with suppliers who share our commitment to ethical manufacturing practices. We prioritize fair labor conditions and sustainable materials whenever possible."
    }
  ];

  const toggleFAQ = (id) => {
    setOpenFAQ(openFAQ === id ? null : id);
  };

  return (
    <div className="min-h-screen bg-base py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Frequently Asked Questions</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Find answers to common questions about shopping, selling, and using TeeStore.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq) => (
            <div key={faq.id} className="bg-white rounded-lg shadow-lg overflow-hidden">
              <button
                className="w-full px-6 py-4 text-left flex justify-between items-center hover:bg-gray-50 transition-colors duration-200"
                onClick={() => toggleFAQ(faq.id)}
              >
                <h3 className="text-lg font-semibold text-gray-800 pr-4">{faq.question}</h3>
                <svg
                  className={`w-5 h-5 text-gray-500 transform transition-transform duration-200 ${
                    openFAQ === faq.id ? 'rotate-180' : ''
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {openFAQ === faq.id && (
                <div className="px-6 pb-4">
                  <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-12 text-center bg-white p-8 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Still have questions?</h2>
          <p className="text-gray-600 mb-6">
            Can't find the answer you're looking for? Our customer service team is here to help!
          </p>
          <a 
            href="/contact" 
            className="bg-primary hover:bg-secondary text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200 inline-block"
          >
            Contact Us
          </a>
        </div>
      </div>
    </div>
  );
}

export default FAQs;
