import React from "react";

const WHATSAPP_NUMBER = "919878543210";
const WHATSAPP_TEXT = encodeURIComponent(
  "Hello Anupama Foundation, I would like to connect with your team."
);
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_TEXT}`;

export function WhatsAppButton() {
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Anupama Foundation on WhatsApp"
      title="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 no-print group flex items-center gap-2 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white p-3.5 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
    >
      <svg
        viewBox="0 0 32 32"
        className="w-6 h-6 fill-current shrink-0"
        aria-hidden="true"
      >
        <path d="M16.004 3C8.836 3 3 8.835 3 16.003c0 2.662.804 5.136 2.182 7.196L3.75 28.44l5.39-1.412A12.94 12.94 0 0 0 16.004 29C23.171 29 29 23.168 29 16.003 29 8.835 23.171 3 16.004 3Zm7.574 18.234c-.317.893-1.855 1.711-2.559 1.816-.654.098-1.483.14-2.393-.15-.552-.175-1.26-.408-2.167-.8-3.813-1.646-6.303-5.487-6.493-5.74-.19-.254-1.551-2.063-1.551-3.936 0-1.872.98-2.792 1.328-3.173.349-.381.76-.476 1.014-.476.254 0 .507.002.729.013.234.011.547-.089.856.652.317.762 1.078 2.633 1.173 2.823.095.191.158.413.032.667-.127.254-.19.413-.38.635-.191.222-.401.496-.572.667-.19.19-.389.396-.167.777.222.381.988 1.63 2.121 2.64 1.456 1.298 2.683 1.701 3.064 1.891.38.191.603.159.825-.095.222-.254.951-1.11 1.205-1.491.253-.381.507-.318.856-.191.349.127 2.219 1.047 2.6 1.237.38.191.634.286.729.444.095.159.095.921-.222 1.814Z" />
      </svg>
    </a>
  );
}
