import ChristmasEffects from "@/components/ChristmasEffects";
import AIChatWidget from "@/components/AIChatWidget"; // আপনার চ্যাটবট

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#050507] text-white">
        {/* ক্রিসমাস ইফেক্ট পুরো স্ক্রিনে */}
        <ChristmasEffects />

        {/* মেইন কনটেন্ট */}
        {children}

        {/* ৩ডি ডায়মন্ড চ্যাটবট */}
        <AIChatWidget />
      </body>
    </html>
  );
}