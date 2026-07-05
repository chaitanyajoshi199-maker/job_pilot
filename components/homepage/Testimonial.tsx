import Image from "next/image";

export function Testimonial() {
  return (
    <section className="w-full max-w-[1440px] mx-auto px-8 py-24 flex flex-col items-center text-center gap-10">
      <div className="flex flex-col items-center gap-8 max-w-4xl">
        <span className="text-sm font-semibold tracking-wider text-accent uppercase">
          Success Stories
        </span>
        
        <h2 className="text-[32px] md:text-[40px] leading-tight font-medium text-text-darkest">
          &ldquo;I used to spend my evenings copy-pasting resumes. Now I open my dashboard to see interviews waiting. It feels like cheating. Had 3 offers on the table simultaneously.&rdquo;
        </h2>
        
        <div className="flex items-center gap-4 mt-4">
          <Image 
            src="/images/user-icon.png" 
            alt="Tom Wilson" 
            width={48} 
            height={48} 
            className="w-12 h-12 rounded-full object-cover border border-border"
          />
          <div className="flex flex-col items-start">
            <span className="text-base font-semibold text-text-darkest">Tom Wilson</span>
            <span className="text-sm text-text-secondary">Junior Developer</span>
          </div>
        </div>
      </div>
    </section>
  );
}
