// import Councils from "@/components/Councils";
// import Header from "@/components/Header";
// import NewsAndEvents from "@/components/NewsEvents";
// import Image from "next/image";

// export default function HomePage() {
//   return (
//     <div className="fixed text-gray-800 inset-0 z-[-2]">
//           <Image
//             src="/bgimg.png"
//             alt="Background"
//             fill
//             style={{ objectFit: "cover" }}
//             priority
//           />
//           <div className="absolute inset-0 bg-black/20"></div>
//     {/* <div className="text-gray-800"> */}
//       <Header />
//       <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
//         <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
//           {/* Left Column */}
//           <div className="lg:col-span-3">
//             <NewsAndEvents />
//           </div>

//           {/* Right Column */}
//           <div className="lg:col-span-2">
//             <Councils />
//           </div>
//         </div>
//       </main>
//     </div>
//   );
// }


import Councils from "@/components/Councils";
import Header from "@/components/Header";
import NewsAndEvents from "@/components/NewsEvents";
import Image from "next/image";

export default function HomePage() {
  return (
    <div className="relative text-gray-800">
      {/* Background layer */}
      <div className="fixed inset-0 z-[-1]">
        <Image
          src="/bgimg.png"
          alt="Background"
          fill
          style={{ objectFit: "cover" }}
          priority
        />
        <div className="absolute inset-0 bg-black/20"></div>
      </div>

      {/* Foreground content */}
      <Header />
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          {/* Left Column */}
          <div className="lg:col-span-3">
            <NewsAndEvents />
          </div>

          {/* Right Column */}
          <div className="lg:col-span-2">
            <Councils />
          </div>
        </div>
      </main>
    </div>
  );
}


