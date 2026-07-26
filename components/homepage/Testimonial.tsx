import Image from "next/image";

export function Testimonial() {
  return (
    <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 py-12 sm:py-20 md:py-24 flex flex-col items-center text-center gap-10">
      <div className="flex flex-col items-center gap-6 sm:gap-8 max-w-4xl">
        <span className="text-xs sm:text-sm font-semibold tracking-wider text-accent uppercase">
          Success Stories
        </span>
        
        <h2 className="text-xl sm:text-2xl md:text-[36px] lg:text-[40px] leading-snug font-medium text-text-darkest">
          &ldquo;I used to spend my evenings copy-pasting resumes. Now I open my dashboard to see interviews waiting. It feels like cheating. Had 3 offers on the table simultaneously.&rdquo;
        </h2>
        
        <div className="flex items-center gap-4 mt-2 sm:mt-4">
          <Image 
            src="/images/user-icon.png" 
            alt="Tom Wilson" 
            width={48} 
            height={48} 
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover border border-border shrink-0"
          />
          <div className="flex flex-col items-start">
            <span className="text-sm sm:text-base font-semibold text-text-darkest">Tom Wilson</span>
            <span className="text-xs sm:text-sm text-text-secondary">Junior Developer</span>
          </div>
        </div>
      </div>
    </section>
  );
}
